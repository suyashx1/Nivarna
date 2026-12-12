import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  fetchSignInMethodsForEmail,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './firebaseClient';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email = '') {
  return String(email).trim().toLowerCase();
}

export function isValidEmailFormat(email = '') {
  return EMAIL_REGEX.test(normalizeEmail(email));
}

export async function hashEmail(email) {
  const normalized = normalizeEmail(email);
  if (!normalized) return '';
  if (!globalThis.crypto?.subtle) {
    throw new Error('Web Crypto API is required to hash email addresses.');
  }
  const bytes = new TextEncoder().encode(normalized);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function formatExistingAccountMessage(providers = []) {
  const onlyGoogle = providers.includes('google.com') && !providers.includes('password');
  if (onlyGoogle) {
    return 'An account already exists for this email address via Google Sign-In. Please sign in with Google instead of signing up.';
  }
  return 'An account already exists for this email address. Please sign in instead of signing up.';
}

export function formatFirebaseAuthError(error, context = 'signin') {
  if (!error) return 'Authentication failed.';
  if (error.code === 'auth/account-already-exists') {
    return error.message;
  }
  switch (error.code) {
    case 'auth/email-already-in-use':
      return 'An account already exists for this email address. Please sign in instead of signing up.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return context === 'signin'
        ? 'Incorrect email or password, or this account uses Google Sign-In.'
        : 'Invalid credentials provided.';
    case 'auth/user-not-found':
      return 'No account found for this email address. Please create an account first.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing verification.';
    case 'auth/popup-blocked':
      return 'Popup was blocked by the browser. Allow popups for this site and try again.';
    case 'auth/unauthorized-domain':
      return `Domain "${window.location.hostname}" is not authorized in Firebase Authentication → Settings → Authorized domains.`;
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    default:
      return error.message || 'Firebase authentication error.';
  }
}

export async function checkEmailExistsInDatabase(email) {
  const normalized = normalizeEmail(email);
  if (!isValidEmailFormat(normalized)) {
    return { exists: false, providers: [], source: null, message: '' };
  }

  let providers = [];
  let source = null;

  if (isFirebaseConfigured && db) {
    try {
      const emailHash = await hashEmail(normalized);
      const snap = await getDoc(doc(db, 'emailRegistry', emailHash));
      if (snap.exists()) {
        const data = snap.data() || {};
        providers = Array.isArray(data.providers) ? data.providers : [];
        if (data.hasGoogle && !providers.includes('google.com')) providers.push('google.com');
        if (data.hasPassword && !providers.includes('password')) providers.push('password');
        source = 'database';
        return {
          exists: true,
          providers,
          hasGoogle: Boolean(data.hasGoogle || providers.includes('google.com')),
          hasPassword: Boolean(data.hasPassword || providers.includes('password')),
          source,
          message: formatExistingAccountMessage(providers),
        };
      }
    } catch {
      // Fall through to Firebase Auth check if Firestore is unreachable
    }
  }

  if (isFirebaseConfigured && auth) {
    try {
      const methods = await fetchSignInMethodsForEmail(auth, normalized);
      if (Array.isArray(methods) && methods.length > 0) {
        return {
          exists: true,
          providers: methods,
          hasGoogle: methods.includes('google.com'),
          hasPassword: methods.includes('password'),
          source: 'firebase_auth',
          message: formatExistingAccountMessage(methods),
        };
      }
    } catch {
      // Email Enumeration Protection may block fetchSignInMethodsForEmail; handled gracefully
    }
  }

  return { exists: false, providers: [], hasGoogle: false, hasPassword: false, source: null, message: '' };
}

async function syncAuthenticatedUser(firebaseUser, displayNameOverride = '') {
  if (!firebaseUser) return null;

  const providerList = (firebaseUser.providerData || [])
    .map((p) => p?.providerId)
    .filter(Boolean);
  const primaryProvider = providerList[0] || 'password';
  const email = normalizeEmail(firebaseUser.email || '');
  const resolvedName =
    displayNameOverride ||
    firebaseUser.displayName ||
    (email ? email.split('@')[0] : 'Campus Member');

  let role = 'student_faculty';
  let department = '';

  if (isFirebaseConfigured && db) {
    const userRef = doc(db, 'users', firebaseUser.uid);
    try {
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        const existing = snap.data() || {};
        role = existing.role || 'student_faculty';
        department = existing.department || '';
        await setDoc(
          userRef,
          {
            uid: firebaseUser.uid,
            role,
            displayName: resolvedName,
            ...(email ? { email } : {}),
            photoURL: firebaseUser.photoURL || null,
            provider: primaryProvider,
            emailVerified: Boolean(firebaseUser.emailVerified),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } else {
        await setDoc(userRef, {
          uid: firebaseUser.uid,
          role: 'student_faculty',
          displayName: resolvedName,
          ...(email ? { email } : {}),
          photoURL: firebaseUser.photoURL || null,
          provider: primaryProvider,
          emailVerified: Boolean(firebaseUser.emailVerified),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch {
      // Profile read/write fallback if offline or pending verification
    }

    if (email) {
      try {
        const emailHash = await hashEmail(email);
        const regRef = doc(db, 'emailRegistry', emailHash);
        const existingReg = await getDoc(regRef);
        const existingProviders = existingReg.exists() && Array.isArray(existingReg.data()?.providers)
          ? existingReg.data().providers
          : [];
        const mergedProviders = Array.from(new Set([...existingProviders, ...providerList]));
        await setDoc(
          regRef,
          {
            uid: firebaseUser.uid,
            providers: mergedProviders.length ? mergedProviders : [primaryProvider],
            hasGoogle: mergedProviders.includes('google.com'),
            hasPassword: mergedProviders.includes('password'),
            emailVerified: Boolean(firebaseUser.emailVerified),
            ...(existingReg.exists() ? {} : { createdAt: serverTimestamp() }),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch {
        // Non-fatal if offline
      }
    }
  }

  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email || '',
    displayName: resolvedName,
    photoURL: firebaseUser.photoURL || '',
    emailVerified: Boolean(firebaseUser.emailVerified),
    provider: primaryProvider,
    providers: providerList,
    role,
    department,
  };
}

export function subscribeToAuth(onUserChange) {
  if (!isFirebaseConfigured || !auth) {
    onUserChange(null);
    return () => {};
  }

  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (!firebaseUser) {
      onUserChange(null);
      return;
    }
    try {
      const profile = await syncAuthenticatedUser(firebaseUser);
      onUserChange(profile);
    } catch {
      onUserChange({
        uid: firebaseUser.uid,
        email: firebaseUser.email || '',
        displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Campus Member',
        photoURL: firebaseUser.photoURL || '',
        emailVerified: Boolean(firebaseUser.emailVerified),
        provider: firebaseUser.providerData?.[0]?.providerId || 'firebase',
        providers: (firebaseUser.providerData || []).map((p) => p?.providerId).filter(Boolean),
        role: 'student_faculty',
        department: '',
      });
    }
  });
}

export async function loginWithGoogle() {
  if (!isFirebaseConfigured || !auth) {
    throw new Error('Firebase is not configured. Add VITE_FIREBASE_* keys first.');
  }

  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, provider);
  await result.user.reload();

  if (!result.user.emailVerified) {
    try {
      await sendEmailVerification(result.user);
    } catch {
      // Avoid blocking if verification email already sent recently
    }
  } else {
    await result.user.getIdToken(true);
  }

  return syncAuthenticatedUser(result.user);
}

export async function registerWithEmail(email, password, displayName) {
  if (!isFirebaseConfigured || !auth) {
    throw new Error('Firebase is not configured. Add VITE_FIREBASE_* keys first.');
  }

  const normalized = normalizeEmail(email);
  const existingCheck = await checkEmailExistsInDatabase(normalized);
  if (existingCheck.exists) {
    const err = new Error(existingCheck.message);
    err.code = 'auth/account-already-exists';
    err.providers = existingCheck.providers;
    throw err;
  }

  try {
    const result = await createUserWithEmailAndPassword(auth, normalized, password);
    if (displayName?.trim()) {
      await updateProfile(result.user, { displayName: displayName.trim() });
    }
    await sendEmailVerification(result.user);
    return syncAuthenticatedUser(result.user, displayName?.trim() || '');
  } catch (error) {
    if (error.code === 'auth/email-already-in-use') {
      const err = new Error(
        'An account already exists for this email address. Please sign in instead of signing up.'
      );
      err.code = 'auth/account-already-exists';
      err.providers = ['password'];
      throw err;
    }
    throw error;
  }
}

export async function loginWithEmail(email, password) {
  if (!isFirebaseConfigured || !auth) {
    throw new Error('Firebase is not configured. Add VITE_FIREBASE_* keys first.');
  }

  const normalized = normalizeEmail(email);
  try {
    const result = await signInWithEmailAndPassword(auth, normalized, password);
    await result.user.reload();
    if (result.user.emailVerified) {
      await result.user.getIdToken(true);
    }
    return syncAuthenticatedUser(result.user);
  } catch (error) {
    if (
      error.code === 'auth/invalid-credential' ||
      error.code === 'auth/wrong-password' ||
      error.code === 'auth/user-not-found'
    ) {
      const dbCheck = await checkEmailExistsInDatabase(normalized);
      if (dbCheck.exists && dbCheck.hasGoogle && !dbCheck.hasPassword) {
        const err = new Error(
          'This email is registered with Google Sign-In. Click "Continue with Google" to sign in.'
        );
        err.code = 'auth/google-account-only';
        throw err;
      }
    }
    throw error;
  }
}

export async function resendVerificationEmail() {
  if (!isFirebaseConfigured || !auth?.currentUser) {
    throw new Error('No signed-in user session found.');
  }
  await sendEmailVerification(auth.currentUser);
}

export async function reloadAndVerifyCurrentUser() {
  if (!isFirebaseConfigured || !auth?.currentUser) {
    throw new Error('No signed-in user session found.');
  }
  await auth.currentUser.reload();
  if (auth.currentUser.emailVerified) {
    await auth.currentUser.getIdToken(true);
  }
  return syncAuthenticatedUser(auth.currentUser);
}

export async function sendPasswordReset(email) {
  if (!isFirebaseConfigured || !auth) {
    throw new Error('Firebase is not configured.');
  }
  await sendPasswordResetEmail(auth, normalizeEmail(email));
}

export async function logoutUser() {
  if (!isFirebaseConfigured || !auth) return;
  await signOut(auth);
}
