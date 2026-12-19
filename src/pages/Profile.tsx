import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, UserProfile } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Order, Appointment } from '../types/database';
import { formatPrice } from '../lib/utils';
import { ProductCard } from '../components/product/ProductCard';
import {
  User,
  Mail,
  Phone,
  MapPin,
  ShoppingBag,
  Calendar,
  LogOut,
  ShieldCheck,
  Eye,
  Glasses,
  CheckCircle2,
  Lock,
  Edit3,
  Save,
  X,
  ChevronRight,
  Sparkles,
  Clock,
  Heart,
  Copy,
  Check,
  ArrowRight,
  Key,
  AlertCircle,
  FileText
} from 'lucide-react';

interface PrescriptionData {
  rightEye: {
    sph: string;
    cyl: string;
    axis: string;
    add: string;
  };
  leftEye: {
    sph: string;
    cyl: string;
    axis: string;
    add: string;
  };
  pd: string; // Pupillary Distance in mm
  lensPreference: string;
  prescribedBy: string;
  examDate: string;
  notes: string;
}

const DEFAULT_PRESCRIPTION: PrescriptionData = {
  rightEye: { sph: '-1.25', cyl: '-0.50', axis: '90°', add: '+1.50' },
  leftEye: { sph: '-1.50', cyl: '-0.25', axis: '85°', add: '+1.50' },
  pd: '63 mm',
  lensPreference: 'Digital Blue-Blocker Anti-Reflective High Index 1.67',
  prescribedBy: 'Dr. Rangparia (Optometrist), Bilimora Clinic',
  examDate: '2026-09-15',
  notes: 'Recommend high-index lenses with hydrophobic AR coating for prolonged monitor usage.'
};

type ActiveTab = 'dossier' | 'prescription' | 'orders' | 'wishlist' | 'appointments' | 'security';

export const Profile: React.FC = () => {
  const { user, isAdmin, signOut, updateProfile, updatePassword } = useAuth();
  const { items: wishlistItems } = useWishlist();
  const navigate = useNavigate();

  // Demo user mode for guests who want to preview the redesigned profile
  const [demoGuest, setDemoGuest] = useState<UserProfile | null>(null);
  const activeUser = user || demoGuest;

  const [activeTab, setActiveTab] = useState<ActiveTab>('dossier');

  // Edit Personal Coordinates State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');

  // Password change state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Optical Prescription State
  const [prescription, setPrescription] = useState<PrescriptionData>(() => {
    try {
      const saved = localStorage.getItem(`rangparia_rx_${activeUser?.email || 'default'}`);
      return saved ? JSON.parse(saved) : DEFAULT_PRESCRIPTION;
    } catch {
      return DEFAULT_PRESCRIPTION;
    }
  });
  const [isEditingRx, setIsEditingRx] = useState(false);
  const [copiedRx, setCopiedRx] = useState(false);

  // Orders State
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Appointments State
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(false);

  // Notifications Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Sync edit form with user data
  useEffect(() => {
    if (activeUser) {
      setFirstName(activeUser.first_name || '');
      setLastName(activeUser.last_name || '');
      setPhone(activeUser.phone || '');
      setAddress(activeUser.address || '');
      setCity(activeUser.city || '');
      setState(activeUser.state || '');
      setPostalCode(activeUser.postal_code || '');
    }
  }, [activeUser]);

  // Load strictly authenticated user's own orders & appointments (never fallback to another customer's data)
  useEffect(() => {
    const currentUser = activeUser;
    if (!currentUser) {
      setOrders([]);
      setAppointments([]);
      return;
    }

    async function loadData() {
      setOrdersLoading(true);
      setAppointmentsLoading(true);

      if (isSupabaseConfigured && currentUser?.email) {
        try {
          const cleanEmail = currentUser.email.toLowerCase().trim();
          const { data: ordData } = await supabase
            .from('orders')
            .select('*, order_items (*)')
            .eq('customer_email', cleanEmail)
            .order('id', { ascending: false });
          setOrders(ordData || []);

          const { data: apptData } = await supabase
            .from('appointments')
            .select('*')
            .eq('email', cleanEmail)
            .order('id', { ascending: false });
          setAppointments(apptData || []);
        } catch (e) {
          console.warn('Profile data fetch error:', e);
          setOrders([]);
          setAppointments([]);
        }
      } else {
        setOrders([]);
        setAppointments([]);
      }

      setOrdersLoading(false);
      setAppointmentsLoading(false);
    }

    loadData();
  }, [activeUser]);

  // Save profile updates
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (demoGuest) {
      setDemoGuest({
        ...demoGuest,
        first_name: firstName,
        last_name: lastName,
        phone,
        address,
        city,
        state,
        postal_code: postalCode
      });
      setIsEditingProfile(false);
      showToast('Client dossier & coordinates updated successfully (Preview Mode).');
      return;
    }

    const res = await updateProfile({
      firstName,
      lastName,
      phone,
      address,
      city,
      state,
      postalCode
    });

    if (res.error) {
      showToast(`Error: ${res.error}`);
    } else {
      setIsEditingProfile(false);
      showToast('Client dossier & delivery coordinates saved securely.');
    }
  };

  // Save prescription updates
  const handleSavePrescription = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem(`rangparia_rx_${activeUser?.email || 'default'}`, JSON.stringify(prescription));
      setIsEditingRx(false);
      showToast('Optical prescription updated and synced to your dossier.');
    } catch {
      showToast('Failed to save prescription locally.');
    }
  };

  // Copy prescription to clipboard
  const handleCopyPrescription = () => {
    const rxText = `
RANGPARIA VISION - OPTICAL PRESCRIPTION RECORD
Client: ${activeUser?.first_name || ''} ${activeUser?.last_name || ''} (${activeUser?.email})
Exam Date: ${prescription.examDate} | Doctor: ${prescription.prescribedBy}
--------------------------------------------------
O.D. (Right Eye): SPH: ${prescription.rightEye.sph} | CYL: ${prescription.rightEye.cyl} | AXIS: ${prescription.rightEye.axis} | ADD: ${prescription.rightEye.add}
O.S. (Left Eye):  SPH: ${prescription.leftEye.sph} | CYL: ${prescription.leftEye.cyl} | AXIS: ${prescription.leftEye.axis} | ADD: ${prescription.leftEye.add}
Pupillary Distance (PD): ${prescription.pd}
Lens Coating / Type: ${prescription.lensPreference}
Notes: ${prescription.notes}
--------------------------------------------------
Rangparia Opticals Atelier • Asthamangle Apt, Bilimora, Gujarat
    `.trim();

    navigator.clipboard.writeText(rxText);
    setCopiedRx(true);
    showToast('Prescription text copied to clipboard!');
    setTimeout(() => setCopiedRx(false), 3000);
  };

  // Update Password
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(false);

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters in length.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match. Please verify your entries.');
      return;
    }

    setPasswordLoading(true);
    const res = await updatePassword(newPassword);
    setPasswordLoading(false);

    if (res.error) {
      setPasswordError(res.error);
    } else {
      setPasswordSuccess(true);
      setNewPassword('');
      setConfirmPassword('');
      showToast('Security credentials updated successfully.');
    }
  };

  // Greeting based on time
  const timeGreeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  // Client Initials for monogram
  const userInitials = useMemo(() => {
    if (!activeUser) return 'RV';
    const first = activeUser.first_name ? activeUser.first_name[0].toUpperCase() : '';
    const last = activeUser.last_name ? activeUser.last_name[0].toUpperCase() : '';
    return first || last ? `${first}${last}` : 'RV';
  }, [activeUser]);

  // Unauthenticated Welcome View
  if (!activeUser) {
    return (
      <div className="bg-ivory min-h-screen py-16 px-4">
        <div className="max-w-3xl mx-auto space-y-8">
          
          {/* Hero Welcome Card */}
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-ivory-border shadow-luxury text-center space-y-6 relative overflow-hidden" data-scroll-reveal="zoom">
            {/* Subtle luxury glow decor */}
            <div className="absolute -top-24 -right-24 w-60 h-60 bg-champagne-light/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-60 h-60 bg-burgundy/5 rounded-full blur-3xl pointer-events-none" />

            <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-burgundy text-champagne-light shadow-luxury-lg mx-auto transform -rotate-3 hover:rotate-0 transition-transform">
              <Glasses className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-champagne-dark">
                Rangparia Vision Atelier • Est. 1968
              </span>
              <h1 className="font-serif text-3xl sm:text-5xl font-bold text-burgundy">
                Client Privé Portfolio
              </h1>
              <p className="text-xs sm:text-sm text-charcoal-light max-w-lg mx-auto leading-relaxed">
                Sign in to manage your precision optical prescriptions, track custom bespoke eyewear orders, and schedule priority consultations at our Bilimora boutique.
              </p>
            </div>

            {/* Feature Highlights Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-left">
              <div className="p-4 rounded-2xl bg-ivory/60 border border-ivory-border space-y-1">
                <div className="w-8 h-8 rounded-xl bg-burgundy/10 text-burgundy flex items-center justify-center mb-2">
                  <Eye className="w-4 h-4" />
                </div>
                <h4 className="font-serif text-sm font-bold text-burgundy">Vision Rx Vault</h4>
                <p className="text-[11px] text-charcoal-muted">Encrypted optical sphere, cylinder & PD records.</p>
              </div>

              <div className="p-4 rounded-2xl bg-ivory/60 border border-ivory-border space-y-1">
                <div className="w-8 h-8 rounded-xl bg-burgundy/10 text-burgundy flex items-center justify-center mb-2">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <h4 className="font-serif text-sm font-bold text-burgundy">Order Dispatch</h4>
                <p className="text-[11px] text-charcoal-muted">Live manufacturing and courier tracking.</p>
              </div>

              <div className="p-4 rounded-2xl bg-ivory/60 border border-ivory-border space-y-1">
                <div className="w-8 h-8 rounded-xl bg-burgundy/10 text-burgundy flex items-center justify-center mb-2">
                  <Calendar className="w-4 h-4" />
                </div>
                <h4 className="font-serif text-sm font-bold text-burgundy">Priority Visits</h4>
                <p className="text-[11px] text-charcoal-muted">Direct appointment booking with certified optometrists.</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/login?redirect=/profile"
                className="w-full sm:w-auto px-8 py-3.5 bg-burgundy hover:bg-burgundy-light text-white text-xs font-bold uppercase tracking-wider rounded-full shadow-luxury flex items-center justify-center gap-2 transition-all"
              >
                <span>Sign In To Atelier</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/signup"
                className="w-full sm:w-auto px-8 py-3.5 bg-white hover:bg-ivory text-burgundy text-xs font-bold uppercase tracking-wider rounded-full border border-burgundy/30 transition-all flex items-center justify-center"
              >
                Create Account
              </Link>
            </div>

          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-ivory min-h-screen py-8 sm:py-12">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-burgundy text-white px-5 py-3.5 rounded-2xl shadow-luxury-lg text-xs font-medium flex items-center gap-2.5 animate-bounce">
          <Sparkles className="w-4 h-4 text-champagne-light shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Top Atelier Reference */}
        <div className="flex justify-end items-center text-xs text-charcoal-muted">
          <span className="text-[11px] uppercase tracking-widest text-champagne-dark font-bold">
            Atelier Privé No. {activeUser.id ? activeUser.id.slice(0, 8).toUpperCase() : 'RV-001'}
          </span>
        </div>

        {/* Hero Atelier Dossier Header Card */}
        <div className="relative rounded-3xl bg-gradient-to-br from-burgundy-deep via-burgundy to-burgundy-dark text-white p-6 sm:p-10 shadow-luxury-lg overflow-hidden border border-burgundy-light/20" data-scroll-reveal="up">
          {/* Background Decorative Rings */}
          <div className="absolute -right-16 -top-16 w-72 h-72 rounded-full border border-champagne/15 pointer-events-none" />
          <div className="absolute right-20 -bottom-20 w-80 h-80 rounded-full border border-champagne/10 pointer-events-none" />
          <div className="absolute left-1/2 top-0 w-96 h-96 bg-champagne-light/5 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            
            {/* Avatar & Client Identification */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <div className="relative">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-tr from-burgundy-dark to-champagne-dark/50 border-2 border-champagne/60 flex items-center justify-center text-2xl sm:text-3xl font-serif font-bold text-champagne-light shadow-gold-glow">
                  {userInitials}
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 border-2 border-burgundy-deep flex items-center justify-center" title="Active Client Dossier">
                  <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] uppercase font-bold tracking-[0.2em] px-2.5 py-0.5 rounded-full bg-champagne-dark/30 text-champagne-light border border-champagne/30">
                    {isAdmin ? 'Operations Administrator' : 'Heritage Patron • Bilimora'}
                  </span>
                  {demoGuest && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-200 border border-amber-400/30">
                      Preview Session
                    </span>
                  )}
                </div>

                <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
                  {timeGreeting}, {activeUser.first_name || 'Valued Client'}
                </h1>

                <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-ivory-warm/80">
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-champagne" /> {activeUser.email}
                  </span>
                  {activeUser.phone && (
                    <span className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-champagne" /> {activeUser.phone}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Actions in Header */}
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto pt-2 md:pt-0 border-t md:border-t-0 border-white/10">
              {isAdmin && (
                <Link
                  to="/admin"
                  className="px-4 py-2.5 bg-champagne text-burgundy-deep text-xs font-bold rounded-full shadow-md hover:bg-champagne-light transition-all flex items-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4 text-burgundy" /> Staff Terminal
                </Link>
              )}

              <Link
                to="/appointment"
                className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-full border border-white/20 transition-all flex items-center gap-1.5"
              >
                <Calendar className="w-3.5 h-3.5 text-champagne" /> Book Fitting
              </Link>

              <button
                onClick={() => {
                  if (demoGuest) {
                    setDemoGuest(null);
                    showToast('Exited preview session.');
                  } else {
                    signOut();
                    navigate('/');
                  }
                }}
                className="px-4 py-2.5 bg-red-950/40 hover:bg-red-900/60 text-red-200 text-xs font-semibold rounded-full border border-red-500/30 transition-all flex items-center gap-1.5 ml-auto sm:ml-0"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>

          </div>

          {/* Quick Metrics Counter Ribbon */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-8 pt-6 border-t border-white/15">
            <button
              onClick={() => setActiveTab('orders')}
              className="p-3 sm:p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-left transition-colors cursor-pointer group"
            >
              <div className="flex items-center justify-between text-champagne text-[11px] font-medium mb-1">
                <span>Atelier Orders</span>
                <ShoppingBag className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-xl sm:text-2xl font-serif font-bold text-white">
                {orders.length}
              </div>
              <p className="text-[10px] text-ivory-warm/60">Dispatched & Delivered</p>
            </button>

            <button
              onClick={() => setActiveTab('wishlist')}
              className="p-3 sm:p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-left transition-colors cursor-pointer group"
            >
              <div className="flex items-center justify-between text-champagne text-[11px] font-medium mb-1">
                <span>Curated Frames</span>
                <Heart className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-xl sm:text-2xl font-serif font-bold text-white">
                {wishlistItems.length}
              </div>
              <p className="text-[10px] text-ivory-warm/60">In Saved Shortlist</p>
            </button>

            <button
              onClick={() => setActiveTab('prescription')}
              className="p-3 sm:p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-left transition-colors cursor-pointer group"
            >
              <div className="flex items-center justify-between text-champagne text-[11px] font-medium mb-1">
                <span>Active Rx</span>
                <Eye className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-xl sm:text-2xl font-serif font-bold text-white">
                OD/OS
              </div>
              <p className="text-[10px] text-ivory-warm/60">Verified Optical Record</p>
            </button>

            <button
              onClick={() => setActiveTab('appointments')}
              className="p-3 sm:p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-left transition-colors cursor-pointer group"
            >
              <div className="flex items-center justify-between text-champagne text-[11px] font-medium mb-1">
                <span>Consultations</span>
                <Calendar className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-xl sm:text-2xl font-serif font-bold text-white">
                {appointments.length}
              </div>
              <p className="text-[10px] text-ivory-warm/60">Clinic Visits Scheduled</p>
            </button>
          </div>

        </div>

        {/* Navigation Tabs Pill Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-ivory-border scrollbar-none" data-scroll-reveal="fade">
          <button
            onClick={() => setActiveTab('dossier')}
            className={`px-5 py-2.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'dossier'
                ? 'bg-burgundy text-white shadow-luxury'
                : 'bg-white text-charcoal hover:bg-ivory-warm/50 border border-ivory-border'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Personal Dossier & Coordinates</span>
          </button>

          <button
            onClick={() => setActiveTab('prescription')}
            className={`px-5 py-2.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'prescription'
                ? 'bg-burgundy text-white shadow-luxury'
                : 'bg-white text-charcoal hover:bg-ivory-warm/50 border border-ivory-border'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Optical Prescription (Rx)</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`px-5 py-2.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-burgundy text-white shadow-luxury'
                : 'bg-white text-charcoal hover:bg-ivory-warm/50 border border-ivory-border'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Eyewear Orders</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${activeTab === 'orders' ? 'bg-white/20 text-white' : 'bg-burgundy/10 text-burgundy'}`}>
              {orders.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('wishlist')}
            className={`px-5 py-2.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'wishlist'
                ? 'bg-burgundy text-white shadow-luxury'
                : 'bg-white text-charcoal hover:bg-ivory-warm/50 border border-ivory-border'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>Saved Shortlist</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${activeTab === 'wishlist' ? 'bg-white/20 text-white' : 'bg-burgundy/10 text-burgundy'}`}>
              {wishlistItems.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('appointments')}
            className={`px-5 py-2.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'appointments'
                ? 'bg-burgundy text-white shadow-luxury'
                : 'bg-white text-charcoal hover:bg-ivory-warm/50 border border-ivory-border'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Appointments</span>
          </button>

          <button
            onClick={() => setActiveTab('security')}
            className={`px-5 py-2.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'security'
                ? 'bg-burgundy text-white shadow-luxury'
                : 'bg-white text-charcoal hover:bg-ivory-warm/50 border border-ivory-border'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Security</span>
          </button>
        </div>

        {/* Tab 1: Personal Dossier & Coordinates */}
        {activeTab === 'dossier' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-border shadow-sm space-y-6" data-scroll-reveal="up">
              
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-ivory-border gap-4">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-champagne-dark font-bold">Client Identification</span>
                  <h3 className="font-serif text-2xl font-bold text-burgundy">Personal Coordinates & Residence</h3>
                  <p className="text-xs text-charcoal-muted">Your verified shipping and communication coordinates.</p>
                </div>

                {!isEditingProfile ? (
                  <button
                    onClick={() => setIsEditingProfile(true)}
                    className="px-4 py-2 bg-burgundy/10 hover:bg-burgundy/20 text-burgundy text-xs font-semibold rounded-full border border-burgundy/20 flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit Coordinates
                  </button>
                ) : (
                  <button
                    onClick={() => setIsEditingProfile(false)}
                    className="px-4 py-2 bg-charcoal/5 hover:bg-charcoal/10 text-charcoal text-xs font-semibold rounded-full flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Cancel Edit
                  </button>
                )}
              </div>

              {!isEditingProfile ? (
                /* Read-Only Grid Display */
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-charcoal">
                  
                  {/* Contact Info Card */}
                  <div className="p-5 rounded-2xl bg-ivory/40 border border-ivory-border space-y-4">
                    <h4 className="font-serif text-base font-bold text-burgundy flex items-center gap-2">
                      <User className="w-4 h-4 text-champagne-dark" /> Primary Contact
                    </h4>
                    
                    <div className="space-y-3">
                      <div>
                        <p className="text-charcoal-muted text-[11px]">Full Legal Name</p>
                        <p className="font-semibold text-charcoal text-sm">
                          {activeUser.first_name} {activeUser.last_name || ''}
                        </p>
                      </div>

                      <div>
                        <p className="text-charcoal-muted text-[11px]">Email Address</p>
                        <p className="font-semibold text-charcoal flex items-center gap-1.5">
                          {activeUser.email}
                          <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-medium">Verified</span>
                        </p>
                      </div>

                      <div>
                        <p className="text-charcoal-muted text-[11px]">Primary Contact Phone</p>
                        <p className="font-semibold text-charcoal">{activeUser.phone || 'Not added yet'}</p>
                      </div>
                    </div>
                  </div>

                  {/* Primary Delivery Coordinates Card */}
                  <div className="p-5 rounded-2xl bg-ivory/40 border border-ivory-border space-y-4">
                    <h4 className="font-serif text-base font-bold text-burgundy flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-champagne-dark" /> Dispatch Destination
                    </h4>

                    <div className="space-y-3">
                      <div>
                        <p className="text-charcoal-muted text-[11px]">Street & Residence Address</p>
                        <p className="font-semibold text-charcoal">
                          {activeUser.address || 'No address saved'}
                        </p>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <p className="text-charcoal-muted text-[11px]">City</p>
                          <p className="font-semibold text-charcoal">{activeUser.city || 'Bilimora'}</p>
                        </div>
                        <div>
                          <p className="text-charcoal-muted text-[11px]">State</p>
                          <p className="font-semibold text-charcoal">{activeUser.state || 'Gujarat'}</p>
                        </div>
                        <div>
                          <p className="text-charcoal-muted text-[11px]">PIN Code</p>
                          <p className="font-semibold text-charcoal">{activeUser.postal_code || '396321'}</p>
                        </div>
                      </div>

                      <div className="pt-2 text-[11px] text-charcoal-muted flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Default billing & shipping address for courier deliveries.
                      </div>
                    </div>
                  </div>

                  {/* Preferred Optical Atelier Location */}
                  <div className="md:col-span-2 p-5 rounded-2xl bg-champagne-light/10 border border-champagne/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-2xl bg-burgundy/10 text-burgundy flex items-center justify-center shrink-0">
                        <Glasses className="w-5 h-5 text-burgundy" />
                      </div>
                      <div>
                        <h5 className="font-serif text-base font-bold text-burgundy">Boutique Consultation Home</h5>
                        <p className="text-xs text-charcoal-muted">
                          Rangparia Opticals Flagship Atelier, 404 Asthamangle Apt, Station Road, Bilimora, Gujarat 396321
                        </p>
                      </div>
                    </div>
                    <Link
                      to="/appointment"
                      className="px-4 py-2 bg-burgundy text-white rounded-full text-xs font-semibold hover:bg-burgundy-light transition-all whitespace-nowrap"
                    >
                      Book In-Store Session
                    </Link>
                  </div>

                </div>
              ) : (
                /* Editable Profile Form */
                <form onSubmit={handleSaveProfile} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block text-charcoal font-semibold mb-1">First Name</label>
                      <input
                        type="text"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="w-full p-3 bg-ivory rounded-xl border border-ivory-border focus:border-burgundy focus:outline-none text-charcoal font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-charcoal font-semibold mb-1">Last Name</label>
                      <input
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="w-full p-3 bg-ivory rounded-xl border border-ivory-border focus:border-burgundy focus:outline-none text-charcoal font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-charcoal font-semibold mb-1">Contact Phone</label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 88667 74388"
                        className="w-full p-3 bg-ivory rounded-xl border border-ivory-border focus:border-burgundy focus:outline-none text-charcoal font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-charcoal font-semibold mb-1">Account Email (Immutable)</label>
                      <input
                        type="email"
                        disabled
                        value={activeUser.email}
                        className="w-full p-3 bg-ivory-warm/40 rounded-xl border border-ivory-border text-charcoal-muted font-medium cursor-not-allowed"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-charcoal font-semibold mb-1">Delivery Address</label>
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Street, Building, Unit Number"
                        className="w-full p-3 bg-ivory rounded-xl border border-ivory-border focus:border-burgundy focus:outline-none text-charcoal font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-charcoal font-semibold mb-1">City</label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full p-3 bg-ivory rounded-xl border border-ivory-border focus:border-burgundy focus:outline-none text-charcoal font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-charcoal font-semibold mb-1">State</label>
                      <input
                        type="text"
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        className="w-full p-3 bg-ivory rounded-xl border border-ivory-border focus:border-burgundy focus:outline-none text-charcoal font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-charcoal font-semibold mb-1">Postal Code (PIN)</label>
                      <input
                        type="text"
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        className="w-full p-3 bg-ivory rounded-xl border border-ivory-border focus:border-burgundy focus:outline-none text-charcoal font-medium"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-burgundy hover:bg-burgundy-light text-white rounded-full text-xs font-semibold shadow-luxury flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      <Save className="w-3.5 h-3.5" /> Save Coordinates
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditingProfile(false)}
                      className="px-5 py-2.5 bg-ivory hover:bg-ivory-warm text-charcoal rounded-full text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

            </div>
          </div>
        )}

        {/* Tab 2: Optical Prescription (Rx) */}
        {activeTab === 'prescription' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-border shadow-sm space-y-6">
              
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-ivory-border gap-4">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-champagne-dark font-bold">
                    Official Refraction Record
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-burgundy">Optical Prescription Dossier</h3>
                  <p className="text-xs text-charcoal-muted">
                    Precision lens coordinates archived for bespoke lens crafting and virtual fittings.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyPrescription}
                    className="px-3.5 py-2 bg-ivory hover:bg-ivory-warm text-burgundy text-xs font-semibold rounded-full border border-ivory-border flex items-center gap-1.5 transition-colors cursor-pointer"
                    title="Copy prescription details"
                  >
                    {copiedRx ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedRx ? 'Copied' : 'Copy Rx'}</span>
                  </button>

                  {!isEditingRx ? (
                    <button
                      onClick={() => setIsEditingRx(true)}
                      className="px-4 py-2 bg-burgundy/10 hover:bg-burgundy/20 text-burgundy text-xs font-semibold rounded-full border border-burgundy/20 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit Prescription
                    </button>
                  ) : (
                    <button
                      onClick={() => setIsEditingRx(false)}
                      className="px-4 py-2 bg-charcoal/5 hover:bg-charcoal/10 text-charcoal text-xs font-semibold rounded-full flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" /> Close Editor
                    </button>
                  )}
                </div>
              </div>

              {!isEditingRx ? (
                /* Luxury Refraction Card */
                <div className="space-y-6">
                  {/* Clinic & Examination Details Banner */}
                  <div className="p-4 rounded-2xl bg-ivory/60 border border-ivory-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs">
                    <div>
                      <span className="text-charcoal-muted text-[11px]">Attending Clinic:</span>
                      <p className="font-semibold text-charcoal">{prescription.prescribedBy}</p>
                    </div>
                    <div>
                      <span className="text-charcoal-muted text-[11px]">Examination Date:</span>
                      <p className="font-semibold text-charcoal">{prescription.examDate}</p>
                    </div>
                    <div>
                      <span className="text-charcoal-muted text-[11px]">Pupillary Distance (PD):</span>
                      <p className="font-bold text-burgundy text-sm">{prescription.pd}</p>
                    </div>
                  </div>

                  {/* Optical Matrix Table */}
                  <div className="overflow-x-auto rounded-2xl border border-ivory-border">
                    <table className="w-full text-xs text-center border-collapse">
                      <thead>
                        <tr className="bg-burgundy text-white font-serif tracking-wider text-xs uppercase">
                          <th className="py-3 px-4 text-left font-bold">Eye Quadrant</th>
                          <th className="py-3 px-4 font-bold">SPH (Sphere)</th>
                          <th className="py-3 px-4 font-bold">CYL (Cylinder)</th>
                          <th className="py-3 px-4 font-bold">AXIS (Deg)</th>
                          <th className="py-3 px-4 font-bold">ADD (Near)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-ivory-border">
                        <tr className="bg-white hover:bg-ivory/20 transition-colors">
                          <td className="py-3.5 px-4 text-left font-bold text-burgundy flex items-center gap-2">
                            <span className="w-6 h-6 rounded-lg bg-burgundy/10 text-burgundy flex items-center justify-center text-[10px]">OD</span>
                            <span>Right Eye (Oculus Dexter)</span>
                          </td>
                          <td className="py-3.5 px-4 font-mono font-bold text-charcoal">{prescription.rightEye.sph}</td>
                          <td className="py-3.5 px-4 font-mono text-charcoal">{prescription.rightEye.cyl}</td>
                          <td className="py-3.5 px-4 font-mono text-charcoal">{prescription.rightEye.axis}</td>
                          <td className="py-3.5 px-4 font-mono text-charcoal">{prescription.rightEye.add}</td>
                        </tr>
                        <tr className="bg-ivory/30 hover:bg-ivory/50 transition-colors">
                          <td className="py-3.5 px-4 text-left font-bold text-burgundy flex items-center gap-2">
                            <span className="w-6 h-6 rounded-lg bg-champagne-dark/20 text-champagne-dark flex items-center justify-center text-[10px]">OS</span>
                            <span>Left Eye (Oculus Sinister)</span>
                          </td>
                          <td className="py-3.5 px-4 font-mono font-bold text-charcoal">{prescription.leftEye.sph}</td>
                          <td className="py-3.5 px-4 font-mono text-charcoal">{prescription.leftEye.cyl}</td>
                          <td className="py-3.5 px-4 font-mono text-charcoal">{prescription.leftEye.axis}</td>
                          <td className="py-3.5 px-4 font-mono text-charcoal">{prescription.leftEye.add}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Recommendation Card */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="p-4 rounded-2xl bg-ivory/50 border border-ivory-border space-y-1">
                      <span className="text-[11px] text-charcoal-muted uppercase tracking-wider font-semibold">Recommended Lens Specification</span>
                      <p className="font-semibold text-charcoal">{prescription.lensPreference}</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-ivory/50 border border-ivory-border space-y-1">
                      <span className="text-[11px] text-charcoal-muted uppercase tracking-wider font-semibold">Clinical Notes</span>
                      <p className="text-charcoal-light">{prescription.notes}</p>
                    </div>
                  </div>

                  {/* Quick Order with this Prescription Button */}
                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-gradient-to-r from-burgundy/5 via-champagne/10 to-burgundy/5 border border-burgundy/10">
                    <div className="flex items-center gap-3">
                      <Sparkles className="w-5 h-5 text-champagne-dark shrink-0" />
                      <p className="text-xs text-charcoal font-medium">
                        Your saved prescription will be automatically attached when you customize lenses at checkout.
                      </p>
                    </div>
                    <Link
                      to="/shop"
                      className="px-5 py-2.5 bg-burgundy text-white rounded-full text-xs font-semibold hover:bg-burgundy-light transition-all whitespace-nowrap shadow-sm"
                    >
                      Find Matching Frames
                    </Link>
                  </div>

                </div>
              ) : (
                /* Editable Prescription Form */
                <form onSubmit={handleSavePrescription} className="space-y-6 text-xs">
                  <div className="p-4 rounded-2xl bg-ivory/50 border border-ivory-border space-y-4">
                    <h4 className="font-serif text-base font-bold text-burgundy">O.D. - Right Eye Parameters</h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-charcoal font-semibold mb-1">SPH (Sphere)</label>
                        <input
                          type="text"
                          value={prescription.rightEye.sph}
                          onChange={(e) => setPrescription({
                            ...prescription,
                            rightEye: { ...prescription.rightEye, sph: e.target.value }
                          })}
                          placeholder="-1.25"
                          className="w-full p-2.5 bg-white rounded-xl border border-ivory-border focus:border-burgundy focus:outline-none font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-charcoal font-semibold mb-1">CYL (Cylinder)</label>
                        <input
                          type="text"
                          value={prescription.rightEye.cyl}
                          onChange={(e) => setPrescription({
                            ...prescription,
                            rightEye: { ...prescription.rightEye, cyl: e.target.value }
                          })}
                          placeholder="-0.50"
                          className="w-full p-2.5 bg-white rounded-xl border border-ivory-border focus:border-burgundy focus:outline-none font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-charcoal font-semibold mb-1">AXIS (Deg)</label>
                        <input
                          type="text"
                          value={prescription.rightEye.axis}
                          onChange={(e) => setPrescription({
                            ...prescription,
                            rightEye: { ...prescription.rightEye, axis: e.target.value }
                          })}
                          placeholder="90°"
                          className="w-full p-2.5 bg-white rounded-xl border border-ivory-border focus:border-burgundy focus:outline-none font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-charcoal font-semibold mb-1">ADD (Near)</label>
                        <input
                          type="text"
                          value={prescription.rightEye.add}
                          onChange={(e) => setPrescription({
                            ...prescription,
                            rightEye: { ...prescription.rightEye, add: e.target.value }
                          })}
                          placeholder="+1.50"
                          className="w-full p-2.5 bg-white rounded-xl border border-ivory-border focus:border-burgundy focus:outline-none font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-ivory/50 border border-ivory-border space-y-4">
                    <h4 className="font-serif text-base font-bold text-burgundy">O.S. - Left Eye Parameters</h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-charcoal font-semibold mb-1">SPH (Sphere)</label>
                        <input
                          type="text"
                          value={prescription.leftEye.sph}
                          onChange={(e) => setPrescription({
                            ...prescription,
                            leftEye: { ...prescription.leftEye, sph: e.target.value }
                          })}
                          placeholder="-1.50"
                          className="w-full p-2.5 bg-white rounded-xl border border-ivory-border focus:border-burgundy focus:outline-none font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-charcoal font-semibold mb-1">CYL (Cylinder)</label>
                        <input
                          type="text"
                          value={prescription.leftEye.cyl}
                          onChange={(e) => setPrescription({
                            ...prescription,
                            leftEye: { ...prescription.leftEye, cyl: e.target.value }
                          })}
                          placeholder="-0.25"
                          className="w-full p-2.5 bg-white rounded-xl border border-ivory-border focus:border-burgundy focus:outline-none font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-charcoal font-semibold mb-1">AXIS (Deg)</label>
                        <input
                          type="text"
                          value={prescription.leftEye.axis}
                          onChange={(e) => setPrescription({
                            ...prescription,
                            leftEye: { ...prescription.leftEye, axis: e.target.value }
                          })}
                          placeholder="85°"
                          className="w-full p-2.5 bg-white rounded-xl border border-ivory-border focus:border-burgundy focus:outline-none font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-charcoal font-semibold mb-1">ADD (Near)</label>
                        <input
                          type="text"
                          value={prescription.leftEye.add}
                          onChange={(e) => setPrescription({
                            ...prescription,
                            leftEye: { ...prescription.leftEye, add: e.target.value }
                          })}
                          placeholder="+1.50"
                          className="w-full p-2.5 bg-white rounded-xl border border-ivory-border focus:border-burgundy focus:outline-none font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-charcoal font-semibold mb-1">Pupillary Distance (PD)</label>
                      <input
                        type="text"
                        value={prescription.pd}
                        onChange={(e) => setPrescription({ ...prescription, pd: e.target.value })}
                        placeholder="63 mm"
                        className="w-full p-2.5 bg-white rounded-xl border border-ivory-border focus:border-burgundy focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-charcoal font-semibold mb-1">Exam Date</label>
                      <input
                        type="date"
                        value={prescription.examDate}
                        onChange={(e) => setPrescription({ ...prescription, examDate: e.target.value })}
                        className="w-full p-2.5 bg-white rounded-xl border border-ivory-border focus:border-burgundy focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-charcoal font-semibold mb-1">Prescribing Clinic / Optometrist</label>
                      <input
                        type="text"
                        value={prescription.prescribedBy}
                        onChange={(e) => setPrescription({ ...prescription, prescribedBy: e.target.value })}
                        placeholder="Rangparia Opticals, Bilimora"
                        className="w-full p-2.5 bg-white rounded-xl border border-ivory-border focus:border-burgundy focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-charcoal font-semibold mb-1">Lens Preference & Recommendations</label>
                    <input
                      type="text"
                      value={prescription.lensPreference}
                      onChange={(e) => setPrescription({ ...prescription, lensPreference: e.target.value })}
                      placeholder="e.g. Progressive Blue Cut AR Coating"
                      className="w-full p-2.5 bg-white rounded-xl border border-ivory-border focus:border-burgundy focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-burgundy hover:bg-burgundy-light text-white rounded-full text-xs font-semibold shadow-luxury flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      <Save className="w-3.5 h-3.5" /> Save Prescription
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditingRx(false)}
                      className="px-5 py-2.5 bg-ivory hover:bg-ivory-warm text-charcoal rounded-full text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

            </div>
          </div>
        )}

        {/* Tab 3: Eyewear Orders */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-champagne-dark font-bold">Client Purchases</span>
                <h3 className="font-serif text-2xl font-bold text-burgundy">Orders & Invoices</h3>
              </div>
              <Link
                to="/orders"
                className="text-xs font-semibold text-burgundy hover:text-burgundy-light underline flex items-center gap-1"
              >
                <span>Full Orders Archive</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {ordersLoading ? (
              <div className="space-y-4 animate-pulse">
                {[1, 2].map((i) => (
                  <div key={i} className="h-32 bg-white rounded-3xl border border-ivory-border" />
                ))}
              </div>
            ) : orders.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-ivory-border space-y-4">
                <ShoppingBag className="w-12 h-12 text-charcoal-muted mx-auto opacity-40" />
                <h4 className="font-serif text-xl font-bold text-charcoal">No Orders Placed Yet</h4>
                <p className="text-xs text-charcoal-muted max-w-sm mx-auto">
                  Explore our luxury frames, titanium aviators, and precision prescription lenses.
                </p>
                <Link
                  to="/shop"
                  className="inline-block px-6 py-2.5 bg-burgundy text-white rounded-full text-xs font-semibold shadow-luxury"
                >
                  Explore Catalog
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="bg-white rounded-3xl p-6 sm:p-7 border border-ivory-border shadow-sm space-y-4 hover:shadow-luxury-sm transition-shadow"
                  >
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-3 border-b border-ivory-border gap-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-burgundy/5 text-burgundy flex items-center justify-center font-bold">
                          <ShoppingBag className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="font-mono text-sm font-bold text-burgundy">{ord.order_number}</span>
                          <p className="text-[11px] text-charcoal-muted">
                            Placed on {ord.created_at ? new Date(ord.created_at).toLocaleDateString() : 'Recent'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 bg-burgundy/10 text-burgundy text-xs font-bold rounded-full uppercase tracking-wider">
                          {ord.order_status}
                        </span>
                        <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-medium rounded-full">
                          {ord.payment_method.toUpperCase()} • {ord.payment_status.toUpperCase()}
                        </span>
                      </div>
                    </div>

                    {/* Items */}
                    <div className="space-y-2.5 text-xs">
                      {ord.order_items?.map((item) => (
                        <div key={item.id} className="flex justify-between items-center py-1">
                          <div className="flex items-center gap-2.5">
                            <Glasses className="w-4 h-4 text-champagne-dark shrink-0" />
                            <div>
                              <p className="font-semibold text-charcoal">{item.product_name}</p>
                              <p className="text-[11px] text-charcoal-muted">SKU: {item.product_sku} • Qty: {item.quantity}</p>
                            </div>
                          </div>
                          <span className="font-bold text-burgundy">{formatPrice(item.total_price)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-3 border-t border-ivory-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs">
                      <div className="text-charcoal-muted">
                        Delivery: <span className="font-medium text-charcoal">{ord.shipping_address}, {ord.shipping_city}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-charcoal-muted text-[11px]">Grand Total: </span>
                        <span className="font-bold text-burgundy text-base ml-1">{formatPrice(ord.total_amount)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Saved Shortlist (Wishlist) */}
        {activeTab === 'wishlist' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-champagne-dark font-bold">Personal Shortlist</span>
                <h3 className="font-serif text-2xl font-bold text-burgundy">Saved Frames & Sunglasses</h3>
                <p className="text-xs text-charcoal-muted">{wishlistItems.length} frames ready for virtual fitting</p>
              </div>
              {wishlistItems.length > 0 && (
                <Link
                  to="/wishlist"
                  className="text-xs font-semibold text-burgundy hover:text-burgundy-light underline"
                >
                  Manage Wishlist
                </Link>
              )}
            </div>

            {wishlistItems.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-ivory-border space-y-4">
                <Heart className="w-12 h-12 text-charcoal-muted mx-auto opacity-30" />
                <h4 className="font-serif text-xl font-bold text-burgundy">Your Shortlist is Empty</h4>
                <p className="text-xs text-charcoal-muted max-w-sm mx-auto">
                  Click the heart icon on any eyewear frame in our catalog to save it to your client portfolio.
                </p>
                <Link
                  to="/shop"
                  className="inline-block px-6 py-2.5 bg-burgundy text-white rounded-full text-xs font-semibold shadow-luxury"
                >
                  Explore Curated Eyewear
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {wishlistItems.map((prod) => (
                  <ProductCard key={prod.id} product={prod} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 5: Scheduled Appointments */}
        {activeTab === 'appointments' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-champagne-dark font-bold">Clinical Care</span>
                <h3 className="font-serif text-2xl font-bold text-burgundy">Scheduled Consultations & Eye Exams</h3>
                <p className="text-xs text-charcoal-muted">In-person boutique visits at our Bilimora eye care studio.</p>
              </div>
              <Link
                to="/appointment"
                className="px-5 py-2.5 bg-burgundy text-white rounded-full text-xs font-semibold shadow-luxury flex items-center gap-2 hover:bg-burgundy-light transition-all"
              >
                <Calendar className="w-3.5 h-3.5" /> Book New Session
              </Link>
            </div>

            {appointmentsLoading ? (
              <div className="h-32 bg-white rounded-3xl border border-ivory-border animate-pulse" />
            ) : appointments.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-ivory-border space-y-4">
                <Calendar className="w-12 h-12 text-charcoal-muted mx-auto opacity-30" />
                <h4 className="font-serif text-xl font-bold text-charcoal">No Active Appointments</h4>
                <p className="text-xs text-charcoal-muted max-w-sm mx-auto">
                  Schedule your annual comprehensive refraction, contact lens fitting, or digital eye strain assessment.
                </p>
                <Link
                  to="/appointment"
                  className="inline-block px-6 py-2.5 bg-burgundy text-white rounded-full text-xs font-semibold"
                >
                  Schedule Eye Exam
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {appointments.map((appt) => (
                  <div
                    key={appt.id}
                    className="bg-white rounded-3xl p-6 border border-ivory-border shadow-sm space-y-4"
                  >
                    <div className="flex justify-between items-start pb-3 border-b border-ivory-border">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-burgundy/10 text-burgundy flex items-center justify-center">
                          <Eye className="w-5 h-5 text-burgundy" />
                        </div>
                        <div>
                          <span className="text-[10px] font-mono text-charcoal-muted">{appt.appointment_number}</span>
                          <h4 className="font-serif text-base font-bold text-burgundy">{appt.service_type}</h4>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        appt.status === 'confirmed' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'
                      }`}>
                        {appt.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="flex items-center gap-2 text-charcoal">
                        <Calendar className="w-3.5 h-3.5 text-champagne-dark shrink-0" />
                        <span>{appt.appointment_date}</span>
                      </div>
                      <div className="flex items-center gap-2 text-charcoal">
                        <Clock className="w-3.5 h-3.5 text-champagne-dark shrink-0" />
                        <span>{appt.preferred_time}</span>
                      </div>
                      <div className="flex items-center gap-2 text-charcoal col-span-2">
                        <MapPin className="w-3.5 h-3.5 text-champagne-dark shrink-0" />
                        <span>404 Asthamangle Apt, Bilimora Atelier</span>
                      </div>
                    </div>

                    {appt.notes && (
                      <p className="text-[11px] text-charcoal-muted bg-ivory/50 p-2.5 rounded-xl border border-ivory-border">
                        "{appt.notes}"
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 6: Security & Credentials */}
        {activeTab === 'security' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-border shadow-sm space-y-6 max-w-2xl">
              
              <div className="pb-4 border-b border-ivory-border">
                <span className="text-[11px] uppercase tracking-wider text-champagne-dark font-bold">Account Protection</span>
                <h3 className="font-serif text-2xl font-bold text-burgundy">Security & Authentication</h3>
                <p className="text-xs text-charcoal-muted">Update your client portal password and manage verification credentials.</p>
              </div>

              {passwordError && (
                <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-800 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <div className="flex-1">{passwordError}</div>
                </div>
              )}

              {passwordSuccess && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="flex-1">Your password has been changed successfully.</div>
                </div>
              )}

              <form onSubmit={handlePasswordSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-charcoal font-semibold mb-1">New Password</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full p-3.5 bg-ivory rounded-xl border border-ivory-border focus:border-burgundy focus:outline-none font-medium text-charcoal"
                  />
                </div>

                <div>
                  <label className="block text-charcoal font-semibold mb-1">Confirm New Password</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full p-3.5 bg-ivory rounded-xl border border-ivory-border focus:border-burgundy focus:outline-none font-medium text-charcoal"
                  />
                </div>

                <div className="p-3 rounded-xl bg-ivory/60 border border-ivory-border text-[11px] text-charcoal-muted space-y-1">
                  <div className="flex items-center gap-1.5 font-medium text-charcoal">
                    <ShieldCheck className="w-3.5 h-3.5 text-champagne-dark" /> Security Standards:
                  </div>
                  <ul className="list-disc pl-5 space-y-0.5">
                    <li>Minimum 6 characters</li>
                    <li>Passwords are encrypted using Argon2 / bcrypt on Supabase Auth</li>
                  </ul>
                </div>

                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="px-6 py-3 bg-burgundy hover:bg-burgundy-light text-white font-semibold text-xs rounded-full shadow-luxury flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition-all"
                >
                  <Key className="w-3.5 h-3.5" />
                  <span>{passwordLoading ? 'Updating Password...' : 'Update Password'}</span>
                </button>
              </form>

            </div>
          </div>
        )}

      </div>
    </div>
  );
};
