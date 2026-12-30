import { Router } from 'express';
import { z } from 'zod';
import { db, FieldValue } from '../config/firebase.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

const syncSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  photoURL: z.string().max(500).optional(),
});

router.post('/sync', requireAuth, async (req, res, next) => {
  try {
    const parsed = syncSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
    }

    const { uid, email } = req.user;
    const userRef = db.collection('users').doc(uid);
    const snap = await userRef.get();

    if (!snap.exists) {
      const newUser = {
        uid,
        email,
        name: parsed.data.name || req.user.name || 'Learner',
        photoURL: parsed.data.photoURL || '',
        role: req.user.role === 'admin' ? 'admin' : 'student',
        createdAt: FieldValue.serverTimestamp(),
      };
      await userRef.set(newUser);
      return res.json({ user: { ...newUser, createdAt: new Date().toISOString() } });
    }

    const existing = snap.data();
    return res.json({
      user: {
        uid,
        email: existing.email || email,
        name: existing.name || parsed.data.name || 'Learner',
        photoURL: existing.photoURL || parsed.data.photoURL || '',
        role: req.user.role === 'admin' ? 'admin' : existing.role || 'student',
      },
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
