import React, { useState } from 'react';
import ModernLoginSignup from '@/components/ui/modern-login-signup';
import {
  isValidEmailFormat,
  checkEmailExistsInDatabase,
  loginWithGoogle,
  loginWithEmail,
  registerWithEmail,
  resendVerificationEmail,
  reloadAndVerifyCurrentUser,
  sendPasswordReset,
  logoutUser,
  formatFirebaseAuthError,
} from '../services/firebaseAuth';
import { isFirebaseConfigured } from '../services/firebaseClient';

export default function AuthPage({
  initialMode = 'signin',
  pendingUser,
  onClose,
  onVerifiedUser,
}) {
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [existingEmailAlert, setExistingEmailAlert] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const handleModeChange = (isLogin) => {
    setErrorMsg('');
    setInfoMsg('');
    if (isLogin) {
      setExistingEmailAlert(null);
    }
  };

  const handleEmailBlur = async (targetEmail, isLogin) => {
    if (isLogin || !isValidEmailFormat(targetEmail)) {
      setExistingEmailAlert(null);
      return null;
    }

    setCheckingEmail(true);
    try {
      const result = await checkEmailExistsInDatabase(targetEmail);
      setExistingEmailAlert(result?.exists ? result : null);
      return result;
    } finally {
      setCheckingEmail(false);
    }
  };

  const handleGoogleAuth = async () => {
    setErrorMsg('');
    setInfoMsg('');
    setSubmitting(true);
    try {
      const user = await loginWithGoogle();
      if (user?.emailVerified) {
        onVerifiedUser?.(user);
      } else {
        setInfoMsg(
          'Your Google account needs email verification. Check your inbox and click "I\'ve Verified — Continue".'
        );
      }
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err, 'google'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignInEmail = async (email, password) => {
    setErrorMsg('');
    setInfoMsg('');
    if (!isValidEmailFormat(email)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    setSubmitting(true);
    try {
      const user = await loginWithEmail(email, password);
      if (user?.emailVerified) {
        onVerifiedUser?.(user);
      } else {
        setInfoMsg(
          `Your account (${email.trim()}) is not verified yet. Check your inbox or click Resend below.`
        );
      }
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err, 'signin'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignUpEmail = async (email, password, confirmPassword, displayName) => {
    setErrorMsg('');
    setInfoMsg('');
    if (!isValidEmailFormat(email)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const dbCheck = await handleEmailBlur(email, false);
      if (dbCheck?.exists) {
        setErrorMsg(dbCheck.message);
        return;
      }
      const user = await registerWithEmail(email, password, displayName);
      if (user?.emailVerified) {
        onVerifiedUser?.(user);
      } else {
        setInfoMsg(
          `Verification link sent to ${email.trim()}. Verify your email to enter Nivarna.`
        );
      }
    } catch (err) {
      if (err.code === 'auth/account-already-exists') {
        setExistingEmailAlert({
          exists: true,
          providers: err.providers || ['password'],
          hasGoogle: (err.providers || []).includes('google.com'),
          message: err.message,
        });
      }
      setErrorMsg(formatFirebaseAuthError(err, 'signup'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async (email) => {
    setErrorMsg('');
    setInfoMsg('');
    if (!isValidEmailFormat(email)) {
      setErrorMsg('Enter your account email first, then click Forgot password.');
      return;
    }
    setSubmitting(true);
    try {
      await sendPasswordReset(email);
      setInfoMsg(`Password reset link sent to ${email.trim()}.`);
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err, 'reset'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckVerification = async () => {
    setErrorMsg('');
    setInfoMsg('');
    setSubmitting(true);
    try {
      const updated = await reloadAndVerifyCurrentUser();
      if (updated?.emailVerified) {
        onVerifiedUser?.(updated);
      } else {
        setErrorMsg(
          'Email is still unverified. Click the verification link in your inbox, then try again.'
        );
      }
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err, 'verify'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    setErrorMsg('');
    setInfoMsg('');
    setSubmitting(true);
    try {
      await resendVerificationEmail();
      setInfoMsg(`Verification email re-sent to ${pendingUser?.email}.`);
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err, 'verify'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOutPending = async () => {
    setErrorMsg('');
    setInfoMsg('');
    await logoutUser();
  };

  return (
    <ModernLoginSignup
      initialIsLogin={initialMode !== 'signup'}
      onClose={onClose}
      isFirebaseConfigured={isFirebaseConfigured}
      pendingUser={pendingUser}
      submitting={submitting}
      checkingEmail={checkingEmail}
      existingEmailAlert={existingEmailAlert}
      errorMsg={errorMsg}
      infoMsg={infoMsg}
      onModeChange={handleModeChange}
      onEmailBlur={handleEmailBlur}
      onSignInEmail={handleSignInEmail}
      onSignUpEmail={handleSignUpEmail}
      onGoogleAuth={handleGoogleAuth}
      onForgotPassword={handleForgotPassword}
      onCheckVerification={handleCheckVerification}
      onResendVerification={handleResendVerification}
      onSignOutPending={handleSignOutPending}
      onClearExistingAlert={() => setExistingEmailAlert(null)}
    />
  );
}
