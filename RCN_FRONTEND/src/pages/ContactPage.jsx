import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  MapPin,
  Mail,
  Phone,
  HeartHandshake,
  Send,
  CheckCircle2,
  AlertCircle,
  Building2,
} from 'lucide-react';
import PublicLayout from '../components/layout/PublicLayout';
import { contactAPI } from '../services/api';

const ContactPage = () => {
  const [searchParams] = useSearchParams();
  const deptParam = searchParams.get('dept');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If ?dept=<name> is provided, prefill the subject
  useEffect(() => {
    if (deptParam) {
      setFormData((prev) => ({
        ...prev,
        subject: `Join ${deptParam} Department`,
        message: prev.message || `Hello, I am interested in joining the ${deptParam} department at RCN. Please let me know the requirements and next steps.`,
      }));
    }
  }, [deptParam]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Please enter your full name.';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Please enter your email address.';
    } else if (!/\S+@\S+\.\S+/.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }
    if (!formData.subject.trim()) {
      newErrors.subject = 'Please enter a subject.';
    }
    if (!formData.message.trim()) {
      newErrors.message = 'Please enter your message.';
    }
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formErrors = validate();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await contactAPI.submitContactMessage({
        name: formData.name,
        email: formData.email,
        subject: formData.subject,
        message: formData.message,
      });
      setIsSubmitted(true);
    } catch (err) {
      setErrors({
        submit: err.response?.data?.message || 'Failed to send your message. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      name: '',
      email: '',
      subject: deptParam ? `Join ${deptParam} Department` : '',
      message: '',
    });
    setErrors({});
    setIsSubmitted(false);
  };

  return (
    <PublicLayout>
      {/* ── 1. Page Hero Banner ── */}
      <div
        className="relative pt-24 pb-16 sm:pt-28 sm:pb-20 md:pt-32 md:pb-28 bg-[#14213D] text-white overflow-hidden"
        style={{
          backgroundImage: 'url(/community-bg.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#14213D]/90 via-[#14213D]/85 to-[#14213D]/95"
          aria-hidden="true"
        />

        <div className="container-custom relative z-10 text-center max-w-3xl mx-auto px-4">
          <nav className="mb-5" aria-label="Breadcrumb">
            <ol className="flex items-center justify-center gap-2 text-xs md:text-sm text-white/60">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li className="text-white/40">/</li>
              <li className="text-[#D4A84F] font-medium" aria-current="page">
                Contact
              </li>
            </ol>
          </nav>

          <p className="text-[#D4A84F] text-xs md:text-sm font-semibold uppercase tracking-[0.25em] mb-4">
            Get in Touch
          </p>

          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-5 tracking-tight">
            We'd Love to Hear From You
          </h1>

          <p className="text-white/80 text-base md:text-lg leading-relaxed max-w-2xl mx-auto">
            Whether you have a question about our meetings, need prayer, or want to partner with us, our team is ready to respond.
          </p>
        </div>
      </div>

      {/* ── 2. Contact Information & Form Section ── */}
      <section className="section-padding bg-[#FAF8F2] dark:bg-[#0D1527] transition-colors">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            
            {/* ── Left Side: Contact Information Cards (5 cols) ── */}
            <div className="lg:col-span-5 space-y-5">
              
              {/* Card 1: Our Location */}
              <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-[rgba(20,33,61,0.08)] dark:border-white/10 p-6 sm:p-7 shadow-sm transition-all">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#D4A84F]/10 dark:bg-[#D4A84F]/15 text-[#D4A84F] flex items-center justify-center shrink-0">
                    <MapPin className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#14213D] dark:text-white mb-2">
                      Our Location
                    </h2>
                    <p className="text-sm leading-relaxed text-[#6B7280] dark:text-[#D1D5DB]">
                      The Remnant Christian Network Lagos, 34 Budland Street, Grammar School Bustop Ojodu, Lagos
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 2: Email Address */}
              <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-[rgba(20,33,61,0.08)] dark:border-white/10 p-6 sm:p-7 shadow-sm transition-all">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#D4A84F]/10 dark:bg-[#D4A84F]/15 text-[#D4A84F] flex items-center justify-center shrink-0">
                    <Mail className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#14213D] dark:text-white mb-2">
                      Email Address
                    </h2>
                    <div className="space-y-1 text-sm text-[#6B7280] dark:text-[#D1D5DB]">
                      <p>
                        <a
                          href="mailto:info@rcnlagos.org"
                          className="inline-flex items-center min-h-[44px] sm:min-h-0 py-1 break-all hover:text-[#D4A84F] transition-colors focus:outline-none focus:underline"
                        >
                          info@rcnlagos.org
                        </a>
                      </p>
                      <p>
                        <a
                          href="mailto:inforcnlagos@gmail.com"
                          className="inline-flex items-center min-h-[44px] sm:min-h-0 py-1 break-all hover:text-[#D4A84F] transition-colors focus:outline-none focus:underline"
                        >
                          inforcnlagos@gmail.com
                        </a>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 3: Phone Lines */}
              <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-[rgba(20,33,61,0.08)] dark:border-white/10 p-6 sm:p-7 shadow-sm transition-all">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#D4A84F]/10 dark:bg-[#D4A84F]/15 text-[#D4A84F] flex items-center justify-center shrink-0">
                    <Phone className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#14213D] dark:text-white mb-2">
                      Phone Lines
                    </h2>
                    <div className="space-y-1 text-sm text-[#6B7280] dark:text-[#D1D5DB]">
                      <p>
                        <a
                          href="tel:+2348123456789"
                          className="inline-flex items-center min-h-[44px] sm:min-h-0 py-1 hover:text-[#D4A84F] transition-colors focus:outline-none focus:underline"
                        >
                          +234 812 345 6789
                        </a>
                      </p>
                      <p>
                        <a
                          href="tel:+2349012345678"
                          className="inline-flex items-center min-h-[44px] sm:min-h-0 py-1 hover:text-[#D4A84F] transition-colors focus:outline-none focus:underline"
                        >
                          +234 901 234 5678
                        </a>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 4: Prayer & Counseling Note */}
              <div className="bg-[#D4A84F]/10 dark:bg-[#D4A84F]/15 border border-[#D4A84F]/30 rounded-2xl p-6 sm:p-7 transition-all">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#D4A84F] text-[#14213D] flex items-center justify-center shrink-0 shadow-sm">
                    <HeartHandshake className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#14213D] dark:text-white mb-2">
                      Prayer &amp; Counseling
                    </h2>
                    <p className="text-sm leading-relaxed text-[#6B7280] dark:text-[#FAF8F2]/90">
                      If you require urgent spiritual attention or prayer, please don't hesitate to call our dedicated counseling lines active 24/7.
                    </p>
                  </div>
                </div>
              </div>

            </div>

            {/* ── Right Side: "Send us a Message" Form (7 cols) ── */}
            <div className="lg:col-span-7">
              <div className="bg-white dark:bg-[#141F36] rounded-3xl border border-[rgba(20,33,61,0.08)] dark:border-white/10 p-5 sm:p-8 md:p-10 shadow-sm transition-all">
                
                <h2 className="font-display text-2xl md:text-3xl font-bold text-[#14213D] dark:text-white mb-2">
                  Send us a Message
                </h2>
                <p className="text-sm text-[#6B7280] dark:text-[#D1D5DB] mb-6">
                  Fill out the form below and we'll get back to you within 24 hours.
                </p>

                {/* Optional pill showing department interest if prefilled */}
                {deptParam && (
                  <div className="mb-6 px-4 py-2.5 rounded-xl bg-[#D4A84F]/10 dark:bg-[#D4A84F]/15 border border-[#D4A84F]/30 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#14213D] dark:text-[#FAF8F2]">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#D4A84F]" aria-hidden="true" />
                      <span>
                        Applying to join: <strong className="text-[#D4A84F]">{deptParam}</strong> Department
                      </span>
                    </div>
                    <Link
                      to="/departments"
                      className="text-[11px] uppercase tracking-wider text-[#D4A84F] hover:underline"
                    >
                      Change Dept
                    </Link>
                  </div>
                )}

                {isSubmitted ? (
                  <div
                    className="py-10 text-center space-y-4 animate-fade-in"
                    role="status"
                    aria-live="polite"
                  >
                    <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-sm">
                      <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#14213D] dark:text-white">
                      Message Sent Successfully!
                    </h3>
                    <p className="text-sm text-[#6B7280] dark:text-[#D1D5DB] max-w-md mx-auto leading-relaxed">
                      Thank you, <strong className="text-[#14213D] dark:text-white">{formData.name}</strong>. We have received your message regarding{' '}
                      <strong className="text-[#D4A84F]">&ldquo;{formData.subject}&rdquo;</strong> and our team will get back to you within 24 hours.
                    </p>
                    <div className="pt-4">
                      <button
                        type="button"
                        onClick={handleReset}
                        className="bg-[#D4A84F] text-[#14213D] hover:bg-[#E0BA68] px-6 py-2.5 rounded-full font-semibold text-sm transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-[#D4A84F] cursor-pointer"
                      >
                        Send Another Message
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    {/* Full Name & Email Address */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-semibold uppercase tracking-wider text-[#14213D] dark:text-white mb-2"
                        >
                          Full Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="contact-name"
                          name="name"
                          type="text"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="John Doe"
                          aria-invalid={errors.name ? 'true' : 'false'}
                          aria-describedby={errors.name ? 'contact-name-error' : undefined}
                          className={`w-full px-4 py-3 rounded-xl bg-[#FAF8F2] dark:bg-[#0D1527] border text-sm text-[#252525] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#D4A84F] focus:border-transparent transition-all ${
                            errors.name
                              ? 'border-red-400 dark:border-red-500'
                              : 'border-gray-200 dark:border-white/10'
                          }`}
                        />
                        {errors.name && (
                          <p
                            id="contact-name-error"
                            className="mt-1.5 text-xs text-red-600 dark:text-red-400 flex items-center gap-1 font-medium"
                          >
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{errors.name}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-semibold uppercase tracking-wider text-[#14213D] dark:text-white mb-2"
                        >
                          Email Address <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="contact-email"
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="john@example.com"
                          aria-invalid={errors.email ? 'true' : 'false'}
                          aria-describedby={errors.email ? 'contact-email-error' : undefined}
                          className={`w-full px-4 py-3 rounded-xl bg-[#FAF8F2] dark:bg-[#0D1527] border text-sm text-[#252525] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#D4A84F] focus:border-transparent transition-all ${
                            errors.email
                              ? 'border-red-400 dark:border-red-500'
                              : 'border-gray-200 dark:border-white/10'
                          }`}
                        />
                        {errors.email && (
                          <p
                            id="contact-email-error"
                            className="mt-1.5 text-xs text-red-600 dark:text-red-400 flex items-center gap-1 font-medium"
                          >
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{errors.email}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Subject */}
                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#14213D] dark:text-white mb-2"
                      >
                        Subject <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="contact-subject"
                        name="subject"
                        type="text"
                        value={formData.subject}
                        onChange={handleChange}
                        placeholder="What is this regarding?"
                        aria-invalid={errors.subject ? 'true' : 'false'}
                        aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                        className={`w-full px-4 py-3 rounded-xl bg-[#FAF8F2] dark:bg-[#0D1527] border text-sm text-[#252525] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#D4A84F] focus:border-transparent transition-all ${
                          errors.subject
                            ? 'border-red-400 dark:border-red-500'
                            : 'border-gray-200 dark:border-white/10'
                        }`}
                      />
                      {errors.subject && (
                        <p
                          id="contact-subject-error"
                          className="mt-1.5 text-xs text-red-600 dark:text-red-400 flex items-center gap-1 font-medium"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.subject}</span>
                        </p>
                      )}
                    </div>

                    {/* Message */}
                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#14213D] dark:text-white mb-2"
                      >
                        Your Message <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        id="contact-message"
                        name="message"
                        rows={5}
                        value={formData.message}
                        onChange={handleChange}
                        placeholder="Write your message here..."
                        aria-invalid={errors.message ? 'true' : 'false'}
                        aria-describedby={errors.message ? 'contact-message-error' : undefined}
                        className={`w-full px-4 py-3 rounded-xl bg-[#FAF8F2] dark:bg-[#0D1527] border text-sm text-[#252525] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#D4A84F] focus:border-transparent transition-all resize-y ${
                          errors.message
                            ? 'border-red-400 dark:border-red-500'
                            : 'border-gray-200 dark:border-white/10'
                        }`}
                      />
                      {errors.message && (
                        <p
                          id="contact-message-error"
                          className="mt-1.5 text-xs text-red-600 dark:text-red-400 flex items-center gap-1 font-medium"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.message}</span>
                        </p>
                      )}
                    </div>

                    {/* Submit Button */}
                    <div className="pt-2">
                      {errors.submit && (
                        <p className="mb-3 text-xs text-red-600 dark:text-red-400 flex items-center gap-1 font-medium">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.submit}</span>
                        </p>
                      )}
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full h-12 bg-[#D4A84F] text-[#14213D] hover:bg-[#E0BA68] rounded-xl font-bold text-base transition-all duration-200 shadow-md shadow-[#D4A84F]/20 flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#D4A84F] disabled:opacity-50 cursor-pointer"
                      >
                        <Send className="w-4 h-4" aria-hidden="true" />
                        <span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
                      </button>
                    </div>
                  </form>
                )}

              </div>
            </div>

          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default ContactPage;
