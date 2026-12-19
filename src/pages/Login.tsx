import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import { BackButton } from '../components/common/BackButton';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect target if specified in query params — strictly validated against open redirects & path manipulation
  const searchParams = new URLSearchParams(location.search);
  const rawRedirect = searchParams.get('redirect') || '';
  const isSafeInternalPath =
    rawRedirect.startsWith('/') &&
    !rawRedirect.startsWith('//') &&
    !rawRedirect.includes('\\') &&
    !rawRedirect.toLowerCase().startsWith('/admin') &&
    /^\/[a-zA-Z0-9\-_/?=&]*$/.test(rawRedirect);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await signIn(email, password);
    setLoading(false);

    if (res.error) {
      setError(res.error);
    } else {
      if (isSafeInternalPath) {
        navigate(rawRedirect, { replace: true });
      } else {
        navigate('/profile', { replace: true });
      }
    }
  };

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
            <User className="w-6 h-6" />
          </div>
          <span className="text-[11px] uppercase tracking-widest font-bold text-champagne-dark">Client Portal</span>
          <h1 className="font-serif text-3xl font-bold text-burgundy">Atelier Sign In</h1>
          <p className="text-xs text-charcoal-muted leading-relaxed">
            Access your personalized optical portfolio, lens prescriptions, and order dispatch status.
          </p>
        </div>

        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-800 flex items-start gap-2.5" role="alert">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div className="flex-1">{error}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-charcoal-light font-semibold mb-1" htmlFor="loginEmail">
              Email Address
            </label>
            <input
              id="loginEmail"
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
            <div className="flex justify-between items-center mb-1">
              <label className="block text-charcoal-light font-semibold" htmlFor="loginPassword">
                Password
              </label>
              <Link 
                to="/forgot-password" 
                className="text-[11px] text-burgundy hover:text-burgundy-light font-medium transition-colors"
              >
                Forgot Password?
              </Link>
            </div>
            <input
              id="loginPassword"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full p-3.5 bg-ivory rounded-xl border border-ivory-border focus:outline-none focus:border-burgundy font-medium text-charcoal transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-burgundy hover:bg-burgundy-light text-white font-semibold text-xs uppercase tracking-wider rounded-full shadow-luxury flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 mt-2"
          >
            {loading ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <span>Sign In To Atelier</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center text-xs text-charcoal-muted pt-4 border-t border-ivory-border">
          Don't have an account yet?{' '}
          <Link to="/signup" className="text-burgundy font-semibold underline hover:text-burgundy-light ml-1">
            Register here
          </Link>
        </div>

      </div>
    </div>
  );
};
