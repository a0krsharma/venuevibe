// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBbq6g51CThnnvlTqj3su8nVbvsr2uHlug",
  authDomain: "venuevibe70.firebaseapp.com",
  projectId: "venuevibe70",
  storageBucket: "venuevibe70.firebasestorage.app",
  messagingSenderId: "477296626432",
  appId: "1:477296626432:web:0c54c2ee5523c485e701e5"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize Firebase Auth
const auth = firebase.auth();
const googleProvider = new firebase.auth.GoogleAuthProvider();

// Make auth and googleProvider available globally
window.auth = auth;
window.googleProvider = googleProvider;

// Function to handle Google Sign-In
function signInWithGoogle() {
  return auth.signInWithPopup(googleProvider);
}

// Make signInWithGoogle available globally
window.signInWithGoogle = signInWithGoogle;