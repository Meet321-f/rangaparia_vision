import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus, ArrowRight, CheckCircle2, AlertCircle, Mail } from 'lucide-react';
import { BackButton } from '../components/common/BackButton';

export const Register: React.FC = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const { signUp } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await signUp(email, password, firstName, lastName, phone);
    setLoading(false);

    if (res.error) {
      setError(res.error);
    } else if (res.needsEmailVerification) {
      setEmailSent(true);
    } else {
      navigate('/profile');
    }
  };

  if (emailSent) {
    return (
      <div className="bg-ivory min-h-screen py-16 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 border border-ivory-border shadow-luxury text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-100">
            <Mail className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <span className="text-[11px] uppercase tracking-widest font-bold text-champagne-dark">Verification Required</span>
            <h1 className="font-serif text-3xl font-bold text-burgundy">Verify Your Email</h1>
            <p className="text-xs text-charcoal-light leading-relaxed">
              We have dispatched a verification link to <strong className="text-charcoal">{email}</strong>.
            </p>
            <p className="text-xs text-charcoal-muted leading-relaxed pt-2">
              Please click the link in your email to verify your atelier client account, then proceed to sign in.
            </p>
          </div>

          <div className="pt-4 border-t border-ivory-border">
            <Link
              to="/login"
              className="w-full py-3.5 bg-burgundy hover:bg-burgundy-light text-white font-semibold text-xs uppercase tracking-wider rounded-full shadow-luxury flex items-center justify-center gap-2 transition-all"
            >
              <span>Proceed to Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-ivory min-h-screen py-16 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 border border-ivory-border shadow-luxury space-y-6" data-scroll-reveal="zoom">
        
        {/* Back navigation */}
        <div className="flex justify-between items-center pb-2 border-b border-ivory-border">
          <BackButton label="Back" fallbackPath="/" />
          <Link to="/" className="text-[11px] font-serif font-bold text-burgundy tracking-widest uppercase hover:text-champagne-dark transition-colors">
            Rangparia Vision
          </Link>
        </div>
        
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-burgundy/5 flex items-center justify-center mx-auto text-burgundy">
            <UserPlus className="w-6 h-6" />
          </div>
          <span className="text-[11px] uppercase tracking-widest font-bold text-champagne-dark">New Client</span>
          <h1 className="font-serif text-3xl font-bold text-burgundy">Create Account</h1>
          <p className="text-xs text-charcoal-muted leading-relaxed">
            Register for bespoke frame sizing records, optical prescriptions, and expedited dispatch.
          </p>
        </div>

        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-800 flex items-start gap-2.5" role="alert">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div className="flex-1">{error}</div>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-charcoal-light font-semibold mb-1" htmlFor="regFirstName">
                First Name *
              </label>
              <input
                id="regFirstName"
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="First name"
                className="w-full p-3.5 bg-ivory rounded-xl border border-ivory-border focus:outline-none focus:border-burgundy font-medium text-charcoal transition-colors"
              />
            </div>
            <div>
              <label className="block text-charcoal-light font-semibold mb-1" htmlFor="regLastName">
                Last Name *
              </label>
              <input
                id="regLastName"
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Last name"
                className="w-full p-3.5 bg-ivory rounded-xl border border-ivory-border focus:outline-none focus:border-burgundy font-medium text-charcoal transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-charcoal-light font-semibold mb-1" htmlFor="regEmail">
              Email Address *
            </label>
            <input
              id="regEmail"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="client@domain.com"
              className="w-full p-3.5 bg-ivory rounded-xl border border-ivory-border focus:outline-none focus:border-burgundy font-medium text-charcoal transition-colors"
            />
          </div>

          <div>
            <label className="block text-charcoal-light font-semibold mb-1" htmlFor="regPhone">
              Phone Number *
            </label>
            <input
              id="regPhone"
              type="tel"
              required
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full p-3.5 bg-ivory rounded-xl border border-ivory-border focus:outline-none focus:border-burgundy font-medium text-charcoal transition-colors"
            />
          </div>

          <div>
            <label className="block text-charcoal-light font-semibold mb-1" htmlFor="regPassword">
              Set Password *
            </label>
            <input
              id="regPassword"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full p-3.5 bg-ivory rounded-xl border border-ivory-border focus:outline-none focus:border-burgundy font-medium text-charcoal transition-colors"
            />
            <span className="block text-[10px] text-charcoal-muted mt-1">Must be at least 6 characters</span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-burgundy hover:bg-burgundy-light text-white font-semibold text-xs uppercase tracking-wider rounded-full shadow-luxury flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 mt-2"
          >
            {loading ? (
              <span>Registering...</span>
            ) : (
              <>
                <span>Create Atelier Portfolio</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center text-xs text-charcoal-muted pt-4 border-t border-ivory-border">
          Already have an account?{' '}
          <Link to="/login" className="text-burgundy font-semibold underline hover:text-burgundy-light ml-1">
            Sign in
          </Link>
        </div>

      </div>
    </div>
  );
};
