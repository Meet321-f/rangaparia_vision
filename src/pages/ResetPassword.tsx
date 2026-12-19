import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Lock, ArrowRight, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react';
import { BackButton } from '../components/common/BackButton';

export const ResetPassword: React.FC = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isSessionValid, setIsSessionValid] = useState<boolean | null>(null);

  const { updatePassword, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;
    const hash = window.location.hash;
    const search = window.location.search;
    const hasRecoveryIndicator =
      hash.includes('type=recovery') ||
      search.includes('type=recovery') ||
      search.includes('code=');

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted) return;
      if (event === 'PASSWORD_RECOVERY' && session?.user) {
        setIsSessionValid(true);
      }
    });

    async function verifyRecoverySession() {
      // Only allow password reset on this page if the user arrived via an authentic recovery flow
      if (!hasRecoveryIndicator) {
        if (isMounted) setIsSessionValid(false);
        return;
      }

      // Give Supabase client a brief moment to exchange the recovery token/code with the server
      await new Promise((resolve) => setTimeout(resolve, 350));

      const { data, error: userErr } = await supabase.auth.getUser();
      if (!isMounted) return;

      if (!userErr && data?.user) {
        setIsSessionValid(true);
      } else {
        setIsSessionValid(false);
      }
    }

    verifyRecoverySession();

    return () => {
      isMounted = false;
      authListener?.subscription.unsubscribe();
    };
  }, []);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError('Password must be at least 6 characters in length.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter.');
      return;
    }

    setLoading(true);
    const res = await updatePassword(password);
    setLoading(false);

    if (res.error) {
      setError(res.error);
    } else {
      setSuccess(true);
      // Clean sign out of recovery session so they log in fresh with new password
      await signOut();
    }
  };

  return (
    <div className="bg-ivory min-h-screen py-16 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 border border-ivory-border shadow-luxury space-y-6" data-scroll-reveal="zoom">
        
        {/* Back navigation */}
        <div className="flex justify-between items-center pb-2 border-b border-ivory-border">
          <BackButton label="Back" fallbackPath="/login" />
          <Link to="/" className="text-[11px] font-serif font-bold text-burgundy tracking-widest uppercase hover:text-champagne-dark transition-colors">
            Rangparia Vision
          </Link>
        </div>
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-burgundy/5 flex items-center justify-center mx-auto text-burgundy">
            <Lock className="w-6 h-6" />
          </div>
          <span className="text-[11px] uppercase tracking-widest font-bold text-champagne-dark">Security Update</span>
          <h1 className="font-serif text-3xl font-bold text-burgundy">Set New Password</h1>
          <p className="text-xs text-charcoal-muted leading-relaxed">
            Please choose a strong password with at least 6 characters for your Rangparia Vision account.
          </p>
        </div>

        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-800 flex items-start gap-2.5" role="alert">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div className="flex-1">{error}</div>
          </div>
        )}

        {success ? (
          <div className="space-y-6 text-center">
            <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <h3 className="font-serif text-lg font-bold text-emerald-950">Password Updated Successfully</h3>
              <p className="text-xs text-emerald-800 leading-relaxed">
                Your credentials have been updated securely. You can now sign in to your atelier account with your new password.
              </p>
            </div>

            <Link
              to="/login"
              className="w-full py-3.5 bg-burgundy hover:bg-burgundy-light text-white font-semibold text-xs uppercase tracking-wider rounded-full shadow-luxury flex items-center justify-center gap-2 transition-all"
            >
              <span>Sign In With New Password</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : isSessionValid === false ? (
          <div className="space-y-4 text-center">
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl space-y-2 text-xs text-amber-900">
              <AlertCircle className="w-7 h-7 text-amber-700 mx-auto" />
              <p className="font-semibold text-sm">Expired or Invalid Link</p>
              <p className="text-charcoal-light">
                This password reset link is invalid or has expired. Please request a new link.
              </p>
            </div>
            <Link
              to="/forgot-password"
              className="inline-block py-3 px-6 bg-burgundy text-white text-xs font-semibold rounded-full uppercase tracking-wider shadow"
            >
              Request New Link
            </Link>
          </div>
        ) : (
          <form onSubmit={handleReset} className="space-y-4 text-xs">
            <div>
              <label className="block text-charcoal-light font-semibold mb-1" htmlFor="newPassword">
                New Password *
              </label>
              <input
                id="newPassword"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full p-3.5 bg-ivory rounded-xl border border-ivory-border focus:outline-none focus:border-burgundy font-medium text-charcoal transition-colors"
              />
            </div>

            <div>
              <label className="block text-charcoal-light font-semibold mb-1" htmlFor="confirmPassword">
                Confirm New Password *
              </label>
              <input
                id="confirmPassword"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full p-3.5 bg-ivory rounded-xl border border-ivory-border focus:outline-none focus:border-burgundy font-medium text-charcoal transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-burgundy hover:bg-burgundy-light text-white font-semibold text-xs uppercase tracking-wider rounded-full shadow-luxury flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 mt-2"
            >
              {loading ? (
                <span>Updating Password...</span>
              ) : (
                <>
                  <span>Save New Password</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

      </div>
    </div>
  );
};
