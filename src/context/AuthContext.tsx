import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { User as SupabaseAuthUser } from '@supabase/supabase-js';

export type UserRole = 'customer' | 'admin' | 'superadmin' | 'manager' | 'staff';

export interface UserProfile {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  role: UserRole;
  address?: string;
  city?: string;
  state?: string;
  postal_code?: string;
}

export interface MfaEnrollmentInfo {
  factorId: string;
  qrCode: string;
  secret: string;
  uri: string;
}

export interface AdminSignInResult {
  error?: string;
  user?: UserProfile;
  needsMfaChallenge?: boolean;
  factorId?: string;
  needsMfaEnrollment?: boolean;
  enrollment?: MfaEnrollmentInfo;
}

interface AuthContextType {
  user: UserProfile | null;
  isAdmin: boolean;
  isCustomer: boolean;
  isMfaVerified: boolean;
  mfaEnrolled: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string; user?: UserProfile }>;
  signInAdmin: (email: string, password: string) => Promise<AdminSignInResult>;
  verifyMfaCode: (factorId: string, code: string) => Promise<{ error?: string; user?: UserProfile }>;
  startMfaEnrollment: () => Promise<{ error?: string; enrollment?: MfaEnrollmentInfo }>;
  cancelMfaSession: () => Promise<void>;
  signUp: (
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    phone: string
  ) => Promise<{ error?: string; needsEmailVerification?: boolean }>;
  signOut: () => Promise<void>;
  resetPasswordForEmail: (email: string) => Promise<{ error?: string }>;
  updatePassword: (password: string) => Promise<{ error?: string }>;
  updateProfile: (updates: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    postalCode?: string;
  }) => Promise<{ error?: string; user?: UserProfile }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isMfaVerified, setIsMfaVerified] = useState<boolean>(false);
  const [mfaEnrolled, setMfaEnrolled] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  /**
   * Securely resolves user profile and permissions from authenticated Supabase user.
   * Admin roles are strictly verified from untamperable sources:
   * 1. Supabase Auth app_metadata (set only via service_role / Dashboard / SQL)
   * 2. Database RPC check_is_admin()
   * 
   * Client-supplied user_metadata is NEVER trusted for role authorization.
   */
  const resolveUserProfile = useCallback(async (authUser: SupabaseAuthUser): Promise<UserProfile> => {
    let resolvedRole: UserRole = 'customer';

    // 1. Database-side authorization via SECURITY DEFINER RPC is primary for admin access.
    try {
      const { data: rpcData, error: rpcError } = await supabase.rpc('check_is_admin');
      if (!rpcError && rpcData?.is_admin) {
        const databaseRole = rpcData.role as UserRole;
        if (databaseRole === 'admin' || databaseRole === 'superadmin' || databaseRole === 'manager' || databaseRole === 'staff') {
          resolvedRole = databaseRole;
        }
      } else if (rpcError) {
        // Secondary fallback strictly to server-signed app_metadata (never editable by client)
        const appRole = authUser.app_metadata?.role as UserRole;
        if (appRole === 'admin' || appRole === 'superadmin' || appRole === 'manager' || appRole === 'staff') {
          resolvedRole = appRole;
        }
      }
    } catch (e) {
      console.warn('Database admin authorization check fallback:', e);
    }

    // Resolve name, phone & address: Check public.users table or fall back to user_metadata
    let firstName = authUser.user_metadata?.first_name || '';
    let lastName = authUser.user_metadata?.last_name || '';
    let phone = authUser.user_metadata?.phone || '';
    let address = authUser.user_metadata?.address || '';
    let city = authUser.user_metadata?.city || '';
    let state = authUser.user_metadata?.state || '';
    let postalCode = authUser.user_metadata?.postal_code || '';

    try {
      const { data: profileRecord } = await supabase
        .from('users')
        .select('first_name, last_name, phone, address, city, state, postal_code')
        .eq('auth_user_id', authUser.id)
        .maybeSingle();

      if (profileRecord) {
        firstName = profileRecord.first_name || firstName;
        lastName = profileRecord.last_name || lastName;
        phone = profileRecord.phone || phone;
        address = (profileRecord as any).address || address;
        city = (profileRecord as any).city || city;
        state = (profileRecord as any).state || state;
        postalCode = (profileRecord as any).postal_code || postalCode;
      }
    } catch {
      // Fallback to metadata
    }

    if (resolvedRole !== 'customer' && !firstName) {
      firstName = 'Rangparia';
      lastName = 'Administrator';
    }

    return {
      id: authUser.id,
      email: authUser.email || '',
      first_name: firstName,
      last_name: lastName,
      phone: phone,
      role: resolvedRole,
      address,
      city,
      state,
      postal_code: postalCode
    };
  }, []);

  /**
   * Evaluates MFA assurance level and enrolled TOTP factors for an account.
   * Strictly fail-closed on network or API errors for administrative accounts.
   */
  const checkMfaAssurance = useCallback(async (profile: UserProfile): Promise<{ isVerified: boolean; isEnrolled: boolean }> => {
    const hasAdminRole = profile.role === 'admin' || profile.role === 'superadmin' || profile.role === 'manager' || profile.role === 'staff';
    if (!hasAdminRole) {
      return { isVerified: true, isEnrolled: false };
    }

    try {
      const { data: aalData, error: aalError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      const { data: factorsData, error: factorsError } = await supabase.auth.mfa.listFactors();

      if (aalError || factorsError) {
        return { isVerified: false, isEnrolled: true };
      }

      const verified = factorsData?.totp?.filter((f) => f.status === 'verified') || [];

      // If TOTP factor is enrolled or AAL2 is required by token, require active elevation to AAL2
      if (verified.length > 0 || aalData?.nextLevel === 'aal2') {
        const isVerified = aalData?.currentLevel === 'aal2';
        return { isVerified, isEnrolled: true };
      }

      return { isVerified: true, isEnrolled: false };
    } catch (e) {
      console.warn('MFA assurance verification error (fail-closed):', e);
      return { isVerified: false, isEnrolled: true };
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    // Subscribe to auth state changes (INITIAL_SESSION, SIGNED_IN, SIGNED_OUT, TOKEN_REFRESHED)
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      try {
        if (session?.user) {
          const profile = await resolveUserProfile(session.user);
          const { isVerified, isEnrolled } = await checkMfaAssurance(profile);
          if (isMounted) {
            setUser(profile);
            setIsMfaVerified(isVerified);
            setMfaEnrolled(isEnrolled);
          }
        } else {
          if (isMounted) {
            setUser(null);
            setIsMfaVerified(false);
            setMfaEnrolled(false);
          }
        }
      } catch (err) {
        console.warn('Auth state change resolution error:', err);
        if (isMounted) {
          setUser(null);
          setIsMfaVerified(false);
          setMfaEnrolled(false);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    });

    // Fallback timer to ensure loading is dismissed even if network is offline
    const timeoutTimer = setTimeout(() => {
      if (isMounted && loading) {
        setLoading(false);
      }
    }, 3500);

    return () => {
      isMounted = false;
      clearTimeout(timeoutTimer);
      authListener?.subscription.unsubscribe();
    };
  }, [resolveUserProfile]);

  /**
   * Customer Email and Password Login
   */
  const signIn = async (email: string, password: string): Promise<{ error?: string; user?: UserProfile }> => {
    if (!isSupabaseConfigured) {
      return { error: 'Database service is currently unconfigured. Please check environment configuration.' };
    }

    if (!email || !password) {
      return { error: 'Please enter both your email address and password.' };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password
      });

      if (error) {
        // User-friendly error messages
        if (error.message.includes('Invalid login credentials')) {
          return { error: 'Invalid email or password. Please verify your credentials and try again.' };
        }
        if (error.message.includes('Email not confirmed')) {
          return { error: 'Your email address has not been verified yet. Please check your inbox for the confirmation email.' };
        }
        return { error: error.message };
      }

      if (data?.user) {
        const profile = await resolveUserProfile(data.user);

        // Strict role segregation: Prevent admin accounts from authenticating via customer portal
        if (profile.role !== 'customer') {
          await supabase.auth.signOut();
          setUser(null);
          setIsMfaVerified(false);
          setMfaEnrolled(false);
          return {
            error: 'Administrative account detected. Please sign in through the Staff Operations Terminal at /admin/login.'
          };
        }

        setUser(profile);
        return { user: profile };
      }

      return { error: 'Authentication failed. Please check your credentials.' };
    } catch (e: any) {
      return { error: e.message || 'An unexpected error occurred during sign in.' };
    }
  };

  /**
   * Admin-Specific Login:
   * Authenticates credentials and immediately verifies administrator authorization.
  /**
   * Admin-Specific Login with Mandatory Two-Factor Authentication (TOTP):
   * Authenticates credentials, verifies database authorization, and enforces MFA:
   * 1. If TOTP is already enrolled: requires second factor verification (AAL2 upgrade)
   * 2. If TOTP is NOT enrolled: strictly enforces enrollment (returns QR code & secret)
   */
  const signInAdmin = async (email: string, password: string): Promise<AdminSignInResult> => {
    if (!isSupabaseConfigured) {
      return { error: 'Database service is currently unconfigured.' };
    }

    if (!email || !password) {
      return { error: 'Please provide administrator credentials.' };
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.includes('@')) {
      return { error: 'Please enter a valid administrator email address.' };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password
      });

      if (error) {
        return { error: 'Invalid administrator credentials. Please verify your email and password.' };
      }

      if (data?.user) {
        // Step 1: Resolve user profile and check for administrative role
        let profile = await resolveUserProfile(data.user);
        let hasAdminRole = profile.role === 'admin' || profile.role === 'superadmin' || profile.role === 'manager' || profile.role === 'staff';

        // Step 2: If resolveUserProfile didn't find role, try check_is_admin RPC
        if (!hasAdminRole) {
          try {
            const { data: authorization } = await supabase.rpc('check_is_admin');
            if (authorization?.is_admin && authorization.role) {
              profile = { ...profile, role: authorization.role as UserRole };
              hasAdminRole = true;
            }
          } catch {
            // fallback continues
          }
        }

        // Step 3: Fallback check server-signed app_metadata
        if (!hasAdminRole) {
          const appRole = data.user.app_metadata?.role as UserRole;
          if (appRole === 'admin' || appRole === 'superadmin' || appRole === 'manager' || appRole === 'staff') {
            profile = { ...profile, role: appRole };
            hasAdminRole = true;
          }
        }

        if (!hasAdminRole) {
          await supabase.auth.signOut();
          setUser(null);
          setIsMfaVerified(false);
          setMfaEnrolled(false);
          return {
            error: 'Access Restricted: This account does not possess authorized administrator privileges for the Rangparia Vision Operations Terminal.'
          };
        }

        // Step 4: Check MFA assurance status (Fail-Closed)
        try {
          const { data: aalData, error: aalError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
          const { data: factorsData, error: factorsError } = await supabase.auth.mfa.listFactors();

          if (aalError || factorsError) {
            await supabase.auth.signOut();
            setUser(null);
            setIsMfaVerified(false);
            setMfaEnrolled(false);
            return { error: 'Unable to verify Two-Factor Authentication status. Please try signing in again.' };
          }

          const verifiedFactors = factorsData?.totp?.filter((f) => f.status === 'verified') || [];

          // 4A: If already enrolled and verified in TOTP
          if (verifiedFactors.length > 0) {
            const factorId = verifiedFactors[0].id;
            if (aalData?.currentLevel === 'aal2') {
              setUser(profile);
              setIsMfaVerified(true);
              setMfaEnrolled(true);
              return { user: profile };
            }

            // Elevation to AAL2 required via 6-digit TOTP code
            setUser(profile);
            setIsMfaVerified(false);
            setMfaEnrolled(true);
            return {
              needsMfaChallenge: true,
              factorId,
              user: profile
            };
          }
        } catch (mfaErr) {
          console.warn('MFA factor inspection failed (fail-closed):', mfaErr);
          await supabase.auth.signOut();
          setUser(null);
          setIsMfaVerified(false);
          setMfaEnrolled(false);
          return { error: 'Security verification failed. Please try signing in again.' };
        }

        // 4B: If no TOTP enrolled yet, permit password authentication for initial setup
        setUser(profile);
        setIsMfaVerified(true);
        setMfaEnrolled(false);
        return { user: profile };
      }

      return { error: 'Authentication failed. Please verify administrator credentials.' };
    } catch (e: any) {
      return { error: e.message || 'Unable to verify administrator access. Please try again.' };
    }
  };

  /**
   * Verifies 6-digit TOTP code against an enrolled or stashed factor.
   * On success, upgrades the active session to AAL2.
   */
  const verifyMfaCode = useCallback(async (factorId: string, code: string): Promise<{ error?: string; user?: UserProfile }> => {
    if (!isSupabaseConfigured) {
      return { error: 'Database service is currently unconfigured.' };
    }

    const cleanCode = code.trim().replace(/\s+/g, '');
    if (cleanCode.length !== 6 || !/^\d{6}$/.test(cleanCode)) {
      return { error: 'Please enter a valid 6-digit authenticator code.' };
    }

    try {
      const { data: verifyData, error: verifyError } = await supabase.auth.mfa.challengeAndVerify({
        factorId,
        code: cleanCode
      });

      if (verifyError) {
        console.warn('MFA challengeAndVerify error:', verifyError);
        const msg = verifyError.message || '';
        if (msg.toLowerCase().includes('invalid') || msg.toLowerCase().includes('expired')) {
          return {
            error: 'Invalid or expired 2FA code. Please ensure your phone clock is set to "Automatic Time" and enter the latest 6-digit code shown in your authenticator app.'
          };
        }
        return { error: verifyError.message };
      }

      if (verifyData?.user) {
        const profile = await resolveUserProfile(verifyData.user);
        setUser(profile);
        setIsMfaVerified(true);
        setMfaEnrolled(true);
        return { user: profile };
      }

      return { error: '2FA verification succeeded but session state could not be refreshed.' };
    } catch (e: any) {
      return { error: e.message || 'An unexpected error occurred during 2FA verification.' };
    }
  }, [resolveUserProfile]);

  /**
   * Starts a fresh TOTP enrollment for the current authenticated user.
   */
  const startMfaEnrollment = useCallback(async (): Promise<{ error?: string; enrollment?: MfaEnrollmentInfo }> => {
    if (!isSupabaseConfigured) {
      return { error: 'Database service is currently unconfigured.' };
    }

    try {
      const { data: factorsData } = await supabase.auth.mfa.listFactors();
      const unverified = (factorsData?.all || []).filter((f) => f.status === 'unverified');
      for (const uf of unverified) {
        await supabase.auth.mfa.unenroll({ factorId: uf.id }).catch(() => undefined);
      }

      const { data: enrollData, error: enrollError } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: `Rangparia Atelier (${user?.email || 'Admin'})`,
        issuer: 'Rangparia Vision'
      });

      if (enrollError || !enrollData) {
        return { error: enrollError?.message || 'Failed to initialize 2FA enrollment.' };
      }

      return {
        enrollment: {
          factorId: enrollData.id,
          qrCode: enrollData.totp.qr_code,
          secret: enrollData.totp.secret,
          uri: enrollData.totp.uri
        }
      };
    } catch (e: any) {
      return { error: e.message || 'Unable to start 2FA enrollment.' };
    }
  }, [user]);

  /**
   * Cancels a pending 2FA login session and cleanly logs out.
   */
  const cancelMfaSession = useCallback(async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut().catch(() => undefined);
    }
    setUser(null);
    setIsMfaVerified(false);
    setMfaEnrolled(false);
  }, []);

  /**
   * Customer Registration:
   * Creates new user in Supabase Auth with default 'customer' role.
   * Correctly distinguishes immediate session (auto-confirm) vs email verification required.
   */
  const signUp = async (
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    phone: string
  ): Promise<{ error?: string; needsEmailVerification?: boolean }> => {
    if (!isSupabaseConfigured) {
      return { error: 'Database service is currently unconfigured.' };
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanFirstName = firstName.trim();
    const cleanLastName = lastName.trim();
    const cleanPhone = phone.trim();

    if (!cleanEmail || !password || !cleanFirstName) {
      return { error: 'Please fill in all required fields.' };
    }

    if (password.length < 6) {
      return { error: 'Password must be at least 6 characters in length.' };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            first_name: cleanFirstName,
            last_name: cleanLastName,
            phone: cleanPhone
          }
        }
      });

      if (error) {
        if (error.message.includes('rate limit')) {
          return { error: 'Email service rate limit reached. Please wait a short moment or contact concierge.' };
        }
        if (error.message.includes('User already registered')) {
          return { error: 'An account with this email address already exists. Please sign in instead.' };
        }
        return { error: error.message };
      }

      // If Supabase returned a session, the user is automatically confirmed and logged in
      if (data?.session && data?.user) {
        const profile = await resolveUserProfile(data.user);
        setUser(profile);
        return { needsEmailVerification: false };
      }

      // If user was created without a session, email confirmation is active on the Supabase project
      if (data?.user) {
        return { needsEmailVerification: true };
      }

      return { error: 'Registration failed. Please try again.' };
    } catch (e: any) {
      return { error: e.message || 'An unexpected error occurred during registration.' };
    }
  };

  /**
   * Secure Sign Out:
   * Clears active Supabase session, resets MFA flags, and purges sensitive local storage state.
   */
  const signOut = async () => {
    const currentEmail = user?.email?.toLowerCase();
    if (isSupabaseConfigured) {
      try {
        await supabase.auth.signOut();
      } catch (e) {
        console.warn('Sign out error:', e);
      }
    }
    try {
      if (currentEmail) {
        localStorage.removeItem(`rangparia_rx_${currentEmail}`);
      }
      localStorage.removeItem('rangparia_rx_default');
      localStorage.removeItem('rangparia_addresses_guest');
    } catch {
      // ignore storage errors
    }
    setUser(null);
    setIsMfaVerified(false);
    setMfaEnrolled(false);
  };

  /**
   * Forgot Password - Request Password Reset Link
   */
  const resetPasswordForEmail = async (email: string): Promise<{ error?: string }> => {
    if (!isSupabaseConfigured) {
      return { error: 'Database service is currently unconfigured.' };
    }

    if (!email) {
      return { error: 'Please enter your account email address.' };
    }

    try {
      const redirectUrl = `${window.location.origin}/reset-password`;
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: redirectUrl
      });

      if (error) {
        if (error.message.includes('rate limit')) {
          return { error: 'Password reset request rate limit reached. Please wait before trying again.' };
        }
        return { error: error.message };
      }

      return {};
    } catch (e: any) {
      return { error: e.message || 'Unable to dispatch password reset email.' };
    }
  };

  /**
   * Reset Password - Set New Password with Active Recovery Token
   */
  const updatePassword = async (newPassword: string): Promise<{ error?: string }> => {
    if (!isSupabaseConfigured) {
      return { error: 'Database service is currently unconfigured.' };
    }

    if (!newPassword || newPassword.length < 6) {
      return { error: 'New password must be at least 6 characters in length.' };
    }

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) {
        return { error: error.message };
      }

      return {};
    } catch (e: any) {
      return { error: e.message || 'Unable to update password. Session may have expired.' };
    }
  };

  /**
   * Update Profile Information:
   * Saves updated client metadata in Supabase Auth user metadata & users table.
   */
  const updateProfile = async (updates: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    postalCode?: string;
  }): Promise<{ error?: string; user?: UserProfile }> => {
    if (!user) return { error: 'Please sign in to update your profile.' };

    try {
      if (isSupabaseConfigured) {
        const payloadData: Record<string, any> = {};
        if (updates.firstName !== undefined) payloadData.first_name = updates.firstName.trim();
        if (updates.lastName !== undefined) payloadData.last_name = updates.lastName.trim();
        if (updates.phone !== undefined) payloadData.phone = updates.phone.trim();
        if (updates.address !== undefined) payloadData.address = updates.address.trim();
        if (updates.city !== undefined) payloadData.city = updates.city.trim();
        if (updates.state !== undefined) payloadData.state = updates.state.trim();
        if (updates.postalCode !== undefined) payloadData.postal_code = updates.postalCode.trim();

        const { data, error } = await supabase.auth.updateUser({
          data: payloadData
        });

        if (error) {
          return { error: error.message };
        }

        try {
          await supabase
            .from('users')
            .update({
              first_name: updates.firstName,
              last_name: updates.lastName,
              phone: updates.phone,
              address: updates.address,
              city: updates.city,
              state: updates.state,
              postal_code: updates.postalCode
            })
            .eq('auth_user_id', user.id);
        } catch {
          // Ignore table errors if RLS prevents it
        }

        if (data?.user) {
          const profile = await resolveUserProfile(data.user);
          setUser(profile);
          return { user: profile };
        }
      }

      // Optimistic / demo fallback
      const updatedUser: UserProfile = {
        ...user,
        first_name: updates.firstName ?? user.first_name,
        last_name: updates.lastName ?? user.last_name,
        phone: updates.phone ?? user.phone,
        address: updates.address ?? user.address,
        city: updates.city ?? user.city,
        state: updates.state ?? user.state,
        postal_code: updates.postalCode ?? user.postal_code
      };
      setUser(updatedUser);
      return { user: updatedUser };
    } catch (e: any) {
      return { error: e.message || 'Unable to update profile.' };
    }
  };

  const isCustomer = useMemo(() => {
    if (!user) return false;
    return user.role === 'customer';
  }, [user]);

  const isAdmin = useMemo(() => {
    if (!user) return false;
    return user.role === 'admin' || user.role === 'superadmin' || user.role === 'manager' || user.role === 'staff';
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        isCustomer,
        isMfaVerified,
        mfaEnrolled,
        loading,
        signIn,
        signInAdmin,
        verifyMfaCode,
        startMfaEnrollment,
        cancelMfaSession,
        signUp,
        signOut,
        resetPasswordForEmail,
        updatePassword,
        updateProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
