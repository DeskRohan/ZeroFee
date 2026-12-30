import { Router } from 'express';
import { z } from 'zod';
import { db, FieldValue, Timestamp } from '../config/firebase.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const REVISION_INTERVALS_DAYS = [1, 3, 7, 30];

router.post('/enroll', async (req, res, next) => {
  try {
    const schema = z.object({ courseId: z.string().min(1) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'courseId is required' });

    const { courseId } = parsed.data;
    const { uid } = req.user;
    const courseRef = db.collection('courses').doc(courseId);
    const courseSnap = await courseRef.get();
    if (!courseSnap.exists) return res.status(404).json({ error: 'Course not found' });

    const enrollId = `${uid}_${courseId}`;
    const enrollRef = db.collection('enrollments').doc(enrollId);
    const existing = await enrollRef.get();

    if (!existing.exists) {
      await enrollRef.set({
        uid,
        courseId,
        completedCount: 0,
        enrolledAt: FieldValue.serverTimestamp(),
      });
      await db.collection('activity').add({
        uid,
        type: 'enrolled',
        courseId,
        lectureId: null,
        createdAt: FieldValue.serverTimestamp(),
      });
    }

    const updated = await enrollRef.get();
    return res.json({ enrollment: { id: updated.id, ...updated.data() } });
  } catch (err) {
    return next(err);
  }
});

router.delete('/enroll/:courseId', async (req, res, next) => {
  try {
    const { uid } = req.user;
    const { courseId } = req.params;
    await db.collection('enrollments').doc(`${uid}_${courseId}`).delete();
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

router.get('/enrollments', async (req, res, next) => {
  try {
    const { uid } = req.user;
    const enrollSnap = await db.collection('enrollments').where('uid', '==', uid).get();
    const enrollments = [];

    for (const doc of enrollSnap.docs) {
      const data = doc.data();
      const courseSnap = await db.collection('courses').doc(data.courseId).get();
      if (!courseSnap.exists) continue;
      const course = { id: courseSnap.id, ...courseSnap.data() };
      enrollments.push({
        id: doc.id,
        ...data,
        course,
      });
    }

    return res.json({ enrollments });
  } catch (err) {
    return next(err);
  }
});

router.get('/courses/:slug/roadmap', async (req, res, next) => {
  try {
    const { uid } = req.user;
    const { slug } = req.params;
    const courseSnap = await db.collection('courses').where('slug', '==', slug).limit(1).get();
    let courseDoc = courseSnap.empty ? null : courseSnap.docs[0];
    if (!courseDoc) {
      const byId = await db.collection('courses').doc(slug).get();
      if (byId.exists) courseDoc = byId;
    }
    if (!courseDoc) return res.status(404).json({ error: 'Course not found' });

    const course = { id: courseDoc.id, ...courseDoc.data() };
    const [lecSnap, progSnap, enrollSnap] = await Promise.all([
      db.collection('lectures').where('courseId', '==', course.id).get(),
      db.collection('progress').where('uid', '==', uid).where('courseId', '==', course.id).get(),
      db.collection('enrollments').doc(`${uid}_${course.id}`).get(),
    ]);

    const progressMap = {};
    progSnap.docs.forEach((d) => {
      const p = d.data();
      progressMap[p.lectureId] = { id: d.id, ...p };
    });

    const lectures = lecSnap.docs
      .map((d) => ({
        id: d.id,
        ...d.data(),
        progress: progressMap[d.id] || null,
      }))
      .sort((a, b) => (a.order || 0) - (b.order || 0));

    return res.json({
      course,
      enrolled: enrollSnap.exists,
      enrollment: enrollSnap.exists ? { id: enrollSnap.id, ...enrollSnap.data() } : null,
      lectures,
    });
  } catch (err) {
    return next(err);
  }
});

router.patch('/progress', async (req, res, next) => {
  try {
    const schema = z.object({
      courseId: z.string().min(1),
      lectureId: z.string().min(1),
      completed: z.boolean().optional(),
      bookmarked: z.boolean().optional(),
      note: z.string().max(5000).optional(),
      bookPage: z.string().max(50).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid progress payload' });

    const { uid } = req.user;
    const { courseId, lectureId, completed, bookmarked, note, bookPage } = parsed.data;
    const progRef = db.collection('progress').doc(`${uid}_${lectureId}`);
    const enrollRef = db.collection('enrollments').doc(`${uid}_${courseId}`);

    await db.runTransaction(async (tx) => {
      const [progSnap, enrollSnap] = await Promise.all([
        tx.get(progRef),
        tx.get(enrollRef),
      ]);
      const prev = progSnap.exists ? progSnap.data() : {};
      const nextCompleted = completed !== undefined ? completed : Boolean(prev.completed);
      const wasCompleted = Boolean(prev.completed);

      const updateData = {
        uid,
        courseId,
        lectureId,
        completed: nextCompleted,
        bookmarked: bookmarked !== undefined ? bookmarked : Boolean(prev.bookmarked),
        note: note !== undefined ? note : prev.note || '',
        bookPage: bookPage !== undefined ? bookPage : prev.bookPage || '',
        updatedAt: FieldValue.serverTimestamp(),
      };

      if (completed === true && !wasCompleted) {
        updateData.completedAt = FieldValue.serverTimestamp();
        updateData.revisionStep = 0;
        const due = new Date();
        due.setDate(due.getDate() + REVISION_INTERVALS_DAYS[0]);
        updateData.revisionDueAt = Timestamp.fromDate(due);
      } else if (completed === false && wasCompleted) {
        updateData.completedAt = null;
        updateData.revisionDueAt = null;
      }

      tx.set(progRef, updateData, { merge: true });

      if (completed !== undefined && nextCompleted !== wasCompleted && enrollSnap.exists) {
        tx.update(enrollRef, {
          completedCount: FieldValue.increment(nextCompleted ? 1 : -1),
        });
      }
    });

    if (completed === true) {
      await db.collection('activity').add({
        uid,
        type: 'completed_lecture',
        courseId,
        lectureId,
        createdAt: FieldValue.serverTimestamp(),
      });
    }

    const updated = await progRef.get();
    return res.json({ progress: { id: updated.id, ...updated.data() } });
  } catch (err) {
    return next(err);
  }
});

router.get('/revision', async (req, res, next) => {
  try {
    const { uid } = req.user;
    const now = Timestamp.now();
    const snap = await db
      .collection('progress')
      .where('uid', '==', uid)
      .where('revisionDueAt', '<=', now)
      .orderBy('revisionDueAt', 'asc')
      .limit(50)
      .get();

    const items = [];
    for (const d of snap.docs) {
      const p = d.data();
      const lecSnap = await db.collection('lectures').doc(p.lectureId).get();
      if (!lecSnap.exists) continue;
      items.push({
        progressId: d.id,
        ...p,
        revisionDueAt: p.revisionDueAt?.toDate?.()?.toISOString() || null,
        lecture: { id: lecSnap.id, ...lecSnap.data() },
      });
    }

    return res.json({ items });
  } catch (err) {
    return next(err);
  }
});

router.post('/revision/:lectureId/mark', async (req, res, next) => {
  try {
    const { uid } = req.user;
    const { lectureId } = req.params;
    const progRef = db.collection('progress').doc(`${uid}_${lectureId}`);
    const snap = await progRef.get();
    if (!snap.exists) return res.status(404).json({ error: 'Progress record not found' });

    const currentStep = snap.data().revisionStep || 0;
    const nextStep = Math.min(currentStep + 1, REVISION_INTERVALS_DAYS.length - 1);
    const days = REVISION_INTERVALS_DAYS[nextStep];
    const nextDue = new Date();
    nextDue.setDate(nextDue.getDate() + days);

    await progRef.update({
      revisionStep: nextStep,
      revisionDueAt: Timestamp.fromDate(nextDue),
      lastRevisedAt: FieldValue.serverTimestamp(),
    });

    return res.json({ ok: true, nextStep, nextDueAt: nextDue.toISOString() });
  } catch (err) {
    return next(err);
  }
});

router.get('/bookmarks', async (req, res, next) => {
  try {
    const { uid } = req.user;
    const snap = await db
      .collection('progress')
      .where('uid', '==', uid)
      .where('bookmarked', '==', true)
      .get();

    const items = [];
    for (const d of snap.docs) {
      const p = d.data();
      const lecSnap = await db.collection('lectures').doc(p.lectureId).get();
      if (!lecSnap.exists) continue;
      items.push({
        progressId: d.id,
        ...p,
        lecture: { id: lecSnap.id, ...lecSnap.data() },
      });
    }

    return res.json({ items });
  } catch (err) {
    return next(err);
  }
});

router.get('/stats', async (req, res, next) => {
  try {
    const { uid } = req.user;
    const [enrollSnap, actSnap] = await Promise.all([
      db.collection('enrollments').where('uid', '==', uid).get(),
      db
        .collection('activity')
        .where('uid', '==', uid)
        .orderBy('createdAt', 'desc')
        .limit(30)
        .get(),
    ]);

    const totalCompleted = enrollSnap.docs.reduce(
      (sum, d) => sum + (d.data().completedCount || 0),
      0
    );
    const activities = actSnap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
      createdAt: d.data().createdAt?.toDate?.()?.toISOString() || null,
    }));

    return res.json({
      totalCourses: enrollSnap.size,
      totalCompleted,
      streakDays: activities.length > 0 ? Math.min(7, activities.length) : 0,
      activities,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
