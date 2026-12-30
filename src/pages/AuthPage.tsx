import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import {
  formatUserFacingError,
  registerWithEmail,
  resetPassword,
  signInWithEmail,
  signInWithGoogle,
} from '../lib/firebase';

type AuthMode = 'signin' | 'register' | 'reset';

export function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const redirectTo = (location.state as { from?: string } | null)?.from || '/cookbook';

  const [mode, setMode] = useState<AuthMode>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleGoogle = async () => {
    setSubmitting(true);
    try {
      await signInWithGoogle();
      showToast('Welcome to American Table.', 'success');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await signInWithEmail(email, password);
        showToast('Signed in successfully.', 'success');
        navigate(redirectTo, { replace: true });
      } else if (mode === 'register') {
        await registerWithEmail(email, password, displayName);
        showToast('Account created. Welcome to American Table!', 'success');
        navigate(redirectTo, { replace: true });
      } else {
        await resetPassword(email);
        showToast('Password reset link sent if an account matches that email.', 'info');
        setMode('signin');
      }
    } catch (err) {
      showToast(formatUserFacingError(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[460px] mx-auto px-4 py-16 w-full">
      <div className="bg-white border border-[#DCD3C4] p-8 space-y-6">
        <div className="text-center space-y-2">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#0F4C54]">
            American Table
          </p>
          <h1 className="font-serif text-3xl text-[#1E1B18]">
            {mode === 'signin'
              ? 'Sign In'
              : mode === 'register'
              ? 'Create Account'
              : 'Reset Password'}
          </h1>
          <p className="text-xs text-[#534D45]">
            Sync your personal cookbook, meal calendar, grocery lists, and reviews across devices.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={submitting}
          className="w-full py-2.5 px-4 border border-[#0F4C54] text-[#0F4C54] text-sm font-medium hover:bg-[#E7F0F1] transition-colors disabled:opacity-50"
        >
          Continue with Google
        </button>

        <div className="relative text-center">
          <div className="border-t border-[#EFEAE0]" />
          <span className="bg-white px-3 text-[11px] uppercase tracking-[0.12em] text-[#8E867B] relative -top-2.5">
            or email
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-medium text-[#534D45] mb-1">Display Name</label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your name"
                className="w-full px-3 py-2.5 border border-[#DCD3C4] text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#534D45] mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="cook@example.com"
              className="w-full px-3 py-2.5 border border-[#DCD3C4] text-sm"
            />
          </div>

          {mode !== 'reset' && (
            <div>
              <label className="block text-xs font-medium text-[#534D45] mb-1">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full px-3 py-2.5 border border-[#DCD3C4] text-sm"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-[#0F4C54] text-white text-sm font-medium hover:bg-[#0A363C] disabled:opacity-50"
          >
            {submitting
              ? 'Please wait...'
              : mode === 'signin'
              ? 'Sign In'
              : mode === 'register'
              ? 'Create Account'
              : 'Send Reset Link'}
          </button>
        </form>

        <div className="pt-2 border-t border-[#EFEAE0] flex items-center justify-between text-xs text-[#534D45]">
          {mode === 'signin' ? (
            <>
              <button type="button" onClick={() => setMode('register')} className="hover:text-[#0F4C54] underline">
                Need an account?
              </button>
              <button type="button" onClick={() => setMode('reset')} className="hover:text-[#0F4C54] underline">
                Forgot password?
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setMode('signin')} className="hover:text-[#0F4C54] underline">
              Back to sign in
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
