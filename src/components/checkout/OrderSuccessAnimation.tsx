import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Order } from '../../types/database';
import { formatPrice } from '../../lib/utils';
import { 
  Check, 
  Copy, 
  Printer, 
  Package, 
  Sparkles, 
  Truck, 
  ArrowRight, 
  Clock, 
  ShieldCheck, 
  Glasses,
  CheckCircle2,
  Calendar
} from 'lucide-react';

interface OrderSuccessAnimationProps {
  order: Order;
}

export const OrderSuccessAnimation: React.FC<OrderSuccessAnimationProps> = ({ order }) => {
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Confetti Particle System
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Palette: Gold, Champagne, Burgundy, Emerald, White
    const colors = ['#C5A880', '#D4AF37', '#800020', '#A33843', '#10B981', '#059669', '#F9F6F0', '#E5D3B3'];

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: string;
      rotation: number;
      vRot: number;
      shape: 'rect' | 'circle';
      opacity: number;
    }

    const particles: Particle[] = [];
    const particleCount = Math.min(window.innerWidth < 640 ? 60 : 120, 140);
    const originX = canvas.width / 2;
    const originY = Math.min(320, canvas.height * 0.35);

    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const velocity = 4 + Math.random() * 9;
      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity - 3, // Initial upward burst
        size: 5 + Math.random() * 7,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 12,
        shape: Math.random() > 0.4 ? 'rect' : 'circle',
        opacity: 1
      });
    }

    let frame = 0;
    const render = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let activeParticles = 0;
      particles.forEach((p) => {
        if (p.opacity <= 0.01) return;
        activeParticles++;

        // Physics
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.18; // Gravity
        p.vx *= 0.985; // Air drag
        p.rotation += p.vRot;

        if (frame > 70) {
          p.opacity -= 0.012; // Gradual fadeout after initial burst
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);

        ctx.fillStyle = p.color;
        if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      if (activeParticles > 0) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    render();

    const handleResize = () => {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const handleCopyOrderNumber = () => {
    navigator.clipboard.writeText(order.order_number);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  // Delivery estimation (3 to 5 days from today)
  const deliveryStart = new Date();
  deliveryStart.setDate(deliveryStart.getDate() + 3);
  const deliveryEnd = new Date();
  deliveryEnd.setDate(deliveryEnd.getDate() + 5);

  const formatDate = (d: Date) =>
    d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

  return (
    <div className="relative min-h-screen bg-[#FDFBF7] py-12 sm:py-16 overflow-hidden">
      {/* Background Floating Confetti Canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-50 w-full h-full"
      />

      <div className="relative max-w-3xl mx-auto px-4 sm:px-6">
        
        {/* Celebration Header Animation */}
        <div className="text-center space-y-4 mb-8">
          
          {/* Animated Grand Seal with Pulsing Aura */}
          <div className="relative inline-flex items-center justify-center">
            {/* Outer Pulse Rings */}
            <div className="absolute w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-emerald-400/20 animate-ping opacity-75" />
            <div className="absolute w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-champagne-light/30 animate-pulse" />

            {/* Core Animated Shield / Circle */}
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-tr from-emerald-600 to-emerald-400 text-white shadow-2xl flex items-center justify-center transform transition-transform duration-700 hover:scale-105">
              <svg 
                className="w-10 h-10 sm:w-12 sm:h-12" 
                viewBox="0 0 52 52" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle 
                  cx="26" 
                  cy="26" 
                  r="24" 
                  stroke="rgba(255,255,255,0.3)" 
                  strokeWidth="3" 
                />
                <path 
                  d="M14 27L22 35L38 18" 
                  stroke="currentColor" 
                  strokeWidth="4.5" 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  className="animate-[dash_0.8s_ease-in-out_forwards]"
                  style={{
                    strokeDasharray: 50,
                    strokeDashoffset: 0
                  }}
                />
              </svg>

              {/* Floating Sparkle Badge */}
              <div className="absolute -top-1 -right-1 w-7 h-7 bg-amber-400 rounded-full flex items-center justify-center text-amber-950 shadow-md animate-bounce">
                <Sparkles className="w-4 h-4 fill-current" />
              </div>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/60 text-emerald-800 text-xs font-semibold tracking-wide uppercase shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Order Confirmed & Secured
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-burgundy tracking-tight">
            Thank You For Your Patronage
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-muted max-w-md mx-auto">
            Your luxury eyewear order has been registered at our Bilimora atelier. Our master opticians have begun order processing.
          </p>
        </div>

        {/* Main Luxury Receipt & Progress Card */}
        <div className="bg-white rounded-3xl border border-ivory-border shadow-xl p-6 sm:p-8 space-y-6">
          
          {/* Top Order Number & Quick Actions */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-ivory-border">
            <div>
              <span className="text-[11px] font-semibold tracking-wider text-charcoal-muted uppercase">
                Official Order Reference
              </span>
              <div className="flex items-center gap-3 mt-1">
                <span className="font-mono text-xl sm:text-2xl font-bold text-burgundy">
                  {order.order_number}
                </span>
                <button
                  onClick={handleCopyOrderNumber}
                  title="Copy reference code"
                  className="p-1.5 rounded-lg border border-ivory-border hover:bg-ivory text-charcoal-muted hover:text-burgundy transition-all flex items-center gap-1 text-xs"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-[11px] font-bold text-emerald-700">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span className="text-[11px] hidden sm:inline">Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={handlePrint}
                className="flex-1 sm:flex-initial px-3.5 py-2 border border-ivory-border hover:border-burgundy/40 text-charcoal text-xs font-semibold rounded-xl hover:bg-ivory flex items-center justify-center gap-1.5 transition-all shadow-sm"
              >
                <Printer className="w-3.5 h-3.5 text-charcoal-muted" />
                <span>Save Receipt</span>
              </button>
              <div className="px-3.5 py-2 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>100% Authentic</span>
              </div>
            </div>
          </div>

          {/* Atelier Dispatch Progression Tracker */}
          <div className="bg-[#FAF7F2] rounded-2xl p-5 border border-champagne-light/50 space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-serif font-bold text-burgundy text-sm flex items-center gap-1.5">
                <Package className="w-4 h-4 text-champagne-dark" />
                Atelier Fulfillment Tracker
              </span>
              <span className="text-charcoal-muted flex items-center gap-1 text-[11px]">
                <Calendar className="w-3.5 h-3.5 text-champagne-dark" />
                Est. Delivery: <strong className="text-charcoal font-semibold">{formatDate(deliveryStart)} - {formatDate(deliveryEnd)}</strong>
              </span>
            </div>

            {/* Stepper Dots & Line */}
            <div className="grid grid-cols-4 gap-2 text-center pt-2">
              {[
                { label: 'Order Received', icon: <CheckCircle2 className="w-4 h-4" />, status: 'done' },
                { label: 'Optical Fitting', icon: <Glasses className="w-4 h-4" />, status: 'active' },
                { label: 'Quality Audit', icon: <ShieldCheck className="w-4 h-4" />, status: 'pending' },
                { label: 'Express Delivery', icon: <Truck className="w-4 h-4" />, status: 'pending' }
              ].map((step, idx) => (
                <div key={idx} className="flex flex-col items-center space-y-1.5">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                      step.status === 'done'
                        ? 'bg-emerald-600 text-white shadow-md'
                        : step.status === 'active'
                        ? 'bg-burgundy text-white ring-4 ring-burgundy/20 shadow-md animate-pulse'
                        : 'bg-white text-charcoal-muted border border-ivory-border'
                    }`}
                  >
                    {step.icon}
                  </div>
                  <span
                    className={`text-[10px] sm:text-[11px] leading-tight font-medium ${
                      step.status === 'active'
                        ? 'font-bold text-burgundy'
                        : step.status === 'done'
                        ? 'text-emerald-700'
                        : 'text-charcoal-muted'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Order Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-charcoal">
            <div className="p-4 bg-ivory/60 rounded-2xl border border-ivory-border space-y-1">
              <span className="text-charcoal-muted text-[11px] uppercase tracking-wider font-semibold">Recipient Contact</span>
              <p className="font-bold text-sm text-charcoal">{order.customer_name}</p>
              <p className="text-charcoal-muted">{order.customer_phone}</p>
              {order.customer_email && !order.customer_email.endsWith('@rangpariavision.in') && (
                <p className="text-charcoal-muted truncate">{order.customer_email}</p>
              )}
            </div>

            <div className="p-4 bg-ivory/60 rounded-2xl border border-ivory-border space-y-1">
              <span className="text-charcoal-muted text-[11px] uppercase tracking-wider font-semibold">Billing & Payment</span>
              <div className="flex justify-between items-baseline pt-0.5">
                <span className="text-charcoal-muted">Payment Preference:</span>
                <span className="font-bold uppercase text-burgundy">{order.payment_method.replace('_', ' ')}</span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-charcoal-muted">Payment Status:</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-100 text-amber-900">
                  {order.payment_status}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-1 border-t border-ivory-border">
                <span className="font-semibold text-charcoal">Total Amount:</span>
                <span className="font-bold text-base text-burgundy">{formatPrice(order.total_amount)}</span>
              </div>
            </div>

            <div className="sm:col-span-2 p-4 bg-ivory/60 rounded-2xl border border-ivory-border">
              <span className="text-charcoal-muted text-[11px] uppercase tracking-wider font-semibold">Delivery Coordinates</span>
              <p className="font-medium text-charcoal mt-1">
                {order.shipping_address}, {order.shipping_city}, {order.shipping_state} - {order.shipping_postal_code}
              </p>
              {order.order_notes && (
                <p className="text-[11px] text-charcoal-muted italic mt-2 pt-2 border-t border-ivory-border">
                  "Special Instructions: {order.order_notes}"
                </p>
              )}
            </div>
          </div>

          {/* Complimentary Atelier Service Note */}
          <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100 text-xs text-emerald-900 flex items-start gap-3">
            <Sparkles className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold text-emerald-950">Complimentary Atelier Optical Care Included</p>
              <p className="text-[11px] text-emerald-800/80 mt-0.5">
                Every frame receives precision nose-pad calibration, ultrasound lens cleansing, microfiber cleansing fabric, and luxury hardshell case before dispatch.
              </p>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <Link
              to="/orders"
              className="px-6 py-3.5 bg-burgundy hover:bg-burgundy-light text-white text-xs font-semibold rounded-full shadow-luxury flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5"
            >
              <Package className="w-4 h-4" />
              <span>Track in My Orders</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <Link
              to="/"
              className="px-6 py-3.5 border border-burgundy/40 text-burgundy hover:bg-burgundy hover:text-white text-xs font-semibold rounded-full transition-all flex items-center justify-center"
            >
              Continue Exploring Collection
            </Link>
          </div>

        </div>

      </div>
    </div>
  );
};
