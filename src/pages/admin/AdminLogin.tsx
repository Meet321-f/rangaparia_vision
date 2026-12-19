import React, { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useAuth, MfaEnrollmentInfo } from "../../context/AuthContext";
import { supabase } from "../../lib/supabase";
import {
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  KeyRound,
  Copy,
  Check,
  QrCode,
  AlertCircle,
  Lock,
  RefreshCw,
} from "lucide-react";

type LoginMode = "credentials" | "mfa_challenge" | "mfa_enroll" | "recovery";

export const AdminLogin: React.FC = () => {
  const [mode, setMode] = useState<LoginMode>("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [activeFactorId, setActiveFactorId] = useState("");
  const [enrollmentData, setEnrollmentData] =
    useState<MfaEnrollmentInfo | null>(null);
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [recoverySubmitted, setRecoverySubmitted] = useState(false);

  const {
    signInAdmin,
    verifyMfaCode,
    startMfaEnrollment,
    cancelMfaSession,
    resetPasswordForEmail,
    isAdmin,
    isMfaVerified,
    mfaEnrolled,
    user,
  } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  // If already authenticated and 2FA verified, direct to dashboard
  useEffect(() => {
    if (user && isAdmin && isMfaVerified) {
      navigate("/admin/dashboard", { replace: true });
      return;
    }

    // Only auto-initialize on initial page load if user is logged in as admin, 2FA is pending,
    // and we have NOT already loaded or created an active factor
    if (
      user &&
      isAdmin &&
      !isMfaVerified &&
      mode === "credentials" &&
      !activeFactorId &&
      !enrollmentData
    ) {
      if (mfaEnrolled) {
        supabase.auth.mfa.listFactors().then(({ data }) => {
          const verified =
            data?.totp?.filter((f) => f.status === "verified") || [];
          if (verified[0]) {
            setActiveFactorId(verified[0].id);
            setMode("mfa_challenge");
          }
        });
      } else {
        startMfaEnrollment().then((res) => {
          if (res.enrollment) {
            setActiveFactorId(res.enrollment.factorId);
            setEnrollmentData(res.enrollment);
            setMode("mfa_enroll");
          }
        });
      }
    }
  }, [
    user,
    isAdmin,
    isMfaVerified,
    mfaEnrolled,
    mode,
    activeFactorId,
    enrollmentData,
    navigate,
    startMfaEnrollment,
  ]);

  // Step 1: Initial Credential Authentication
  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await signInAdmin(email, password);
    setLoading(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    // Admin has verified TOTP factor -> Step 2A: Challenge Code
    if (res.needsMfaChallenge && res.factorId) {
      setActiveFactorId(res.factorId);
      setMode("mfa_challenge");
      setMfaCode("");
      return;
    }

    // Admin does NOT have 2FA set up -> Step 2B: Mandatory TOTP Enrollment
    if (res.needsMfaEnrollment && res.enrollment) {
      setActiveFactorId(res.enrollment.factorId);
      setEnrollmentData(res.enrollment);
      setMode("mfa_enroll");
      setMfaCode("");
      return;
    }

    // Fully authenticated and verified
    if (res.user) {
      navigate("/admin/dashboard", { replace: true });
    }
  };

  // Step 2A: Verify TOTP Challenge Code
  const handleVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaCode.trim() || !activeFactorId) return;

    setLoading(true);
    setError(null);

    const res = await verifyMfaCode(activeFactorId, mfaCode);
    setLoading(false);

    if (res.error) {
      setError(res.error);
    } else {
      navigate("/admin/dashboard", { replace: true });
    }
  };

  // Step 2B: Verify and Activate Initial TOTP Enrollment
  const handleEnrollmentVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaCode.trim() || !activeFactorId) return;

    setLoading(true);
    setError(null);

    const res = await verifyMfaCode(activeFactorId, mfaCode);
    setLoading(false);

    if (res.error) {
      setError(res.error);
    } else {
      navigate("/admin/dashboard", { replace: true });
    }
  };

  // Step 3: Password Recovery
  const handleRecoverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const result = await resetPasswordForEmail(email);
    setLoading(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setRecoverySubmitted(true);
  };

  const handleCopySecret = async () => {
    if (!enrollmentData?.secret) return;
    try {
      await navigator.clipboard.writeText(enrollmentData.secret);
      setCopiedSecret(true);
      setTimeout(() => setCopiedSecret(false), 2500);
    } catch {
      // Clipboard fallback
    }
  };

  const handleCancelMfa = async () => {
    setLoading(true);
    await cancelMfaSession();
    setLoading(false);
    setMode("credentials");
    setPassword("");
    setMfaCode("");
    setActiveFactorId("");
    setEnrollmentData(null);
    setError(null);
  };

  const handleRegenerateQr = async () => {
    setLoading(true);
    setError(null);
    setMfaCode("");
    setCopiedSecret(false);
    const res = await startMfaEnrollment();
    setLoading(false);
    if (res.enrollment) {
      setActiveFactorId(res.enrollment.factorId);
      setEnrollmentData(res.enrollment);
    } else {
      setError(
        res.error || "Failed to regenerate 2FA QR code. Please try again.",
      );
    }
  };

  // Render QR Code from data URI or raw SVG
  const renderQrCode = (qrCode: string) => {
    const qrSrc = qrCode.startsWith("data:")
      ? qrCode
      : `data:image/svg+xml;utf-8,${encodeURIComponent(qrCode)}`;

    return (
      <div className="admin-mfa-qr-box">
        <img src={qrSrc} alt="Two-Factor Authentication Setup QR Code" />
      </div>
    );
  };

  return (
    <div className="admin-login">
      <div className="admin-login-card">
        <div className="admin-login-rule" />

        <div className="admin-login-brand">
          <img src="/assets/images/logo/logo.svg" alt="Rangparia Vision" />
          <h2>RANGPARIA VISION</h2>
          <div>MANAGEMENT PORTAL</div>
        </div>

        {error && (
          <div className="admin-login-error" role="alert">
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* ========================================================
            MODE: 2FA TOTP CHALLENGE (Enrolled Admins)
           ======================================================== */}
        {mode === "mfa_challenge" && (
          <div>
            <div style={{ textAlign: "center", marginBottom: "1.25rem" }}>
              <div className="admin-mfa-badge">
                <ShieldCheck size={12} />
                <span>2FA Security Verification</span>
              </div>
              <h3
                style={{
                  color: "var(--text-white)",
                  fontSize: "1.2rem",
                  margin: "0 0 0.4rem",
                  fontFamily: "var(--font-serif)",
                }}
              >
                Two-Factor Verification
              </h3>
              <p className="admin-mfa-instructions">
                Open your authenticator app (Google Authenticator, 1Password, or
                Authy) and enter the current 6-digit code for{" "}
                <strong>{user?.email || email}</strong>.
              </p>
            </div>

            <form onSubmit={handleVerifyMfa}>
              <div className="form-group" style={{ marginBottom: "1.5rem" }}>
                <label className="form-label" htmlFor="mfa-challenge-code">
                  6-Digit Verification Code
                </label>
                <input
                  id="mfa-challenge-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  autoFocus
                  required
                  className="form-control admin-mfa-code-input"
                  placeholder="000000"
                  value={mfaCode}
                  onChange={(e) =>
                    setMfaCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                />
              </div>

              <button
                type="submit"
                disabled={loading || mfaCode.length !== 6}
                className="btn-admin btn-admin-primary admin-login-submit"
              >
                {loading ? "Verifying Code..." : "Authorize Terminal Access →"}
              </button>

              <div style={{ textAlign: "center", marginTop: "1.25rem", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                <button
                  type="button"
                  onClick={handleCancelMfa}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--admin-text-muted)",
                    fontSize: "0.75rem",
                    cursor: "pointer",
                    textDecoration: "underline",
                  }}
                >
                  Cancel and sign in with another account
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================
            MODE: 2FA TOTP ENROLLMENT (Mandatory for All Admins)
           ======================================================== */}
        {mode === "mfa_enroll" && (
          <div>
            <div style={{ textAlign: "center", marginBottom: "1rem" }}>
              <div
                className="admin-mfa-badge"
                style={{ borderColor: "var(--border-gold-bright)" }}
              >
                <Lock size={12} />
                <span>Mandatory Atelier Security Policy</span>
              </div>
              <h3
                style={{
                  color: "var(--text-white)",
                  fontSize: "1.15rem",
                  margin: "0 0 0.35rem",
                  fontFamily: "var(--font-serif)",
                }}
              >
                Activate Two-Factor Authentication
              </h3>
              <p
                className="admin-mfa-instructions"
                style={{ fontSize: "0.75rem" }}
              >
                To safeguard luxury inventory, pricing, and client records, all
                staff accounts must bind a TOTP authenticator app.
              </p>
            </div>

            {enrollmentData ? (
              <div>
                {/* QR Code Container */}
                {renderQrCode(enrollmentData.qrCode)}

                <div style={{ textAlign: "center", margin: "0.4rem 0 1rem" }}>
                  <button
                    type="button"
                    onClick={handleRegenerateQr}
                    disabled={loading}
                    style={{
                      background: "none",
                      border: "none",
                      color: "var(--gold-primary)",
                      fontSize: "0.72rem",
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                    }}
                  >
                    <RefreshCw
                      size={12}
                      className={loading ? "animate-spin" : ""}
                    />
                    <span>Scan code didn't work? Generate Fresh QR Code</span>
                  </button>
                </div>

                {/* Secret Key with Copy Option */}
                <div style={{ marginBottom: "1.25rem" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "0.68rem",
                        color: "var(--admin-text-muted)",
                        textTransform: "uppercase",
                        letterSpacing: "0.06em",
                      }}
                    >
                      Secret Key (Manual Entry):
                    </span>
                    <button
                      type="button"
                      onClick={handleCopySecret}
                      style={{
                        background: "none",
                        border: "none",
                        color: copiedSecret
                          ? "var(--status-active-text)"
                          : "var(--gold-primary)",
                        fontSize: "0.68rem",
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      {copiedSecret ? <Check size={12} /> : <Copy size={12} />}
                      <span>{copiedSecret ? "Copied" : "Copy Key"}</span>
                    </button>
                  </div>
                  <div className="admin-mfa-secret-row">
                    <span className="admin-mfa-secret-text">
                      {enrollmentData.secret}
                    </span>
                  </div>
                </div>

                <form onSubmit={handleEnrollmentVerify}>
                  <div
                    className="form-group"
                    style={{ marginBottom: "1.5rem" }}
                  >
                    <label className="form-label" htmlFor="mfa-enroll-code">
                      Enter 6-Digit Code from App to Confirm Setup
                    </label>
                    <input
                      id="mfa-enroll-code"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      autoFocus
                      required
                      className="form-control admin-mfa-code-input"
                      placeholder="000000"
                      value={mfaCode}
                      onChange={(e) =>
                        setMfaCode(
                          e.target.value.replace(/\D/g, "").slice(0, 6),
                        )
                      }
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading || mfaCode.length !== 6}
                    className="btn-admin btn-admin-primary admin-login-submit"
                  >
                    {loading
                      ? "Activating 2FA..."
                      : "Verify & Complete 2FA Setup →"}
                  </button>

                  <div style={{ textAlign: "center", marginTop: "1rem" }}>
                    <button
                      type="button"
                      onClick={handleCancelMfa}
                      style={{
                        background: "none",
                        border: "none",
                        color: "var(--admin-text-muted)",
                        fontSize: "0.75rem",
                        cursor: "pointer",
                        textDecoration: "underline",
                      }}
                    >
                      Cancel and sign out
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "2rem 0" }}>
                <p
                  style={{ color: "var(--gold-primary)", fontSize: "0.82rem" }}
                >
                  Generating atelier cryptographic security key...
                </p>
              </div>
            )}
          </div>
        )}

        {/* ========================================================
            MODE: PASSWORD RECOVERY
           ======================================================== */}
        {mode === "recovery" &&
          (recoverySubmitted ? (
            <div style={{ textAlign: "center", padding: "1rem 0" }}>
              <CheckCircle2
                style={{
                  width: 44,
                  height: 44,
                  color: "var(--status-active-text)",
                  margin: "0 auto 1rem",
                }}
              />
              <h3
                style={{
                  color: "var(--text-white)",
                  fontSize: "1.1rem",
                  marginBottom: "0.5rem",
                  fontFamily: "var(--font-serif)",
                }}
              >
                Recovery Link Dispatched
              </h3>
              <p
                style={{
                  color: "var(--text-muted)",
                  fontSize: "0.8rem",
                  lineHeight: 1.6,
                  marginBottom: "1.5rem",
                }}
              >
                If an authorized administrative profile exists for{" "}
                <strong>{email}</strong>, a secure credential recovery link has
                been delivered.
              </p>
              <button
                type="button"
                onClick={() => {
                  setMode("credentials");
                  setRecoverySubmitted(false);
                }}
                className="btn-admin btn-admin-primary"
                style={{ width: "100%" }}
              >
                Return to Login
              </button>
            </div>
          ) : (
            <form onSubmit={handleRecoverySubmit}>
              <div className="form-group" style={{ marginBottom: "1.5rem" }}>
                <label className="form-label" htmlFor="recovery-email">
                  Staff Recovery Email
                </label>
                <input
                  id="recovery-email"
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="[EMAIL_ADDRESS]"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-admin btn-admin-primary admin-login-submit"
              >
                {loading
                  ? "Transmitting Instructions..."
                  : "Send Password Reset Link →"}
              </button>

              <div style={{ textAlign: "center", marginTop: "1rem" }}>
                <button
                  type="button"
                  onClick={() => setMode("credentials")}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--admin-text-muted)",
                    fontSize: "0.75rem",
                    cursor: "pointer",
                    textDecoration: "underline",
                  }}
                >
                  Cancel and return to sign in
                </button>
              </div>
            </form>
          ))}

        {/* ========================================================
            MODE: CREDENTIALS LOGIN (Email + Password)
           ======================================================== */}
        {mode === "credentials" && (
          <form onSubmit={handleCredentialsSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="admin-email">
                Username or Administrator Email
              </label>
              <input
                id="admin-email"
                type="text"
                name="username"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="[EMAIL_ADDRESS]"
                required
                autoComplete="username"
              />
            </div>

            <div className="form-group" style={{ marginBottom: "1.25rem" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: ".4rem",
                }}
              >
                <label
                  className="form-label"
                  htmlFor="admin-password"
                  style={{ marginBottom: 0 }}
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setMode("recovery")}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--gold-primary)",
                    fontSize: "0.72rem",
                    cursor: "pointer",
                  }}
                >
                  Forgot password?
                </button>
              </div>
              <input
                id="admin-password"
                type="password"
                name="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="•••••••••"
                required
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-admin btn-admin-primary admin-login-submit"
            >
              {loading ? "Authenticating..." : "Sign In to Management Portal →"}
            </button>
          </form>
        )}

        <div style={{ marginTop: "1.25rem", textAlign: "center" }}>
          <Link
            to="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              color: "var(--admin-text-muted)",
              fontSize: "0.75rem",
              textDecoration: "none",
            }}
          >
            <ArrowLeft style={{ width: 14, height: 14 }} /> Return to Public
            Boutique
          </Link>
        </div>

        <div className="admin-login-footer">
          Rangparia Opticals, Bilimora • Protected with Supabase Auth MFA (TOTP)
        </div>
      </div>
    </div>
  );
};
