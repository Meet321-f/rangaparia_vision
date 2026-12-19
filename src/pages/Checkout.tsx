import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { PaymentMethod, Order } from '../types/database';
import { formatPrice, getAssetUrl } from '../lib/utils';
import {
  ShieldCheck,
  Truck,
  MapPin,
  CreditCard,
  CheckCircle2,
  Store,
  QrCode,
  Plus,
  Edit3,
  Trash2,
  Home,
  Briefcase,
  Building2,
  Check,
  Loader2,
  Lock
} from 'lucide-react';
import { OrderSuccessAnimation } from '../components/checkout/OrderSuccessAnimation';
import { CheckoutVerificationModal, VerificationResult } from '../components/checkout/CheckoutVerificationModal';

export interface SavedAddress {
  id: string;
  fullName: string;
  phone: string;
  pincode: string;
  flatHouse: string;
  areaStreet: string;
  landmark?: string;
  city: string;
  state: string;
  addressType: 'Home' | 'Work' | 'Other';
  isDefault: boolean;
}

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal'
];

// Instant offline fallback dictionary for common Gujarat & metro PIN prefixes
const LOCAL_PIN_MAP: Record<string, { city: string; state: string }> = {
  '396321': { city: 'Bilimora', state: 'Gujarat' },
  '396325': { city: 'Bilimora', state: 'Gujarat' },
  '396191': { city: 'Vapi', state: 'Gujarat' },
  '396001': { city: 'Valsad', state: 'Gujarat' },
  '396445': { city: 'Navsari', state: 'Gujarat' },
  '396110': { city: 'Chikhli', state: 'Gujarat' },
  '396310': { city: 'Gandevi', state: 'Gujarat' },
  '395007': { city: 'Surat', state: 'Gujarat' },
  '395001': { city: 'Surat', state: 'Gujarat' },
  '390001': { city: 'Vadodara', state: 'Gujarat' },
  '380001': { city: 'Ahmedabad', state: 'Gujarat' },
  '360001': { city: 'Rajkot', state: 'Gujarat' },
  '400001': { city: 'Mumbai', state: 'Maharashtra' }
};

export const Checkout: React.FC = () => {
  const { items, subtotal, discount, shipping, total, clearCart, appliedOffer } = useCart();
  const { user, updateProfile } = useAuth();

  const [loading, setLoading] = useState(false);
  const [orderComplete, setOrderComplete] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);

  const storageKey = `rangparia_addresses_${user?.email?.toLowerCase() || 'guest'}`;

  // Saved Addresses State (Amazon-style address book)
  const [addresses, setAddresses] = useState<SavedAddress[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }

    // Seed from logged-in customer profile if available
    if (user && user.role === 'customer' && user.address && user.city) {
      return [
        {
          id: 'addr-profile-default',
          fullName: `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'Valued Patron',
          phone: (user.phone || '').replace(/[^0-9]/g, '').slice(-10),
          pincode: user.postal_code || '396321',
          flatHouse: user.address,
          areaStreet: '',
          landmark: '',
          city: user.city || 'Bilimora',
          state: user.state || 'Gujarat',
          addressType: 'Home',
          isDefault: true
        }
      ];
    }
    return [];
  });

  const [selectedAddressId, setSelectedAddressId] = useState<string>(() => {
    const def = addresses.find((a) => a.isDefault) || addresses[0];
    return def ? def.id : '';
  });

  // Amazon-style Step Collapse State:
  // If user already has a saved address, start with address selected; otherwise show the "Add new address" form
  const [isAddressConfirmed, setIsAddressConfirmed] = useState<boolean>(() => addresses.length > 0);
  const [isShowingAddressForm, setIsShowingAddressForm] = useState<boolean>(() => addresses.length === 0);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);

  // Address Form Fields (Amazon India format)
  const [fullName, setFullName] = useState(() =>
    user && user.role === 'customer' ? `${user.first_name || ''} ${user.last_name || ''}`.trim() : ''
  );
  const [phone, setPhone] = useState(() =>
    user && user.role === 'customer' ? (user.phone || '').replace(/[^0-9]/g, '').slice(-10) : ''
  );
  const [pincode, setPincode] = useState(() => (user && user.role === 'customer' ? user.postal_code || '' : ''));
  const [flatHouse, setFlatHouse] = useState(() => (user && user.role === 'customer' ? user.address || '' : ''));
  const [areaStreet, setAreaStreet] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState(() => (user && user.role === 'customer' ? user.city || '' : ''));
  const [state, setState] = useState(() => (user && user.role === 'customer' ? user.state || 'Gujarat' : 'Gujarat'));
  const [addressType, setAddressType] = useState<'Home' | 'Work' | 'Other'>('Home');
  const [makeDefault, setMakeDefault] = useState(true);
  const [pinLookupLoading, setPinLookupLoading] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');

  // Sync saved addresses to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(addresses));
    } catch {
      // ignore
    }
  }, [addresses, storageKey]);

  // Reload addresses if user logs in
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setAddresses(parsed);
          const def = parsed.find((a: SavedAddress) => a.isDefault) || parsed[0];
          setSelectedAddressId(def.id);
          setIsAddressConfirmed(true);
          setIsShowingAddressForm(false);
          return;
        }
      }
    } catch {
      // ignore
    }

    if (user && user.role === 'customer') {
      const userFullName = `${user.first_name || ''} ${user.last_name || ''}`.trim();
      const userPhone = (user.phone || '').replace(/[^0-9]/g, '').slice(-10);
      if (userFullName) setFullName(userFullName);
      if (userPhone) setPhone(userPhone);
      if (user.city) setCity(user.city);
      if (user.state) setState(user.state);
      if (user.postal_code) setPincode(user.postal_code);

      if (user.address && user.city && addresses.length === 0) {
        const seeded: SavedAddress = {
          id: 'addr-profile-default',
          fullName: userFullName || 'Valued Patron',
          phone: userPhone,
          pincode: user.postal_code || '396321',
          flatHouse: user.address,
          areaStreet: '',
          landmark: '',
          city: user.city,
          state: user.state || 'Gujarat',
          addressType: 'Home',
          isDefault: true
        };
        setAddresses([seeded]);
        setSelectedAddressId(seeded.id);
        setIsAddressConfirmed(true);
        setIsShowingAddressForm(false);
      }
    }
  }, [user, storageKey]);

  // Auto-detect City & State from 6-digit Indian PIN code (Amazon-style PIN autofill)
  const handlePincodeChange = async (value: string) => {
    const cleanPin = value.replace(/[^0-9]/g, '').slice(0, 6);
    setPincode(cleanPin);

    if (cleanPin.length === 6) {
      if (LOCAL_PIN_MAP[cleanPin]) {
        setCity(LOCAL_PIN_MAP[cleanPin].city);
        setState(LOCAL_PIN_MAP[cleanPin].state);
        return;
      }

      setPinLookupLoading(true);
      try {
        const res = await fetch(`https://api.postalpincode.in/pincode/${cleanPin}`);
        const data = await res.json();
        if (Array.isArray(data) && data[0]?.Status === 'Success' && data[0]?.PostOffice?.length > 0) {
          const po = data[0].PostOffice[0];
          if (po.District) setCity(po.Block && po.Block !== 'NA' ? po.Block : po.District);
          if (po.State) setState(po.State);
        }
      } catch {
        // Fallback silently if offline
      } finally {
        setPinLookupLoading(false);
      }
    }
  };

  const resetAddressForm = () => {
    setEditingAddressId(null);
    setFullName(user && user.role === 'customer' ? `${user.first_name || ''} ${user.last_name || ''}`.trim() : '');
    setPhone(user && user.role === 'customer' ? (user.phone || '').replace(/[^0-9]/g, '').slice(-10) : '');
    setPincode('');
    setFlatHouse('');
    setAreaStreet('');
    setLandmark('');
    setCity('');
    setState('Gujarat');
    setAddressType('Home');
    setMakeDefault(addresses.length === 0);
  };

  const handleOpenAddAddress = () => {
    resetAddressForm();
    setIsAddressConfirmed(false);
    setIsShowingAddressForm(true);
    setError(null);
  };

  const handleOpenEditAddress = (addr: SavedAddress) => {
    setEditingAddressId(addr.id);
    setFullName(addr.fullName);
    setPhone(addr.phone);
    setPincode(addr.pincode);
    setFlatHouse(addr.flatHouse);
    setAreaStreet(addr.areaStreet);
    setLandmark(addr.landmark || '');
    setCity(addr.city);
    setState(addr.state || 'Gujarat');
    setAddressType(addr.addressType);
    setMakeDefault(addr.isDefault);
    setIsAddressConfirmed(false);
    setIsShowingAddressForm(true);
    setError(null);
  };

  const handleDeleteAddress = (id: string) => {
    const remaining = addresses.filter((a) => a.id !== id);
    if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
      remaining[0].isDefault = true;
    }
    setAddresses(remaining);
    if (selectedAddressId === id) {
      setSelectedAddressId(remaining[0]?.id || '');
    }
    if (remaining.length === 0) {
      resetAddressForm();
      setIsAddressConfirmed(false);
      setIsShowingAddressForm(true);
    }
  };

  // Save new or edited address in Amazon Address Book
  const handleSaveAddressForm = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanPhone = phone.replace(/[^0-9]/g, '');
    if (fullName.trim().length < 2) {
      setError('Please enter the recipient full name.');
      return;
    }
    if (cleanPhone.length < 10) {
      setError('Please enter a valid 10-digit mobile number for delivery updates.');
      return;
    }
    if (pincode.trim().length < 6) {
      setError('Please enter a valid 6-digit PIN code.');
      return;
    }
    if (flatHouse.trim().length < 2) {
      setError('Please enter your Flat, House no., Building, or Apartment.');
      return;
    }
    if (city.trim().length < 2) {
      setError('Please enter your Town / City.');
      return;
    }

    const newAddr: SavedAddress = {
      id: editingAddressId || `addr-${Date.now()}`,
      fullName: fullName.trim(),
      phone: cleanPhone.slice(-10),
      pincode: pincode.trim(),
      flatHouse: flatHouse.trim(),
      areaStreet: areaStreet.trim(),
      landmark: landmark.trim(),
      city: city.trim(),
      state: state.trim() || 'Gujarat',
      addressType,
      isDefault: makeDefault || addresses.length === 0
    };

    setAddresses((prev) => {
      let next = editingAddressId
        ? prev.map((a) => (a.id === editingAddressId ? newAddr : a))
        : [...prev, newAddr];

      if (newAddr.isDefault) {
        next = next.map((a) => ({ ...a, isDefault: a.id === newAddr.id }));
      }
      return next;
    });

    setSelectedAddressId(newAddr.id);
    setIsShowingAddressForm(false);
    setEditingAddressId(null);
    setIsAddressConfirmed(true);

    // Sync default address back to customer profile if signed in
    if (user && user.role === 'customer' && updateProfile) {
      const combinedStreet = [newAddr.flatHouse, newAddr.areaStreet, newAddr.landmark ? `Near ${newAddr.landmark}` : '']
        .filter(Boolean)
        .join(', ');
      updateProfile({
        phone: newAddr.phone,
        address: combinedStreet,
        city: newAddr.city,
        state: newAddr.state,
        postalCode: newAddr.pincode
      }).catch(() => {});
    }
  };

  const activeAddress = addresses.find((a) => a.id === selectedAddressId) || addresses[0] || null;

  const formatFullStreet = (addr: SavedAddress) =>
    [addr.flatHouse, addr.areaStreet, addr.landmark ? `Landmark: ${addr.landmark}` : '']
      .filter(Boolean)
      .join(', ');

  // Step 1: Pre-order validation & phone verification initiation
  const handleInitiateVerification = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || loading) return;

    setError(null);

    if (!activeAddress) {
      setError('Please add and select a delivery address before placing your order.');
      setIsAddressConfirmed(false);
      setIsShowingAddressForm(true);
      return;
    }

    const rawPhoneDigits = activeAddress.phone.replace(/[^0-9]/g, '');
    if (rawPhoneDigits.length < 10) {
      setError('Please provide a valid 10-digit mobile number in your delivery address.');
      return;
    }

    // Trigger Phone OTP & Bot Verification Modal
    setIsVerificationModalOpen(true);
  };

  // Step 2: Atomic Order Placement (executed only after OTP & Bot Verification pass)
  const handleVerifiedAndPlaceOrder = async (verification: VerificationResult) => {
    if (!activeAddress) return;
    setIsVerificationModalOpen(false);
    setLoading(true);
    setError(null);

    const rawPhoneDigits = activeAddress.phone.replace(/[^0-9]/g, '').slice(-10);
    const normalizedEmail = (user?.email || `guest.${rawPhoneDigits || Date.now()}@rangpariavision.in`).trim().toLowerCase();
    const orderNumber = `RPV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const fullStreetAddress = `[${activeAddress.addressType}] ${formatFullStreet(activeAddress)}`;

    const orderPayload = {
      order_number: orderNumber,
      customer_name: activeAddress.fullName,
      customer_email: normalizedEmail,
      customer_phone: activeAddress.phone,
      shipping_address: fullStreetAddress,
      shipping_city: activeAddress.city,
      shipping_state: activeAddress.state || 'Gujarat',
      shipping_postal_code: activeAddress.pincode,
      order_notes: null,
      payment_method: paymentMethod,
      coupon_code: appliedOffer?.code || null,
      phone_verified: verification.phoneVerified,
      verification_channel: verification.method,
      verified_at: verification.verifiedAt
    };

    const itemsPayload = items.map((item) => ({
      product_id: item.product_id,
      quantity: item.quantity
    }));

    try {
      if (isSupabaseConfigured) {
        const { data: rpcData, error: rpcError } = await supabase.rpc('place_order', {
          p_order: orderPayload,
          p_items: itemsPayload
        });

        if (rpcError) {
          throw new Error(rpcError.message || 'Failed to place order. Please check your cart and details.');
        }

        if (!rpcData) {
          throw new Error('Order creation was not acknowledged by the server.');
        }

        setOrderComplete(rpcData as Order);
      } else {
        // Local preview order success for offline development
        setOrderComplete({
          id: Date.now(),
          order_number: orderNumber,
          user_id: null,
          subtotal,
          discount_amount: discount,
          tax_amount: 0,
          shipping_cost: shipping,
          total_amount: total,
          payment_method: paymentMethod,
          payment_status: 'pending',
          order_status: 'pending',
          customer_name: activeAddress.fullName,
          customer_email: normalizedEmail,
          customer_phone: activeAddress.phone,
          shipping_address: fullStreetAddress,
          shipping_city: activeAddress.city,
          shipping_state: activeAddress.state || 'Gujarat',
          shipping_postal_code: activeAddress.pincode,
          order_notes: null,
          created_at: new Date().toISOString()
        } as any);
      }

      clearCart();
    } catch (err: any) {
      console.error('Order creation error:', err);
      setError(err.message || 'Failed to place order. Please review your details.');
    } finally {
      setLoading(false);
    }
  };

  // Order Success Screen with Celebratory Animation & Stepper
  if (orderComplete) {
    return <OrderSuccessAnimation order={orderComplete} />;
  }

  return (
    <div className="bg-ivory min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Checkout Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-ivory-border pb-5" data-scroll-reveal="up">
          <div>
            <span className="text-[11px] uppercase tracking-[0.2em] text-champagne-dark font-bold">
              Rangparia Vision Secure Checkout
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-burgundy mt-0.5">
              Luxury Checkout
            </h1>
          </div>
          <div className="flex items-center gap-2 text-xs text-charcoal-muted">
            <Lock className="w-4 h-4 text-emerald-700" />
            <span>256-Bit Encrypted Checkout</span>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-800 font-medium">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">

          {/* Left Column: Amazon-Style Step 1 (Delivery Address) & Step 2 (Payment Method) */}
          <div className="lg:col-span-8 space-y-6">

            {/* ================================================================
                STEP 1: AMAZON-STYLE DELIVERY ADDRESS SYSTEM
               ================================================================ */}
            <div className="bg-white rounded-3xl border border-ivory-border shadow-sm overflow-hidden" data-scroll-reveal="left">

              {/* Compact Confirmed View (Amazon Accordion Summary when address is locked) */}
              {isAddressConfirmed && activeAddress && !isShowingAddressForm ? (
                <div className="p-6 sm:p-7 flex flex-col sm:flex-row sm:items-start justify-between gap-4 bg-gradient-to-r from-white to-ivory/40">
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                      <Check className="w-4 h-4" />
                    </div>
                    <div className="space-y-1 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-serif text-lg font-bold text-burgundy">
                          1. Delivery Address
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-burgundy/10 text-burgundy">
                          {activeAddress.addressType}
                        </span>
                        {activeAddress.isDefault && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Default
                          </span>
                        )}
                      </div>

                      <p className="font-bold text-sm text-charcoal pt-1">
                        {activeAddress.fullName}
                      </p>
                      <p className="text-charcoal-light leading-relaxed">
                        {formatFullStreet(activeAddress)}, {activeAddress.city}, {activeAddress.state} — <strong className="text-charcoal">{activeAddress.pincode}</strong>
                      </p>
                      <p className="text-charcoal-muted">
                        Phone number: <strong className="text-charcoal">+91 {activeAddress.phone}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-end gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddressConfirmed(false);
                        setIsShowingAddressForm(false);
                      }}
                      className="px-4 py-2 rounded-xl border border-ivory-border hover:border-burgundy text-burgundy font-bold text-xs hover:bg-burgundy/5 transition-all"
                    >
                      Change
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenEditAddress(activeAddress)}
                      className="text-[11px] text-charcoal-muted hover:text-burgundy underline"
                    >
                      Edit address
                    </button>
                  </div>
                </div>
              ) : (
                /* Expanded Address Selector & Amazon "Add/Edit Address" Form */
                <div className="p-6 sm:p-8 space-y-6">
                  <div className="flex items-center justify-between border-b border-ivory-border pb-4">
                    <h3 className="font-serif text-xl font-bold text-burgundy flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-full bg-burgundy text-white font-sans text-xs font-bold flex items-center justify-center">
                        1
                      </span>
                      <span>Select a delivery address</span>
                    </h3>
                    {addresses.length > 0 && isShowingAddressForm && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsShowingAddressForm(false);
                          setEditingAddressId(null);
                        }}
                        className="text-xs font-semibold text-burgundy hover:underline"
                      >
                        ← Back to saved addresses
                      </button>
                    )}
                  </div>

                  {/* Saved Address Radio List (Amazon style) */}
                  {!isShowingAddressForm && addresses.length > 0 && (
                    <div className="space-y-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-charcoal-muted">
                        Your Saved Addresses ({addresses.length})
                      </p>

                      <div className="space-y-3">
                        {addresses.map((addr) => {
                          const isSelected = addr.id === (activeAddress?.id || selectedAddressId);
                          return (
                            <div
                              key={addr.id}
                              onClick={() => setSelectedAddressId(addr.id)}
                              className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer ${
                                isSelected
                                  ? 'border-burgundy bg-[#FAF6F0] ring-1 ring-burgundy shadow-sm'
                                  : 'border-ivory-border hover:border-burgundy/40 bg-white'
                              }`}
                            >
                              <div className="flex items-start gap-3.5">
                                <input
                                  type="radio"
                                  name="delivery_address"
                                  checked={isSelected}
                                  onChange={() => setSelectedAddressId(addr.id)}
                                  className="mt-1 accent-burgundy w-4 h-4 cursor-pointer"
                                />
                                <div className="flex-1 text-xs space-y-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-bold text-sm text-charcoal">
                                      {addr.fullName}
                                    </span>
                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-burgundy/10 text-burgundy">
                                      {addr.addressType === 'Home' && <Home className="w-3 h-3" />}
                                      {addr.addressType === 'Work' && <Briefcase className="w-3 h-3" />}
                                      {addr.addressType === 'Other' && <Building2 className="w-3 h-3" />}
                                      {addr.addressType}
                                    </span>
                                    {addr.isDefault && (
                                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                        Default
                                      </span>
                                    )}
                                  </div>

                                  <p className="text-charcoal-light leading-relaxed">
                                    {formatFullStreet(addr)}, {addr.city}, {addr.state} - <strong>{addr.pincode}</strong>, India
                                  </p>
                                  <p className="text-charcoal-muted">
                                    Phone number: <strong className="text-charcoal">+91 {addr.phone}</strong>
                                  </p>

                                  {/* Amazon Action Bar inside selected address */}
                                  {isSelected && (
                                    <div className="pt-3 mt-2 border-t border-ivory-border/80 flex flex-wrap items-center gap-3">
                                      <button
                                        type="button"
                                        onClick={(ev) => {
                                          ev.stopPropagation();
                                          setIsAddressConfirmed(true);
                                        }}
                                        className="px-5 py-2.5 bg-burgundy hover:bg-burgundy-light text-white font-semibold text-xs rounded-xl shadow-sm transition-all"
                                      >
                                        Deliver to this address
                                      </button>

                                      <button
                                        type="button"
                                        onClick={(ev) => {
                                          ev.stopPropagation();
                                          handleOpenEditAddress(addr);
                                        }}
                                        className="px-3.5 py-2 rounded-xl border border-ivory-border bg-white hover:border-burgundy text-charcoal font-semibold text-xs inline-flex items-center gap-1.5 transition-all"
                                      >
                                        <Edit3 className="w-3.5 h-3.5 text-burgundy" />
                                        Edit address
                                      </button>

                                      <button
                                        type="button"
                                        onClick={(ev) => {
                                          ev.stopPropagation();
                                          handleDeleteAddress(addr.id);
                                        }}
                                        className="px-3 py-2 rounded-xl text-red-700 hover:bg-red-50 font-semibold text-xs inline-flex items-center gap-1 transition-all"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                        Remove
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* "+ Add a new delivery address" Button (Amazon style) */}
                      <button
                        type="button"
                        onClick={handleOpenAddAddress}
                        className="w-full p-4 rounded-2xl border-2 border-dashed border-champagne-dark/50 hover:border-burgundy hover:bg-ivory/60 flex items-center gap-3 text-xs font-bold text-burgundy transition-all"
                      >
                        <div className="w-8 h-8 rounded-xl bg-burgundy/10 flex items-center justify-center text-burgundy">
                          <Plus className="w-4 h-4" />
                        </div>
                        <span>Add a new delivery address</span>
                      </button>
                    </div>
                  )}

                  {/* Amazon-Style Add / Edit Address Form */}
                  {isShowingAddressForm && (
                    <form onSubmit={handleSaveAddressForm} className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="font-serif text-base font-bold text-charcoal">
                          {editingAddressId ? 'Edit your delivery address' : 'Add a new delivery address'}
                        </h4>
                        <span className="text-[11px] text-charcoal-muted">India 🇮🇳</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                        {/* Full Name */}
                        <div>
                          <label className="block text-charcoal font-bold mb-1">
                            Full name (First and Last name) *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Meet Rangparia"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="w-full p-3 bg-ivory rounded-xl border border-ivory-border focus:outline-none focus:border-burgundy"
                          />
                        </div>

                        {/* Mobile Number */}
                        <div>
                          <label className="block text-charcoal font-bold mb-1">
                            Mobile number *
                          </label>
                          <div className="flex">
                            <span className="inline-flex items-center px-3 bg-ivory-warm border border-r-0 border-ivory-border rounded-l-xl text-charcoal-muted font-semibold">
                              +91
                            </span>
                            <input
                              type="tel"
                              required
                              maxLength={10}
                              placeholder="10-digit mobile number"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, '').slice(0, 10))}
                              className="w-full p-3 bg-ivory rounded-r-xl border border-ivory-border focus:outline-none focus:border-burgundy"
                            />
                          </div>
                          <span className="text-[10px] text-charcoal-muted mt-0.5 block">
                            May be used to assist delivery & OTP verification
                          </span>
                        </div>

                        {/* Pincode with Auto City/State detection */}
                        <div>
                          <label className="block text-charcoal font-bold mb-1">
                            Pincode *
                          </label>
                          <div className="relative">
                            <input
                              type="text"
                              required
                              maxLength={6}
                              placeholder="6 digits [0-9] PIN code"
                              value={pincode}
                              onChange={(e) => handlePincodeChange(e.target.value)}
                              className="w-full p-3 bg-ivory rounded-xl border border-ivory-border focus:outline-none focus:border-burgundy pr-20"
                            />
                            {pinLookupLoading ? (
                              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-burgundy flex items-center gap-1">
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              </span>
                            ) : pincode.length === 6 && city ? (
                              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                                ✓ Verified
                              </span>
                            ) : null}
                          </div>
                        </div>

                        {/* Flat, House no., Building */}
                        <div>
                          <label className="block text-charcoal font-bold mb-1">
                            Flat, House no., Building, Apartment *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. A-204, Royal Residency"
                            value={flatHouse}
                            onChange={(e) => setFlatHouse(e.target.value)}
                            className="w-full p-3 bg-ivory rounded-xl border border-ivory-border focus:outline-none focus:border-burgundy"
                          />
                        </div>

                        {/* Area, Street, Sector, Village */}
                        <div>
                          <label className="block text-charcoal font-bold mb-1">
                            Area, Street, Sector, Village
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Station Road, Somnath Mandir Marg"
                            value={areaStreet}
                            onChange={(e) => setAreaStreet(e.target.value)}
                            className="w-full p-3 bg-ivory rounded-xl border border-ivory-border focus:outline-none focus:border-burgundy"
                          />
                        </div>

                        {/* Landmark */}
                        <div>
                          <label className="block text-charcoal font-bold mb-1">
                            Landmark (Optional)
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Near Somnath Temple"
                            value={landmark}
                            onChange={(e) => setLandmark(e.target.value)}
                            className="w-full p-3 bg-ivory rounded-xl border border-ivory-border focus:outline-none focus:border-burgundy"
                          />
                        </div>

                        {/* Town / City */}
                        <div>
                          <label className="block text-charcoal font-bold mb-1">
                            Town / City *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Bilimora"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            className="w-full p-3 bg-ivory rounded-xl border border-ivory-border focus:outline-none focus:border-burgundy"
                          />
                        </div>

                        {/* State Dropdown */}
                        <div>
                          <label className="block text-charcoal font-bold mb-1">
                            State *
                          </label>
                          <select
                            value={state}
                            onChange={(e) => setState(e.target.value)}
                            className="w-full p-3 bg-ivory rounded-xl border border-ivory-border focus:outline-none focus:border-burgundy"
                          >
                            {INDIAN_STATES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Address Type Pills (Home / Work / Other) */}
                        <div className="sm:col-span-2 pt-1">
                          <label className="block text-charcoal font-bold mb-2">
                            Address Type (Delivery Preferences)
                          </label>
                          <div className="grid grid-cols-3 gap-3">
                            {[
                              { type: 'Home' as const, label: 'Home', sub: '7 AM – 9 PM delivery', icon: <Home className="w-4 h-4" /> },
                              { type: 'Work' as const, label: 'Work', sub: '10 AM – 6 PM delivery', icon: <Briefcase className="w-4 h-4" /> },
                              { type: 'Other' as const, label: 'Other', sub: 'All-day delivery', icon: <Building2 className="w-4 h-4" /> }
                            ].map((item) => (
                              <button
                                key={item.type}
                                type="button"
                                onClick={() => setAddressType(item.type)}
                                className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 ${
                                  addressType === item.type
                                    ? 'border-burgundy bg-burgundy/5 text-burgundy ring-1 ring-burgundy'
                                    : 'border-ivory-border bg-ivory/60 text-charcoal hover:border-burgundy/40'
                                }`}
                              >
                                <span className="mt-0.5 text-burgundy">{item.icon}</span>
                                <div>
                                  <div className="font-bold text-xs">{item.label}</div>
                                  <div className="text-[10px] text-charcoal-muted hidden sm:block">{item.sub}</div>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Default Address Checkbox */}
                        <div className="sm:col-span-2 pt-1">
                          <label className="inline-flex items-center gap-2 cursor-pointer text-charcoal">
                            <input
                              type="checkbox"
                              checked={makeDefault}
                              onChange={(e) => setMakeDefault(e.target.checked)}
                              className="rounded accent-burgundy w-4 h-4"
                            />
                            <span className="font-medium">Make this my default delivery address</span>
                          </label>
                        </div>
                      </div>

                      <div className="pt-2 flex flex-wrap items-center gap-3">
                        <button
                          type="submit"
                          className="px-6 py-3 bg-burgundy hover:bg-burgundy-light text-white font-semibold text-xs rounded-xl shadow-luxury transition-all"
                        >
                          Use this address
                        </button>
                        {addresses.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setIsShowingAddressForm(false);
                              setEditingAddressId(null);
                              setIsAddressConfirmed(true);
                            }}
                            className="px-5 py-3 rounded-xl border border-ivory-border hover:border-charcoal text-charcoal font-semibold text-xs transition-all"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>

            {/* ================================================================
                STEP 2: PAYMENT METHOD SELECTION
               ================================================================ */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-border shadow-sm space-y-4" data-scroll-reveal="left">
              <h3 className="font-serif text-xl font-bold text-burgundy flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-burgundy text-white font-sans text-xs font-bold flex items-center justify-center">
                  2
                </span>
                <span>Select a payment method</span>
              </h3>

              <div className="space-y-3">
                {[
                  {
                    id: 'cod',
                    title: 'Cash on Delivery / Pay on Delivery (COD)',
                    desc: 'Cash, UPI, and Cards accepted at your doorstep upon delivery',
                    icon: <Truck className="w-5 h-5 text-burgundy" />
                  },
                  {
                    id: 'upi',
                    title: 'UPI (Google Pay, PhonePe, Paytm, BHIM)',
                    desc: 'Instant zero-fee payment via any UPI app',
                    icon: <QrCode className="w-5 h-5 text-burgundy" />
                  },
                  {
                    id: 'online_card',
                    title: 'Credit or Debit Card / Net Banking',
                    desc: 'Visa, MasterCard, RuPay & all major Indian banks',
                    icon: <CreditCard className="w-5 h-5 text-burgundy" />
                  },
                  {
                    id: 'store_pickup',
                    title: 'Store Pickup & Pay at Bilimora Atelier',
                    desc: 'Complimentary lens fitting & adjustment at Station Road, Bilimora',
                    icon: <Store className="w-5 h-5 text-burgundy" />
                  }
                ].map((p) => (
                  <label
                    key={p.id}
                    onClick={() => setPaymentMethod(p.id as PaymentMethod)}
                    className={`flex items-start gap-4 p-4 rounded-2xl border cursor-pointer transition-all ${
                      paymentMethod === p.id
                        ? 'border-burgundy bg-[#FAF6F0] ring-1 ring-burgundy shadow-sm'
                        : 'border-ivory-border hover:border-burgundy/40'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === p.id}
                      onChange={() => setPaymentMethod(p.id as PaymentMethod)}
                      className="mt-1 accent-burgundy w-4 h-4"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 font-bold text-xs text-charcoal">
                        {p.icon}
                        <span>{p.title}</span>
                      </div>
                      <p className="text-[11px] text-charcoal-muted mt-0.5">{p.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

          </div>

          {/* Right Column: Sticky Order Summary & Place Order CTA */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-6" data-scroll-reveal="right">

            <form onSubmit={handleInitiateVerification} className="bg-white rounded-3xl p-6 sm:p-7 border border-ivory-border shadow-sm space-y-4">
              <button
                type="submit"
                disabled={loading || items.length === 0 || !activeAddress}
                className="w-full py-3.5 bg-burgundy hover:bg-burgundy-light disabled:opacity-50 text-white font-semibold text-xs uppercase tracking-wider rounded-xl shadow-luxury flex items-center justify-center gap-2 transition-all"
              >
                <ShieldCheck className="w-4 h-4 text-champagne" />
                {loading ? 'Placing your order...' : 'Place your order'}
              </button>

              <p className="text-[11px] text-center text-charcoal-muted leading-relaxed">
                By placing your order, you agree to Rangparia Vision's privacy notice and authentic optical guarantee.
              </p>

              <div className="pt-3 border-t border-ivory-border">
                <h3 className="font-serif text-lg font-bold text-burgundy mb-3">Order Summary</h3>

                <div className="space-y-2 text-xs text-charcoal-light">
                  <div className="flex justify-between">
                    <span>Items ({items.reduce((sum, i) => sum + i.quantity, 0)}):</span>
                    <span className="font-semibold text-charcoal">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery:</span>
                    <span>{shipping === 0 ? <strong className="text-emerald-700">FREE</strong> : formatPrice(shipping)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Promotion Applied:</span>
                      <span>-{formatPrice(discount)}</span>
                    </div>
                  )}
                  <div className="pt-3 border-t border-ivory-border flex justify-between items-baseline text-sm font-bold text-burgundy">
                    <span>Order Total:</span>
                    <span className="text-xl font-sans">{formatPrice(total)}</span>
                  </div>
                </div>
              </div>

              {/* Active Delivery Destination Mini Preview */}
              {activeAddress && (
                <div className="p-3.5 bg-ivory/70 rounded-2xl border border-ivory-border text-[11px] space-y-1">
                  <div className="flex items-center justify-between text-charcoal-muted font-semibold">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-burgundy" />
                      Delivering to {activeAddress.fullName}
                    </span>
                    <span className="text-[10px] uppercase font-bold text-burgundy">{activeAddress.addressType}</span>
                  </div>
                  <p className="text-charcoal truncate">
                    {activeAddress.flatHouse}, {activeAddress.city} - {activeAddress.pincode}
                  </p>
                </div>
              )}

              {/* Items Mini List */}
              <div className="pt-2 border-t border-ivory-border">
                <p className="text-[11px] font-bold uppercase tracking-wider text-charcoal-muted mb-2">
                  Items in your package
                </p>
                <div className="divide-y divide-ivory-border max-h-56 overflow-y-auto pr-1 scrollbar-thin">
                  {items.map((item) => (
                    <div key={item.product_id} className="py-2.5 flex items-center gap-3">
                      <img
                        src={getAssetUrl(item.product.primary_image)}
                        alt={item.product.name}
                        className="w-11 h-11 object-contain bg-ivory rounded-lg p-1 shrink-0"
                      />
                      <div className="flex-1 min-w-0 text-xs">
                        <h4 className="font-semibold text-charcoal truncate">{item.product.name}</h4>
                        <p className="text-[11px] text-charcoal-muted">Qty: {item.quantity}</p>
                      </div>
                      <span className="text-xs font-bold text-burgundy">
                        {formatPrice((item.product.discount_price ?? item.product.price) * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </form>

          </div>

        </div>

        <CheckoutVerificationModal
          isOpen={isVerificationModalOpen}
          phone={activeAddress?.phone || phone}
          customerName={activeAddress?.fullName || fullName || 'Valued Client'}
          totalAmount={total}
          paymentMethod={paymentMethod}
          onVerified={handleVerifiedAndPlaceOrder}
          onCancel={() => setIsVerificationModalOpen(false)}
        />

      </div>
    </div>
  );
};
