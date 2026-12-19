import React, { useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { AppointmentService, Appointment } from '../types/database';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Phone, 
  Mail, 
  CheckCircle2, 
  Award, 
  ShieldCheck,
  Eye,
  Glasses
} from 'lucide-react';

export const AppointmentPage: React.FC = () => {
  const { user } = useAuth();

  const [fullName, setFullName] = useState(user && user.role === 'customer' ? `${user.first_name || ''} ${user.last_name || ''}`.trim() : '');
  const [email, setEmail] = useState(user && user.role === 'customer' ? user.email || '' : '');
  const [phone, setPhone] = useState(user && user.role === 'customer' ? user.phone || '' : '');
  const [date, setDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [time, setTime] = useState('11:00 AM');
  const [service, setService] = useState<AppointmentService>('Comprehensive Eye Exam');
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [confirmedAppointment, setConfirmedAppointment] = useState<Appointment | null>(null);
  const [error, setError] = useState<string | null>(null);

  const timeSlots = [
    '10:30 AM', '11:30 AM', '12:30 PM',
    '02:30 PM', '04:00 PM', '05:30 PM', '07:00 PM'
  ];

  const services: { id: AppointmentService; title: string; desc: string }[] = [
    {
      id: 'Comprehensive Eye Exam',
      title: 'Comprehensive Eye Exam',
      desc: 'Precision computerized refraction, visual acuity, and astigmatism evaluation by certified optometrists.'
    },
    {
      id: 'Contact Lens Fitting',
      title: 'Contact Lens Fitting & Hygiene',
      desc: 'Corneal curvature topography, trial lens dispensing, and soft/RGP lens hygiene training.'
    },
    {
      id: 'Computer Vision Strain Consultation',
      title: 'Digital Eye Strain Consultation',
      desc: 'Screen fatigue, blue light protection and near/intermediate progressive lens consultation.'
    },
    {
      id: 'Children Vision Check',
      title: 'Pediatric Vision Check',
      desc: 'Gentle, specialized visual assessment for young learners and student eye tracking.'
    },
    {
      id: 'Retinal Evaluation',
      title: 'Retinal & Macular Scan',
      desc: 'Digital posterior eye imaging and fundus screening.'
    }
  ];

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isSupabaseConfigured) {
        // The database generates the reference and derives the signed-in user.
        // Visitors never receive direct INSERT permission on appointments.
        const { data, error: insertErr } = await supabase.rpc('book_appointment', {
          p_full_name: fullName,
          p_email: email,
          p_phone: phone,
          p_appointment_date: date,
          p_preferred_time: time,
          p_service_type: service,
          p_notes: notes || null
        });

        if (insertErr) throw insertErr;
        setConfirmedAppointment(data as Appointment);
      } else {
        setConfirmedAppointment({
          id: Date.now(),
          appointment_number: `APT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
          user_id: null,
          full_name: fullName,
          email,
          phone,
          appointment_date: date,
          preferred_time: time,
          service_type: service,
          notes: notes || null,
          status: 'pending',
          created_at: new Date().toISOString()
        } as any);
      }
    } catch (err: any) {
      console.error('Appointment booking error:', err);
      setError(err.message || 'Failed to submit appointment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (confirmedAppointment) {
    return (
      <div className="bg-ivory min-h-screen py-16">
        <div className="max-w-xl mx-auto px-4 text-center space-y-6">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-800">
            <CheckCircle2 className="w-12 h-12" />
          </div>

          <span className="text-xs uppercase tracking-[0.25em] text-champagne-dark font-bold">
            Appointment Booked
          </span>

          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-burgundy">
            Your Consultation Is Scheduled
          </h1>

          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-border shadow-sm text-left space-y-4">
            <div className="flex justify-between items-center pb-4 border-b border-ivory-border">
              <div>
                <p className="text-xs text-charcoal-muted">Appointment Reference</p>
                <p className="font-mono text-lg font-bold text-burgundy">{confirmedAppointment.appointment_number}</p>
              </div>
              <span className="px-3 py-1 bg-amber-50 text-amber-800 text-xs font-semibold rounded-full">
                Pending Confirmation
              </span>
            </div>

            <div className="space-y-3 text-xs text-charcoal">
              <div className="flex justify-between">
                <span className="text-charcoal-muted">Patient:</span>
                <span className="font-semibold">{confirmedAppointment.full_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-charcoal-muted">Selected Service:</span>
                <span className="font-semibold text-burgundy">{confirmedAppointment.service_type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-charcoal-muted">Scheduled Date:</span>
                <span className="font-semibold">{confirmedAppointment.appointment_date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-charcoal-muted">Slot Time:</span>
                <span className="font-semibold">{confirmedAppointment.preferred_time}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-charcoal-muted">Location:</span>
                <span className="font-semibold">Station Road, Bilimora Store</span>
              </div>
            </div>

            <div className="pt-4 border-t border-ivory-border text-xs text-charcoal-muted">
              We have dispatched confirmation details to your contact. Please arrive 5 minutes prior to your slot time.
            </div>
          </div>

          <button
            onClick={() => setConfirmedAppointment(null)}
            className="px-8 py-3 bg-burgundy text-white text-xs font-semibold rounded-full hover:bg-burgundy-light shadow-md transition-all"
          >
            Book Another Consultation
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-ivory min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="max-w-3xl mb-10 space-y-2" data-scroll-reveal="up">
          <span className="text-xs uppercase tracking-[0.25em] text-champagne-dark font-bold">
            Certified Ophthalmic Practice â€¢ Bilimora
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-burgundy">
            Book Certified Eye Examination
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-light">
            Schedule a gold-standard diagnostic eye exam with computerized ZEISS refraction and bespoke frame styling.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-800">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Booking Form (Left) */}
          <div className="lg:col-span-7" data-scroll-reveal="left">
            <form onSubmit={handleBooking} className="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-border shadow-sm space-y-6">
              
              {/* Select Service */}
              <div>
                <label className="text-xs font-bold text-burgundy uppercase tracking-wider mb-3 block">
                  1. Choose Optometry Service
                </label>
                <div className="space-y-2">
                  {services.map((s) => (
                    <label
                      key={s.id}
                      onClick={() => setService(s.id)}
                      className={`block p-3.5 rounded-2xl border cursor-pointer transition-all ${
                        service === s.id
                          ? 'border-burgundy bg-burgundy/5 ring-1 ring-burgundy shadow-sm'
                          : 'border-ivory-border hover:border-burgundy/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-xs text-charcoal">{s.title}</span>
                        <input
                          type="radio"
                          name="service"
                          checked={service === s.id}
                          onChange={() => setService(s.id)}
                          className="accent-burgundy"
                        />
                      </div>
                      <p className="text-[11px] text-charcoal-muted mt-1">{s.desc}</p>
                    </label>
                  ))}
                </div>
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-burgundy uppercase tracking-wider mb-2 block">
                    2. Select Date
                  </label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full p-3 bg-ivory rounded-xl border border-ivory-border text-xs text-charcoal focus:outline-none focus:border-burgundy font-medium"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-burgundy uppercase tracking-wider mb-2 block">
                    3. Preferred Slot
                  </label>
                  <select
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full p-3 bg-ivory rounded-xl border border-ivory-border text-xs text-charcoal focus:outline-none focus:border-burgundy font-medium cursor-pointer"
                  >
                    {timeSlots.map((slot) => (
                      <option key={slot} value={slot}>{slot}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Patient Details */}
              <div className="space-y-4 pt-2 border-t border-ivory-border">
                <label className="text-xs font-bold text-burgundy uppercase tracking-wider block">
                  4. Patient Particulars
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-charcoal-light font-semibold mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full p-3 bg-ivory rounded-xl border border-ivory-border focus:outline-none focus:border-burgundy"
                    />
                  </div>

                  <div>
                    <label className="block text-charcoal-light font-semibold mb-1">Phone Number *</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full p-3 bg-ivory rounded-xl border border-ivory-border focus:outline-none focus:border-burgundy"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-charcoal-light font-semibold mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full p-3 bg-ivory rounded-xl border border-ivory-border focus:outline-none focus:border-burgundy"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-charcoal-light font-semibold mb-1">Vision Symptoms / Remarks</label>
                    <textarea
                      rows={2}
                      placeholder="e.g. Experiencing headache during laptop use, interested in Ray-Ban progressive lens..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full p-3 bg-ivory rounded-xl border border-ivory-border focus:outline-none focus:border-burgundy"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-burgundy hover:bg-burgundy-light text-white font-semibold text-xs uppercase tracking-wider rounded-full shadow-luxury flex items-center justify-center gap-2 transition-all"
              >
                {loading ? 'Confirming Schedule...' : 'Schedule Eye Examination'}
              </button>
            </form>
          </div>

          {/* Clinic & Location Details (Right) */}
          <div className="lg:col-span-5 space-y-6" data-scroll-reveal="right">
            
            <div className="bg-burgundy-dark text-ivory rounded-3xl p-6 sm:p-8 border border-champagne/30 shadow-luxury space-y-5" data-scroll-reveal="right">
              <h3 className="font-serif text-2xl font-bold text-champagne">Clinic Atelier Information</h3>
              
              <div className="space-y-4 text-xs">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-champagne shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-ivory">Rangparia Vision Atelier</p>
                    <p className="text-ivory/70">Station Road, Near Tower, Bilimora, Gujarat 396321</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-champagne shrink-0" />
                  <div>
                    <p className="font-semibold text-ivory">Working Hours</p>
                    <p className="text-ivory/70">Monday to Sunday: 10:00 AM â€“ 8:30 PM</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-champagne shrink-0" />
                  <div>
                    <p className="font-semibold text-ivory">Direct Helpline</p>
                    <p className="text-ivory/70">+91 88667 74388 / +91 98251 23456</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-burgundy-light/60 space-y-2">
                <div className="flex items-center gap-2 text-xs text-champagne">
                  <Award className="w-4 h-4" />
                  <span>Certified Optical Dispensary</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-champagne">
                  <Glasses className="w-4 h-4" />
                  <span>Exclusive Ray-Ban & Stepper Atelier</span>
                </div>
              </div>
            </div>

            {/* Quick Assurance */}
            <div className="bg-white rounded-3xl p-6 border border-ivory-border shadow-sm space-y-3" data-scroll-reveal="up">
              <h4 className="font-serif text-base font-bold text-burgundy">In-Store Privilege</h4>
              <p className="text-xs text-charcoal-muted leading-relaxed">
                When you schedule an exam online, your comprehensive optometry consultation fee is 100% credited against your spectacle or polarized sunglasses purchase.
              </p>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
