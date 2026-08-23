import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  Auth,
  User,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  signOut,
  onAuthStateChanged,
  updateProfile,
  setPersistence,
  browserLocalPersistence
} from 'firebase/auth';

// Read Firebase credentials from Vite environment variables
const metaEnv = (import.meta as unknown as { env: Record<string, string | undefined> }).env || {};

const firebaseConfig = {
  apiKey: metaEnv.VITE_FIREBASE_API_KEY || 'AIzaSyDoWhlYfdr3unU9w9t_tk6x-u_PSivEH8Q',
  authDomain: metaEnv.VITE_FIREBASE_AUTH_DOMAIN || 'consumeriq-2df71.firebaseapp.com',
  projectId: metaEnv.VITE_FIREBASE_PROJECT_ID || 'consumeriq-2df71',
  storageBucket: metaEnv.VITE_FIREBASE_STORAGE_BUCKET || 'consumeriq-2df71.firebasestorage.app',
  messagingSenderId: metaEnv.VITE_FIREBASE_MESSAGING_SENDER_ID || '31500395415',
  appId: metaEnv.VITE_FIREBASE_APP_ID || '1:31500395415:web:c25dc61b882307a241dad2'
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.projectId &&
  firebaseConfig.apiKey !== 'your-firebase-api-key'
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;

if (isFirebaseConfigured) {
  try {
    app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    auth = getAuth(app);
    setPersistence(auth, browserLocalPersistence).catch((err) => {
      console.warn('Firebase auth persistence warning:', err);
    });
  } catch (err) {
    console.error('Failed to initialize Firebase Auth:', err);
  }
}

export { auth };

export interface FirebaseAuthResponse {
  user: User | null;
  error?: string | null;
  isUnverified?: boolean;
}

/**
 * Sign up with Email and Password via Firebase Auth
 * Automatically sends email verification and sets display name
 */
export async function signUpWithEmail(
  email: string,
  password: string,
  name?: string
): Promise<FirebaseAuthResponse> {
  if (!auth) {
    return {
      user: null,
      error: 'Firebase Auth is not configured. Please set VITE_FIREBASE_API_KEY and other Firebase variables in your environment.'
    };
  }

  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    if (name && user) {
      await updateProfile(user, {
        displayName: name
      });
    }

    // Send verification email
    if (user) {
      await sendEmailVerification(user);
    }

    return {
      user,
      isUnverified: true
    };
  } catch (err: any) {
    let message = err.message || 'Registration failed. Please try again.';
    if (err.code === 'auth/email-already-in-use') {
      message = 'An account with this email already exists. Please log in.';
    } else if (err.code === 'auth/invalid-email') {
      message = 'The email address is not valid.';
    } else if (err.code === 'auth/weak-password') {
      message = 'Password should be at least 6 characters.';
    }
    return { user: null, error: message };
  }
}

/**
 * Sign in with Email and Password via Firebase Auth
 * Checks whether the email has been verified and blocks unverified users
 */
export async function signInWithEmail(
  email: string,
  password: string
): Promise<FirebaseAuthResponse> {
  if (!auth) {
    return {
      user: null,
      error: 'Firebase Auth is not configured. Please set VITE_FIREBASE_API_KEY and other Firebase variables in your environment.'
    };
  }

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Reload user to get freshest verification state
    await user.reload();

    if (!user.emailVerified) {
      return {
        user,
        error: 'Please verify your email before continuing.',
        isUnverified: true
      };
    }

    return {
      user,
      isUnverified: false
    };
  } catch (err: any) {
    let message = err.message || 'Login failed. Please check your credentials.';
    if (
      err.code === 'auth/user-not-found' ||
      err.code === 'auth/wrong-password' ||
      err.code === 'auth/invalid-credential'
    ) {
      message = 'Invalid email or password. Please try again.';
    } else if (err.code === 'auth/too-many-requests') {
      message = 'Too many failed login attempts. Please try again later or reset password.';
    }
    return { user: null, error: message };
  }
}

/**
 * Sign in with Google using Firebase GoogleAuthProvider
 */
export async function signInWithGoogle(): Promise<FirebaseAuthResponse> {
  if (!auth) {
    return {
      user: null,
      error: 'Firebase Auth is not configured. Please set VITE_FIREBASE_API_KEY and other Firebase variables in your environment.'
    };
  }

  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const result = await signInWithPopup(auth, provider);
    return {
      user: result.user,
      isUnverified: false
    };
  } catch (err: any) {
    if (err.code === 'auth/popup-closed-by-user') {
      return { user: null, error: 'Sign in popup was closed before completing.' };
    }
    return { user: null, error: err.message || 'Google sign in failed.' };
  }
}

/**
 * Resend verification email to the currently registered or signed-in user
 */
export async function resendVerificationEmail(
  email?: string,
  password?: string
): Promise<{ success?: boolean; error?: string }> {
  if (!auth) {
    return { error: 'Firebase is not configured.' };
  }

  try {
    let targetUser = auth.currentUser;

    if (!targetUser && email && password) {
      try {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        targetUser = cred.user;
      } catch {
        // Continue with attempt
      }
    }

    if (targetUser) {
      await sendEmailVerification(targetUser);
      return { success: true };
    }

    return { error: 'Unable to locate current user session to resend verification.' };
  } catch (err: any) {
    return { error: err.message || 'Failed to resend verification email.' };
  }
}

/**
 * Sign out user via Firebase
 */
export async function signOutUser(): Promise<{ error?: string }> {
  if (!auth) {
    return {};
  }

  try {
    await signOut(auth);
    return {};
  } catch (err: any) {
    return { error: err.message || 'Failed to sign out.' };
  }
}

/**
 * Check if the current user is verified
 */
export async function checkEmailVerified(): Promise<boolean> {
  if (!auth || !auth.currentUser) return false;
  try {
    await auth.currentUser.reload();
    return auth.currentUser.emailVerified;
  } catch {
    return false;
  }
}
