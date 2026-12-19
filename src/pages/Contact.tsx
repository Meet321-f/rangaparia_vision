import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2 } from 'lucide-react';

export const Contact: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="bg-ivory min-h-screen py-8 sm:py-16 overflow-x-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-12">
        
        <div className="text-center space-y-3 max-w-2xl mx-auto" data-scroll-reveal="up">
          <span className="text-xs uppercase tracking-[0.25em] text-champagne-dark font-bold">Connect With Us</span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-burgundy">Visit Our Bilimora Store</h1>
          <p className="text-xs sm:text-sm text-charcoal-light">
            Our optical specialists are delighted to assist with prescription styling, bespoke adjustments, and general inquiries.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Store Coordinates */}
          <div className="lg:col-span-5 space-y-6" data-scroll-reveal="left">
            <div className="bg-burgundy-dark text-ivory rounded-3xl p-8 border border-champagne/30 shadow-luxury space-y-6">
              <h3 className="font-serif text-2xl font-bold text-champagne">Atelier Coordinates</h3>

              <div className="space-y-4 text-xs">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-champagne shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-ivory text-sm">Rangparia Opticals</p>
                    <p className="text-ivory/70">Station Road, Near Tower, Bilimora, Gujarat 396321, India</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-champagne shrink-0" />
                  <div>
                    <p className="font-semibold text-ivory">Phone</p>
                    <p className="text-ivory/70">+91 88667 74388 / +91 98251 23456</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-champagne shrink-0" />
                  <div>
                    <p className="font-semibold text-ivory">Email</p>
                    <p className="text-ivory/70">care@rangpariavision.com</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-champagne shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-ivory">Opening Hours</p>
                    <p className="text-ivory/70">Monday to Sunday: 10:00 AM – 8:30 PM (No Weekly Off)</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Message Form */}
          <div className="lg:col-span-7" data-scroll-reveal="right">
            <div className="bg-white rounded-3xl p-8 border border-ivory-border shadow-sm space-y-6">
              <h3 className="font-serif text-2xl font-bold text-burgundy">Send A Message</h3>

              {submitted ? (
                <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-200 text-center space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
                  <h4 className="font-serif text-lg font-bold text-emerald-900">Message Received</h4>
                  <p className="text-xs text-emerald-800">Our customer care team in Bilimora will get back to you shortly.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-charcoal-light font-semibold mb-1">Your Name *</label>
                      <input
                        type="text"
                        required
                        className="w-full p-3 bg-ivory rounded-xl border border-ivory-border focus:outline-none focus:border-burgundy"
                      />
                    </div>
                    <div>
                      <label className="block text-charcoal-light font-semibold mb-1">Phone Number *</label>
                      <input
                        type="tel"
                        required
                        className="w-full p-3 bg-ivory rounded-xl border border-ivory-border focus:outline-none focus:border-burgundy"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-charcoal-light font-semibold mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      className="w-full p-3 bg-ivory rounded-xl border border-ivory-border focus:outline-none focus:border-burgundy"
                    />
                  </div>

                  <div>
                    <label className="block text-charcoal-light font-semibold mb-1">Your Message or Lens Inquiry *</label>
                    <textarea
                      rows={4}
                      required
                      className="w-full p-3 bg-ivory rounded-xl border border-ivory-border focus:outline-none focus:border-burgundy"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-8 py-3.5 bg-burgundy hover:bg-burgundy-light text-white font-semibold text-xs uppercase tracking-wider rounded-full shadow-luxury flex items-center gap-2 transition-all"
                  >
                    <Send className="w-4 h-4" /> Send Inquiry
                  </button>
                </form>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
