import { authAdmin, db } from '../config/firebase.js';

export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) {
      return res.status(401).json({ error: 'Missing authorization token' });
    }

    const decoded = await authAdmin.verifyIdToken(token);
    const userDoc = await db.collection('users').doc(decoded.uid).get();
    const role = decoded.admin ? 'admin' : userDoc.data()?.role || 'student';

    req.user = {
      uid: decoded.uid,
      email: decoded.email || '',
      name: decoded.name || userDoc.data()?.name || 'Learner',
      role,
    };
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  return next();
}
