import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { KeyRound, ArrowRight, ArrowLeft, Mail, AlertCircle, CheckCircle2 } from 'lucide-react';
import { BackButton } from '../components/common/BackButton';

export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const { resetPasswordForEmail } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await resetPasswordForEmail(email);
    setLoading(false);

    if (res.error) {
      setError(res.error);
    } else {
      setSubmitted(true);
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
            <KeyRound className="w-6 h-6" />
          </div>
          <span className="text-[11px] uppercase tracking-widest font-bold text-champagne-dark">Account Recovery</span>
          <h1 className="font-serif text-3xl font-bold text-burgundy">Reset Password</h1>
          <p className="text-xs text-charcoal-muted leading-relaxed">
            Enter your account email address. We will transmit a secure authentication link to reset your atelier password.
          </p>
        </div>

        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-800 flex items-start gap-2.5" role="alert">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div className="flex-1">{error}</div>
          </div>
        )}

        {submitted ? (
          <div className="space-y-6 text-center">
            <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <h3 className="font-serif text-lg font-bold text-emerald-950">Reset Instructions Dispatched</h3>
              <p className="text-xs text-emerald-800 leading-relaxed">
                If an account matches <strong className="font-semibold text-emerald-900">{email}</strong>, a secure password reset link has been dispatched to your inbox.
              </p>
              <p className="text-[11px] text-emerald-700 pt-1">
                Please check your inbox (and spam folder) and click the link to proceed.
              </p>
            </div>

            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-xs font-semibold text-burgundy hover:text-burgundy-light transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Atelier Sign In</span>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-charcoal-light font-semibold mb-1" htmlFor="recoveryEmail">
                Account Email Address
              </label>
              <input
                id="recoveryEmail"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="client@domain.com"
                className="w-full p-3.5 bg-ivory rounded-xl border border-ivory-border focus:outline-none focus:border-burgundy font-medium text-charcoal transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-burgundy hover:bg-burgundy-light text-white font-semibold text-xs uppercase tracking-wider rounded-full shadow-luxury flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 mt-2"
            >
              {loading ? (
                <span>Dispatching Link...</span>
              ) : (
                <>
                  <span>Send Reset Link</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="text-center pt-2">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-xs text-charcoal-muted hover:text-burgundy transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Sign In</span>
              </Link>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
