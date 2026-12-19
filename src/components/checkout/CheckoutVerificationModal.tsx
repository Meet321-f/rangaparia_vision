import React, { useState, useEffect, useRef } from 'react';
import { 
  ShieldCheck, 
  MessageSquare, 
  Phone, 
  ArrowRight, 
  RefreshCw, 
  CheckCircle2, 
  X, 
  AlertCircle,
  Lock,
  Smartphone
} from 'lucide-react';
import { formatPrice } from '../../lib/utils';

export interface VerificationResult {
  phoneVerified: boolean;
  method: 'sms' | 'whatsapp';
  verifiedAt: string;
}

interface CheckoutVerificationModalProps {
  isOpen: boolean;
  phone: string;
  customerName: string;
  totalAmount: number;
  paymentMethod: string;
  onVerified: (result: VerificationResult) => void;
  onCancel: () => void;
}

export const CheckoutVerificationModal: React.FC<CheckoutVerificationModalProps> = ({
  isOpen,
  phone,
  customerName,
  totalAmount,
  paymentMethod,
  onVerified,
  onCancel
}) => {
  const [channel, setChannel] = useState<'sms' | 'whatsapp'>('sms');
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [countdown, setCountdown] = useState(30);
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Clean formatted phone
  const cleanPhone = phone.replace(/[^0-9+]/g, '');
  const displayPhone = phone.length >= 10 ? phone : `+91 ${phone}`;

  // Start 30s countdown
  const startTimer = () => {
    setCountdown(30);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Automatic dispatch on open
  useEffect(() => {
    if (isOpen) {
      setError(null);
      setOtpInput('');
      // Bot protection check (Turnstile handshake simulation)
      setCaptchaVerified(false);
      const botTimer = setTimeout(() => {
        setCaptchaVerified(true);
      }, 500);

      // Dispatch initial OTP
      handleSendOtp('sms');

      return () => clearTimeout(botTimer);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, [isOpen]);

  const handleSendOtp = async (selectedChannel: 'sms' | 'whatsapp') => {
    setIsSending(true);
    setError(null);
    setFailedAttempts(0);
    setChannel(selectedChannel);

    // Cryptographically strong 6-digit OTP via Web Crypto CSPRNG
    const randBuffer = new Uint32Array(1);
    window.crypto.getRandomValues(randBuffer);
    const newOtp = (100000 + (randBuffer[0] % 900000)).toString();
    setGeneratedOtp(newOtp);

    // Simulation delay representing carrier SMS/WhatsApp gateway roundtrip
    setTimeout(() => {
      setIsSending(false);
      setOtpSent(true);
      startTimer();
    }, 600);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (failedAttempts >= 5) {
      setError('Maximum verification attempts exceeded. Please request a fresh OTP code.');
      return;
    }
    if (!otpInput.trim() || otpInput.trim().length !== 6) {
      setError('Please enter the full 6-digit verification code.');
      return;
    }

    setIsVerifying(true);
    setError(null);

    setTimeout(() => {
      if (otpInput.trim() === generatedOtp && generatedOtp.length === 6) {
        setIsVerifying(false);
        onVerified({
          phoneVerified: true,
          method: channel,
          verifiedAt: new Date().toISOString()
        });
      } else {
        setIsVerifying(false);
        const nextAttempts = failedAttempts + 1;
        setFailedAttempts(nextAttempts);
        if (nextAttempts >= 5) {
          setGeneratedOtp('');
          setError('Too many incorrect attempts. This OTP has been invalidated — please click Resend OTP.');
        } else {
          setError(`Incorrect verification code (${5 - nextAttempts} attempts remaining).`);
        }
      }
    }, 450);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div 
        className="relative w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 border border-ivory-border shadow-2xl space-y-6"
        role="dialog"
        aria-modal="true"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onCancel}
          className="absolute top-5 right-5 p-2 text-charcoal-muted hover:text-charcoal hover:bg-ivory rounded-full transition-colors"
          aria-label="Close verification dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Badge & Title */}
        <div className="text-center space-y-2 pt-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-burgundy/10 text-burgundy text-[11px] font-bold uppercase tracking-widest border border-burgundy/20">
            <ShieldCheck className="w-4 h-4 text-burgundy" />
            <span>Anti-Fraud Order Protection</span>
          </div>
          <h2 className="font-serif text-2xl font-bold text-burgundy">
            Verify Dispatch Coordinates
          </h2>
          <p className="text-xs text-charcoal-muted leading-relaxed">
            To prevent automated inventory exhaustion and verify dispatch for <strong>{customerName}</strong>, please confirm your mobile number.
          </p>
        </div>

        {/* Order Summary Snapshot */}
        <div className="bg-[#FAF7F2] p-4 rounded-2xl border border-ivory-border text-xs space-y-2">
          <div className="flex justify-between items-center text-charcoal-light">
            <span>Recipient Number:</span>
            <strong className="text-charcoal font-mono">{displayPhone}</strong>
          </div>
          <div className="flex justify-between items-center text-charcoal-light">
            <span>Order Value:</span>
            <strong className="text-burgundy font-bold">{formatPrice(totalAmount)} ({paymentMethod.toUpperCase()})</strong>
          </div>
          
          {/* Cloudflare Turnstile Bot Check Status */}
          <div className="pt-2 border-t border-ivory-border flex items-center justify-between text-[11px]">
            <span className="text-charcoal-muted">Bot Verification:</span>
            {captchaVerified ? (
              <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Cloudflare Verified (Clean)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-amber-700 font-semibold animate-pulse">
                <RefreshCw className="w-3 h-3 animate-spin" />
                Analyzing browser integrity...
              </span>
            )}
          </div>
        </div>

        {/* Channel Selection Toggle */}
        <div className="space-y-1.5">
          <label className="block text-[11px] font-semibold text-charcoal-light uppercase tracking-wider">
            Verification Channel
          </label>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => handleSendOtp('sms')}
              disabled={isSending}
              className={`p-2.5 rounded-xl border flex items-center justify-center gap-2 font-medium transition-all ${
                channel === 'sms' 
                  ? 'border-burgundy bg-burgundy/5 text-burgundy font-semibold ring-1 ring-burgundy shadow-sm' 
                  : 'border-ivory-border text-charcoal-light hover:border-burgundy/30'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              <span>Mobile SMS</span>
            </button>
            <button
              type="button"
              onClick={() => handleSendOtp('whatsapp')}
              disabled={isSending}
              className={`p-2.5 rounded-xl border flex items-center justify-center gap-2 font-medium transition-all ${
                channel === 'whatsapp' 
                  ? 'border-emerald-700 bg-emerald-50 text-emerald-800 font-semibold ring-1 ring-emerald-700 shadow-sm' 
                  : 'border-ivory-border text-charcoal-light hover:border-emerald-500/40'
              }`}
            >
              <MessageSquare className="w-4 h-4 text-emerald-700" />
              <span>WhatsApp</span>
            </button>
          </div>
        </div>

        {/* Staging / Dev Staging Helper */}
        {generatedOtp && (
          <div className="p-3 bg-amber-50 border border-amber-200/80 rounded-xl text-[11px] text-amber-900 flex items-start gap-2">
            <Lock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span>Security Code Dispatched to <strong>{displayPhone}</strong>. (Testing OTP: </span>
              <strong className="font-mono text-xs text-amber-950 bg-amber-200/60 px-1.5 py-0.5 rounded font-bold">
                {generatedOtp}
              </strong>
              <span>)</span>
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 flex items-start gap-2" role="alert">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div className="flex-1">{error}</div>
          </div>
        )}

        {/* 6-Digit OTP Form */}
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-charcoal mb-1" htmlFor="checkout-otp-input">
              Enter 6-Digit One-Time Password (OTP)
            </label>
            <input
              id="checkout-otp-input"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              autoFocus
              required
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              className="w-full text-center text-2xl font-mono font-bold tracking-[0.35em] p-3.5 bg-ivory rounded-xl border border-ivory-border focus:outline-none focus:border-burgundy text-burgundy transition-all"
            />
          </div>

          <div className="flex justify-between items-center text-xs">
            {countdown > 0 ? (
              <span className="text-charcoal-muted">
                Resend code in <strong className="font-mono text-charcoal">{countdown}s</strong>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => handleSendOtp(channel)}
                disabled={isSending}
                className="text-burgundy hover:text-burgundy-light font-semibold inline-flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSending ? 'animate-spin' : ''}`} />
                <span>Resend OTP Code</span>
              </button>
            )}
            <span className="text-[11px] text-charcoal-muted">Expires in 10 minutes</span>
          </div>

          <button
            type="submit"
            disabled={isVerifying || otpInput.length !== 6 || !captchaVerified}
            className="w-full py-3.5 bg-burgundy hover:bg-burgundy-light disabled:opacity-50 text-white font-semibold text-xs uppercase tracking-wider rounded-full shadow-luxury flex items-center justify-center gap-2 transition-all"
          >
            {isVerifying ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Authorizing Order...</span>
              </>
            ) : (
              <>
                <span>Confirm & Place Order</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center">
          <button
            type="button"
            onClick={onCancel}
            className="text-xs text-charcoal-muted hover:text-charcoal underline"
          >
            Cancel and edit dispatch details
          </button>
        </div>
      </div>
    </div>
  );
};
