import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { RefreshCw, ShieldAlert } from 'lucide-react';

interface RouteProps {
  children: React.ReactElement;
}

/**
 * Route guard that strictly requires an authenticated customer session.
 * Unauthenticated users are redirected to /login with a return path.
 * Administrators are prevented from masquerading as ordinary customers and redirected to /admin/dashboard.
 */
export const CustomerRoute: React.FC<RouteProps> = ({ children }) => {
  const { user, isCustomer, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="bg-ivory min-h-screen py-24 flex items-center justify-center">
        <div className="text-center space-y-3">
          <RefreshCw className="w-8 h-8 text-burgundy animate-spin mx-auto" />
          <p className="text-xs font-semibold text-charcoal uppercase tracking-wider">
            Loading Client Portfolio...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  // Prevent administrative sessions from entering customer-specific profile & order pages
  if (isAdmin || !isCustomer) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children;
};

/**
 * Route guard strictly requiring verified admin permissions.
 * Unauthenticated visitors and standard customers are denied access and redirected to /admin/login.
 */
export const AdminRoute: React.FC<RouteProps> = ({ children }) => {
  const { user, isAdmin, isMfaVerified, mfaEnrolled, loading } = useAuth();

  if (loading) {
    return (
      <div className="bg-[#1A1718] min-h-screen py-24 flex items-center justify-center text-ivory">
        <div className="text-center space-y-3">
          <RefreshCw className="w-8 h-8 text-champagne animate-spin mx-auto" />
          <p className="text-xs font-semibold text-champagne uppercase tracking-widest">
            Verifying Atelier Security Credentials...
          </p>
        </div>
      </div>
    );
  }

  // Not logged in -> go to admin login
  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  // Logged in but not an authorized administrator -> deny access
  if (!isAdmin) {
    return (
      <div className="bg-[#1A1718] min-h-screen py-32 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-[#241F21] rounded-3xl p-8 border border-champagne/20 shadow-2xl text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-red-950/50 border border-red-500/30 text-red-400 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-ivory">Administrative Access Restricted</h2>
          <p className="text-xs text-charcoal-light leading-relaxed">
            Your current account (<span className="text-champagne font-mono">{user.email}</span>) does not possess atelier administrative privileges.
          </p>
          <div className="pt-2 flex flex-col gap-2">
            <a
              href="/admin/login"
              className="py-2.5 px-4 bg-burgundy hover:bg-burgundy-light text-white text-xs font-semibold rounded-full shadow transition-all uppercase tracking-wider"
            >
              Sign In With Staff Account
            </a>
            <a
              href="/"
              className="py-2.5 px-4 bg-transparent border border-champagne/30 hover:border-champagne text-champagne text-xs font-semibold rounded-full transition-all"
            >
              Return to Public Boutique
            </a>
          </div>
        </div>
      </div>
    );
  }

  // 2FA Verification Gate: Strictly require verified MFA state (fail-closed)
  if (!isMfaVerified || (mfaEnrolled && !isMfaVerified)) {
    return <Navigate to="/admin/login?mfa=required" replace />;
  }

  return children;
};
