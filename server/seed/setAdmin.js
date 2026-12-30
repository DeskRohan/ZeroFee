import 'dotenv/config';
import { authAdmin, db } from '../src/config/firebase.js';

const identifier = process.argv[2];
if (!identifier) {
  console.error('Usage: node seed/setAdmin.js <email-or-uid>');
  process.exit(1);
}

async function run() {
  const user = identifier.includes('@')
    ? await authAdmin.getUserByEmail(identifier)
    : await authAdmin.getUser(identifier);

  await authAdmin.setCustomUserClaims(user.uid, { admin: true });
  await db.collection('users').doc(user.uid).set({ role: 'admin' }, { merge: true });

  console.log(`Granted admin role to ${user.email || user.uid} (${user.uid}).`);
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
