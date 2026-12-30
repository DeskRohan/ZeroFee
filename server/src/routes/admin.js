import { Router } from 'express';
import { z } from 'zod';
import multer from 'multer';
import { db, authAdmin, FieldValue } from '../config/firebase.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import {
  parseCsvBuffer,
  detectFileType,
  detectMapping,
  normalizeAndValidateRows,
} from '../utils/csvImporter.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

const router = Router();
router.use(requireAuth, requireAdmin);

router.get('/overview', async (_req, res, next) => {
  try {
    const [usersSnap, coursesSnap, enrollSnap] = await Promise.all([
      db.collection('users').get(),
      db.collection('courses').get(),
      db.collection('enrollments').get(),
    ]);
    const nonAdminUsers = usersSnap.docs.filter((d) => {
      const data = d.data();
      return data.role !== 'admin' && data.email !== 'admin@zerofee.edu';
    });
    return res.json({
      usersCount: nonAdminUsers.length,
      coursesCount: coursesSnap.size,
      enrollmentsCount: enrollSnap.size,
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/courses', async (_req, res, next) => {
  try {
    const snap = await db.collection('courses').orderBy('createdAt', 'desc').get();
    return res.json({ courses: snap.docs.map((d) => ({ id: d.id, ...d.data() })) });
  } catch (err) {
    return next(err);
  }
});

router.post('/courses', async (req, res, next) => {
  try {
    const schema = z.object({
      title: z.string().trim().min(1).max(120),
      slug: z.string().trim().min(1).max(120),
      description: z.string().trim().max(10000).optional().default(''),
      descriptionMarkdown: z.string().max(10000).optional().default(''),
      category: z.string().trim().max(60).optional().default('Development'),
      level: z.string().trim().max(40).optional().default('Beginner'),
      thumbnail: z.string().optional().default(''),
      bannerUrl: z.string().optional().default(''),
      published: z.boolean().optional().default(false),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid course payload' });

    const ref = db.collection('courses').doc(parsed.data.slug);
    await ref.set({
      ...parsed.data,
      totalLectures: 0,
      createdAt: FieldValue.serverTimestamp(),
    });
    const snap = await ref.get();
    return res.status(201).json({ course: { id: snap.id, ...snap.data() } });
  } catch (err) {
    return next(err);
  }
});

router.patch('/courses/:courseId', async (req, res, next) => {
  try {
    const { courseId } = req.params;
    await db.collection('courses').doc(courseId).update(req.body);
    const snap = await db.collection('courses').doc(courseId).get();
    return res.json({ course: { id: snap.id, ...snap.data() } });
  } catch (err) {
    return next(err);
  }
});

router.delete('/courses/:courseId', async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const [lecSnap, enrollSnap, progSnap, actSnap] = await Promise.all([
      db.collection('lectures').where('courseId', '==', courseId).get(),
      db.collection('enrollments').where('courseId', '==', courseId).get(),
      db.collection('progress').where('courseId', '==', courseId).get(),
      db.collection('activity').where('courseId', '==', courseId).get(),
    ]);

    const refs = [
      ...lecSnap.docs.map((d) => d.ref),
      ...enrollSnap.docs.map((d) => d.ref),
      ...progSnap.docs.map((d) => d.ref),
      ...actSnap.docs.map((d) => d.ref),
      db.collection('courses').doc(courseId),
    ];

    const CHUNK_SIZE = 450;
    for (let i = 0; i < refs.length; i += CHUNK_SIZE) {
      const batch = db.batch();
      refs.slice(i, i + CHUNK_SIZE).forEach((ref) => batch.delete(ref));
      await batch.commit();
    }

    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

router.post('/courses/:courseId/lectures', async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const schema = z.object({
      month: z.string().min(1),
      week: z.string().min(1),
      shortTitle: z.string().min(1),
      channel: z.string().min(1),
      url: z.string().url(),
      notes: z.string().optional().default(''),
      order: z.number().int().min(1),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid lecture payload' });

    const ref = db.collection('lectures').doc();
    await ref.set({
      courseId,
      ...parsed.data,
      moduleId: parsed.data.month,
      weekId: parsed.data.week,
    });
    await db
      .collection('courses')
      .doc(courseId)
      .update({ totalLectures: FieldValue.increment(1) });
    return res.status(201).json({ id: ref.id, ...parsed.data });
  } catch (err) {
    return next(err);
  }
});

router.post('/courses/:courseId/import', async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const { lectures } = req.body;
    if (!Array.isArray(lectures) || lectures.length === 0) {
      return res.status(400).json({ error: 'lectures array required' });
    }

    const CHUNK_SIZE = 450;
    const now = Date.now();
    for (let i = 0; i < lectures.length; i += CHUNK_SIZE) {
      const batch = db.batch();
      lectures.slice(i, i + CHUNK_SIZE).forEach((lec, offset) => {
        const idx = i + offset;
        const ref = db.collection('lectures').doc(`${courseId}_imp_${now}_${idx}`);
        batch.set(ref, {
          ...lec,
          courseId,
          order: lec.order || idx + 1,
          month: lec.month || 'Month 1',
          week: lec.week || 'Week 1',
          moduleId: lec.month || 'Month 1',
          weekId: lec.week || 'Week 1',
          shortTitle: lec.shortTitle || lec.short_title || 'Untitled',
          channel: lec.channel || 'YouTube',
          url: lec.url || '',
          notes: lec.notes || '',
        });
      });
      await batch.commit();
    }
    await db
      .collection('courses')
      .doc(courseId)
      .update({ totalLectures: FieldValue.increment(lectures.length) });
    return res.json({ imported: lectures.length });
  } catch (err) {
    return next(err);
  }
});

router.get('/users', async (_req, res, next) => {
  try {
    const snap = await db.collection('users').limit(100).get();
    return res.json({ users: snap.docs.map((d) => ({ id: d.id, ...d.data() })) });
  } catch (err) {
    return next(err);
  }
});

router.patch('/users/:uid/role', async (req, res, next) => {
  try {
    const { uid } = req.params;
    const { role } = req.body;
    if (!['student', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Role must be student or admin' });
    }
    await db.collection('users').doc(uid).update({ role });
    await authAdmin.setCustomUserClaims(uid, { admin: role === 'admin' });
    return res.json({ ok: true, uid, role });
  } catch (err) {
    return next(err);
  }
});

router.post('/import/preview', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'CSV file is required' });
    const courseId = req.body.courseId || '';

    const { records, detectedColumns } = parseCsvBuffer(req.file.buffer);
    const { detectedType, linkCounts } = detectFileType(records, detectedColumns);
    const importType = ['lessons', 'dsa', 'mixed'].includes(req.body.importType)
      ? req.body.importType
      : detectedType;

    let mapping = detectMapping(detectedColumns, importType === 'dsa' ? 'dsa' : 'lessons');
    if (req.body.mapping) {
      try {
        mapping = JSON.parse(req.body.mapping);
      } catch {
        // keep auto-detected mapping
      }
    }

    const { ignoredColumns, validRows, errors, totalRows } = normalizeAndValidateRows({
      records,
      detectedColumns,
      mapping,
      importType,
      courseId,
    });

    return res.json({
      detectedType: importType,
      linkCounts,
      detectedColumns,
      suggestedMapping: mapping,
      ignoredColumns,
      previewRows: validRows.slice(0, 10).map((r) => r.data),
      totalRows,
      validRows: validRows.length,
      errors,
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/import/confirm', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'CSV file is required' });
    const courseId = req.body.courseId || '';

    const { records, detectedColumns } = parseCsvBuffer(req.file.buffer);
    const { detectedType } = detectFileType(records, detectedColumns);
    const importType = ['lessons', 'dsa', 'mixed'].includes(req.body.importType)
      ? req.body.importType
      : detectedType;

    let mapping = detectMapping(detectedColumns, importType === 'dsa' ? 'dsa' : 'lessons');
    if (req.body.mapping) {
      try {
        mapping = JSON.parse(req.body.mapping);
      } catch {
        // keep auto-detected mapping
      }
    }

    const { validRows, errors, totalRows } = normalizeAndValidateRows({
      records,
      detectedColumns,
      mapping,
      importType,
      courseId,
    });

    const hasLessons = validRows.some((r) => r.targetCollection === 'lectures');
    if (hasLessons && !courseId) {
      return res.status(400).json({ error: 'courseId is required when importing lessons' });
    }

    const CHUNK_SIZE = 450;
    let imported = 0;
    let updated = 0;
    let lessonsImported = 0;
    let dsaImported = 0;

    for (let i = 0; i < validRows.length; i += CHUNK_SIZE) {
      const chunk = validRows.slice(i, i + CHUNK_SIZE);
      const refs = chunk.map((r) => db.collection(r.targetCollection).doc(r.docId));
      const existingSnaps = await db.getAll(...refs);
      const batch = db.batch();

      chunk.forEach((row, idx) => {
        if (existingSnaps[idx].exists) {
          updated += 1;
        } else {
          imported += 1;
          if (row.targetCollection === 'lectures') lessonsImported += 1;
          else dsaImported += 1;
        }
        batch.set(refs[idx], row.data, { merge: true });
      });
      await batch.commit();
    }

    if (lessonsImported > 0 && courseId) {
      await db
        .collection('courses')
        .doc(courseId)
        .update({ totalLectures: FieldValue.increment(lessonsImported) });
    }

    const skipped = totalRows - validRows.length;
    return res.json({
      imported,
      updated,
      skipped,
      errors,
      byType: { lessons: lessonsImported, dsa: dsaImported },
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
