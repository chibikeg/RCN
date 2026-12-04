import { Link } from 'react-router-dom';
import { HeartHandshake, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const CTASection = () => {
  const { isAuthenticated } = useAuth();
  const volunteerPath = isAuthenticated ? '/join-department' : '/register';

  return (
    <section
      className="relative py-20 md:py-24 bg-[#14213D] text-white overflow-hidden border-t border-b border-white/10"
      aria-labelledby="cta-heading"
    >
      {/* Subtle radial glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-[#D4A84F]/10 blur-[120px] pointer-events-none rounded-full"
        aria-hidden="true"
      />

      <div className="container-custom relative z-10 text-center max-w-3xl mx-auto px-4">
        <div className="w-14 h-14 rounded-2xl bg-[#D4A84F]/20 text-[#D4A84F] flex items-center justify-center mx-auto mb-6">
          <HeartHandshake className="w-7 h-7" aria-hidden="true" />
        </div>

        <h2
          id="cta-heading"
          className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-5 tracking-tight"
        >
          Find Your Place in the Harvest
        </h2>

        <p className="text-white/80 text-base md:text-lg leading-relaxed mb-8 max-w-2xl mx-auto">
          Are you a member of RCN Lagos looking to serve? We would love to have you on
          any of our teams. Service is a primary pathway for spiritual growth and impact.
        </p>

        <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 justify-center items-center">
          <Link
            to={volunteerPath}
            className="w-full sm:w-auto min-h-[44px] bg-[#D4A84F] text-[#14213D] hover:bg-[#E0BA68] px-8 py-3.5 rounded-full font-semibold text-sm md:text-base inline-flex items-center justify-center gap-2 shadow-sm transition-all duration-200 hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#D4A84F]"
          >
            <span>Volunteer Now</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>

          <Link
            to="/about"
            className="w-full sm:w-auto min-h-[44px] btn-ghost border border-white/30 text-white hover:border-[#D4A84F] hover:text-[#D4A84F] px-8 py-3.5 rounded-full font-semibold text-sm md:text-base inline-flex items-center justify-center gap-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-white"
          >
            Learn More About RCN
          </Link>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
