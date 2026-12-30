# ZeroFee — Free-for-All LMS

ZeroFee is a 100% free learning management system built with React, Vite, Tailwind CSS, Node.js, Express, Firebase Authentication, Cloud Firestore, and Firebase Storage.

## 1. Firebase Project Setup

Follow these steps in the [Firebase Console](https://console.firebase.google.com/):

1. **Create the Firebase project**
   - Click **Add project**, name it (e.g. `zerofee-lms`), and finish creation.
2. **Enable Authentication**
   - Go to **Build → Authentication → Get started**.
   - Under **Sign-in method**, enable **Email/Password** and **Google** (select a support email).
3. **Create Cloud Firestore**
   - Go to **Build → Firestore Database → Create database**.
   - Choose **Start in production mode** and select your preferred region.
4. **Enable Firebase Storage**
   - Go to **Build → Storage → Get started** and complete setup.
5. **Register the Web App**
   - Go to **Project Overview → Add app → Web (`</>`)**, register `ZeroFee Web`, and copy the `firebaseConfig` values.
6. **Generate the Service Account Key**
   - Go to **Project Settings (gear icon) → Service accounts → Generate new private key**.
   - Save the downloaded JSON file securely (e.g. `server/serviceAccountKey.json`). **Never commit this file or any `.env` file to Git.**

## 2. Environment Variables

Copy `.env.example` to `.env` in both `client/` and `server/`:

### `client/.env`

| Variable | Where to get it |
|---|---|
| `VITE_API_URL` | Backend base URL (default `http://localhost:5000`) |
| `VITE_FIREBASE_API_KEY` | Firebase Console → Project Settings → Web App (`apiKey`) |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Console → Project Settings → Web App (`authDomain`) |
| `VITE_FIREBASE_PROJECT_ID` | Firebase Console → Project Settings → Web App (`projectId`) |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase Console → Project Settings → Web App (`storageBucket`) |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase Console → Project Settings → Web App (`messagingSenderId`) |
| `VITE_FIREBASE_APP_ID` | Firebase Console → Project Settings → Web App (`appId`) |
| `VITE_USE_FIREBASE_EMULATOR` | `true` for local Auth emulator, `false` otherwise |

### `server/.env`

| Variable | Where to get it |
|---|---|
| `PORT` | Express server port (default `5000`) |
| `NODE_ENV` | `development` or `production` |
| `CLIENT_URL` | Frontend origin for CORS (default `http://localhost:5173`) |
| `FIREBASE_PROJECT_ID` | Service account JSON `project_id` |
| `FIREBASE_CLIENT_EMAIL` | Service account JSON `client_email` |
| `FIREBASE_PRIVATE_KEY` | Service account JSON `private_key` (or use `GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json`) |
| `FIREBASE_STORAGE_BUCKET` | Firebase Console → Storage bucket name (`<project-id>.appspot.com`) |
| `USE_FIREBASE_EMULATOR` | `true` when using local Firebase emulators |
| `FIRESTORE_EMULATOR_HOST` | `127.0.0.1:8080` |
| `FIREBASE_AUTH_EMULATOR_HOST` | `127.0.0.1:9099` |

## 3. Running Locally

```bash
# Terminal 1 — Backend
cd server
npm install
npm run dev

# Terminal 2 — Frontend
cd client
npm install
npm run dev
```

### Optional: Firebase Emulators

```bash
firebase emulators:start
```

Emulator ports configured in `firebase.json`:
- Auth: `9099`
- Firestore: `8080`
- Emulator UI: `4000`
