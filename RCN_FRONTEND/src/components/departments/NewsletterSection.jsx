import { useState } from 'react';
import { Mail, CheckCircle2 } from 'lucide-react';

const NewsletterSection = () => {
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setError('Please enter your email address.');
      return;
    }
    // Simple email regex validation
    if (!/\S+@\S+\.\S+/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setIsSubscribed(true);
    setEmail('');
  };

  return (
    <section
      className="py-16 md:py-20 bg-[#FAF8F2] dark:bg-[#0D1527] transition-colors"
      aria-labelledby="newsletter-heading"
    >
      <div className="container-custom max-w-4xl mx-auto px-4">
        <div className="bg-white dark:bg-[#141F36] rounded-3xl border border-[rgba(20,33,61,0.08)] dark:border-white/10 p-6 sm:p-8 md:p-12 shadow-sm text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#D4A84F]/10 dark:bg-[#D4A84F]/15 text-[#D4A84F] flex items-center justify-center mx-auto mb-5">
            <Mail className="w-6 h-6" aria-hidden="true" />
          </div>

          <h2
            id="newsletter-heading"
            className="font-display text-2xl md:text-3xl lg:text-4xl font-bold text-[#14213D] dark:text-white mb-3"
          >
            Join Our Community
          </h2>

          <p className="text-[#6B7280] dark:text-[#D1D5DB] text-sm md:text-base max-w-lg mx-auto mb-8 leading-relaxed">
            Subscribe to get latest updates on meetings, resources, and apostolic missions.
          </p>

          {isSubscribed ? (
            <div
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 text-sm font-semibold"
              role="status"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Thank you for subscribing! We will keep you updated.</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="max-w-md mx-auto" noValidate>
              <div className="flex flex-col sm:flex-row gap-3">
                <label htmlFor="newsletter-email" className="sr-only">
                  Email Address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter your email address"
                  className="flex-1 min-h-[44px] px-5 py-3.5 rounded-full bg-[#FAF8F2] dark:bg-[#0D1527] border border-gray-200 dark:border-white/10 text-[#252525] dark:text-white placeholder:text-gray-400 text-base md:text-sm focus:outline-none focus:ring-2 focus:ring-[#D4A84F] focus:border-transparent transition-all"
                  aria-describedby={error ? 'newsletter-error' : undefined}
                />
                <button
                  type="submit"
                  className="w-full sm:w-auto min-h-[44px] bg-[#D4A84F] text-[#14213D] hover:bg-[#E0BA68] px-7 py-3.5 rounded-full font-semibold text-sm transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-[#D4A84F] cursor-pointer"
                >
                  Subscribe
                </button>
              </div>

              {error && (
                <p
                  id="newsletter-error"
                  className="text-red-600 dark:text-red-400 text-xs mt-2 text-left sm:text-center font-medium"
                >
                  {error}
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default NewsletterSection;
