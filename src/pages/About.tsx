import React from 'react';
import { Link } from 'react-router-dom';
import { Award, Eye, ShieldCheck, HeartHandshake, MapPin, Calendar, ArrowRight } from 'lucide-react';

export const About: React.FC = () => {
  return (
    <div className="bg-ivory min-h-screen py-8 sm:py-16 overflow-x-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-16">
        
        {/* Hero */}
        <div className="text-center space-y-3 sm:space-y-4 max-w-3xl mx-auto" data-scroll-reveal="up">
          <span className="text-[11px] sm:text-xs uppercase tracking-[0.22em] text-champagne-dark font-bold">
            Optical Heritage • Bilimora, Gujarat
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-burgundy">
            Atelier of Visionary Craftsmanship
          </h1>
          <p className="text-xs sm:text-base text-charcoal-light leading-relaxed">
            Rangparia Vision represents over two decades of uncompromising ophthalmic dedication, combining clinical diagnostics with iconic global eyewear houses.
          </p>
        </div>

        {/* Narrative Section */}
        <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-12 border border-ivory-border shadow-luxury grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-10 items-center" data-scroll-reveal="up">
          <div className="space-y-4" data-scroll-reveal="left">
            <h3 className="font-serif text-2xl font-bold text-burgundy">Our Optometric Legacy</h3>
            <p className="text-xs sm:text-sm text-charcoal-light leading-relaxed">
              Founded on the belief that eyewear is both an essential clinical prosthesis and the foremost statement of identity, Rangparia Opticals in Bilimora has continually pioneered modern vision technologies.
            </p>
            <p className="text-xs sm:text-sm text-charcoal-light leading-relaxed">
              We are an authorized dispensary for legendary houses including Ray-Ban, Stepper, Vogue, Carrera, and partner with ZEISS and Essilor for individualized computerized refraction.
            </p>
          </div>

          <div className="bg-burgundy-dark text-ivory rounded-2xl p-6 sm:p-8 border border-champagne/30 space-y-4" data-scroll-reveal="right">
            <h4 className="font-serif text-xl font-bold text-champagne">The Bilimora Atelier</h4>
            <div className="space-y-3 text-xs text-ivory/80">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-champagne shrink-0" />
                <span>Station Road, Bilimora, Gujarat</span>
              </div>
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-champagne shrink-0" />
                <span>State-of-the-art Autorefractor & Digital Phoropter</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-champagne shrink-0" />
                <span>100% Genuine Certified Eyewear</span>
              </div>
            </div>
            <div className="pt-2">
              <Link
                to="/appointment"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-champagne text-burgundy-dark font-semibold text-xs rounded-full hover:bg-champagne-light shadow transition-all"
              >
                Schedule Consultation <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
