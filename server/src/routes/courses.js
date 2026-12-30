import { Router } from 'express';
import { db } from '../config/firebase.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const { search = '', category = '', level = '', sort = 'newest', limit = '24' } = req.query;
    const maxLimit = Math.min(50, Math.max(1, Number(limit) || 24));

    const snap = await db
      .collection('courses')
      .where('published', '==', true)
      .limit(100)
      .get();

    let items = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));

    if (category && category !== 'All') {
      items = items.filter((c) => c.category?.toLowerCase() === String(category).toLowerCase());
    }
    if (level && level !== 'All') {
      items = items.filter((c) => c.level?.toLowerCase() === String(level).toLowerCase());
    }
    if (search) {
      const q = String(search).toLowerCase();
      items = items.filter(
        (c) =>
          c.title?.toLowerCase().includes(q) ||
          c.description?.toLowerCase().includes(q) ||
          c.category?.toLowerCase().includes(q)
      );
    }

    if (sort === 'title') {
      items.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    } else if (sort === 'lectures') {
      items.sort((a, b) => (b.totalLectures || 0) - (a.totalLectures || 0));
    }

    res.set('Cache-Control', 'public, max-age=300, s-maxage=300, stale-while-revalidate=600');
    return res.json({ courses: items.slice(0, maxLimit), total: items.length });
  } catch (err) {
    return next(err);
  }
});

router.get('/:slug', async (req, res, next) => {
  try {
    const { slug } = req.params;
    const courseSnap = await db.collection('courses').where('slug', '==', slug).limit(1).get();
    let courseDoc = courseSnap.empty ? null : courseSnap.docs[0];
    if (!courseDoc) {
      const byId = await db.collection('courses').doc(slug).get();
      if (byId.exists) courseDoc = byId;
    }
    if (!courseDoc) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const course = { id: courseDoc.id, ...courseDoc.data() };

    const lecSnap = await db
      .collection('lectures')
      .where('courseId', '==', course.id)
      .get();

    const lectures = lecSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (a.order || 0) - (b.order || 0));
    res.set('Cache-Control', 'public, max-age=300, s-maxage=300, stale-while-revalidate=600');
    return res.json({ course, lectures });
  } catch (err) {
    return next(err);
  }
});

export default router;
