/* ============================================================
   Baiday Studio – Firebase Initialization
   ------------------------------------------------------------
   👉  REPLACE the placeholder values below with your own config
   Steps are in FIREBASE_SETUP.md (in the project root)
   ============================================================ */

const FIREBASE_CONFIG = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// ── Is Firebase configured? ─────────────────────────────────
const FIREBASE_READY = (FIREBASE_CONFIG.apiKey !== 'YOUR_API_KEY');

if (FIREBASE_READY) {
    try {
        firebase.initializeApp(FIREBASE_CONFIG);
        window.fbAuth = firebase.auth();
        window.fbDB = firebase.firestore();

        // Offline persistence – app works without internet after first load
        fbDB.enablePersistence({ synchronizeTabs: true }).catch(() => { });

        console.log('%c[Baiday Studio] Firebase connected ✅', 'color:#10B981;font-weight:bold');
    } catch (e) {
        console.error('[Baiday Studio] Firebase init failed:', e.message);
        window.fbAuth = null;
        window.fbDB = null;
    }
} else {
    window.fbAuth = null;
    window.fbDB = null;
    console.warn('%c[Baiday Studio] Firebase not configured – using localStorage ⚠️', 'color:#F59E0B;font-weight:bold');
}
