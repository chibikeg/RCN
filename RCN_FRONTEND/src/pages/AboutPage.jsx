import { Heart, Globe, BookOpen, Users, Eye, Target, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import PublicLayout from '../components/layout/PublicLayout';
import { SectionHeader } from '../components/ui';
import AboutHero from '../components/about/AboutHero';
import ValueCard from '../components/about/ValueCard';
import Gallery from '../components/about/Gallery';

const coreValues = [
  {
    icon: Heart,
    title: 'Non-Denominational',
    description:
      'An interdenominational and non-denominational movement of believers — not a denomination, committed to the Christian faith.',
  },
  {
    icon: BookOpen,
    title: 'Word-Centred',
    description:
      'Committed to the apostolic heritage of the Christian faith and restoring the apostolic order seen in the days of the first generation of apostles of Jesus Christ.',
  },
  {
    icon: Globe,
    title: 'International Reach',
    description:
      'An international ministry to the body of Christ, heralding the coming of the Lord Jesus Christ in this end of the age.',
  },
  {
    icon: Users,
    title: 'Kingdom-Focused',
    description:
      'Seeking only to see the coming of the King and His Kingdom until His reality is furnished in the hearts of the sons of men.',
  },
];

const AboutPage = () => (
  <PublicLayout>
    {/* 1. Hero with existing identity text and photo collage */}
    <AboutHero />

    {/* 2. Vision & Mission */}
    <section
      className="section-padding bg-[#FAF8F2] dark:bg-[#101A30] border-y border-[rgba(20,33,61,0.06)] dark:border-white/10 transition-colors"
      aria-label="Vision and Mission"
    >
      <div className="container-custom">
        <SectionHeader
          eyebrow="Direction"
          title="Vision & Mission"
          className="mb-12"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {/* Vision Card */}
          <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-[rgba(20,33,61,0.08)] dark:border-white/10 p-6 sm:p-8 shadow-sm transition-colors">
            <div className="flex items-center justify-between gap-3 mb-5">
              <div className="w-12 h-12 rounded-xl bg-[#D4A84F]/15 text-[#14213D] dark:text-[#D4A84F] flex items-center justify-center shrink-0">
                <Eye className="w-6 h-6" aria-hidden="true" />
              </div>
              <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#D4A84F]/15 text-[#D4A84F]">
                Placeholder
              </span>
            </div>
            <h3 className="font-display text-xl font-bold text-[#14213D] dark:text-white mb-3">
              Vision
            </h3>
            <p className="text-sm sm:text-base text-[#6B7280] dark:text-[#D1D5DB] italic border border-dashed border-[rgba(20,33,61,0.2)] dark:border-white/20 rounded-xl p-4 bg-[#FAF8F2]/60 dark:bg-[#0D1527]/50">
              Add vision here
            </p>
          </div>

          {/* Mission Card */}
          <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-[rgba(20,33,61,0.08)] dark:border-white/10 p-6 sm:p-8 shadow-sm transition-colors">
            <div className="flex items-center justify-between gap-3 mb-5">
              <div className="w-12 h-12 rounded-xl bg-[#D4A84F]/15 text-[#14213D] dark:text-[#D4A84F] flex items-center justify-center shrink-0">
                <Target className="w-6 h-6" aria-hidden="true" />
              </div>
              <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#D4A84F]/15 text-[#D4A84F]">
                Placeholder
              </span>
            </div>
            <h3 className="font-display text-xl font-bold text-[#14213D] dark:text-white mb-3">
              Mission
            </h3>
            <p className="text-sm sm:text-base text-[#6B7280] dark:text-[#D1D5DB] italic border border-dashed border-[rgba(20,33,61,0.2)] dark:border-white/20 rounded-xl p-4 bg-[#FAF8F2]/60 dark:bg-[#0D1527]/50">
              Add mission here
            </p>
          </div>
        </div>
      </div>
    </section>

    {/* 3. Core Values */}
    <section
      className="section-padding bg-white dark:bg-[#0D1527] transition-colors"
      aria-label="Core Values"
    >
      <div className="container-custom">
        <SectionHeader
          eyebrow="Our Identity"
          title="Core Values"
          className="mb-12"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {coreValues.map((value) => (
            <ValueCard
              key={value.title}
              icon={value.icon}
              title={value.title}
              description={value.description}
            />
          ))}
        </div>
      </div>
    </section>

    {/* 4. Gallery */}
    <Gallery />

    {/* 5. Call to Action */}
    <section
      className="section-padding bg-primary-gradient text-white"
      aria-label="Call to Action"
    >
      <div className="container-custom text-center max-w-xl mx-auto">
        <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-4">
          Ready to Connect?
        </h2>
        <p className="text-white/75 mb-8 leading-relaxed">
          Serve alongside believers or reach out to plan a visit with us.
        </p>
        <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-3 sm:gap-4">
          <Link
            to="/departments"
            className="w-full sm:w-auto min-h-[44px] bg-[#D4A84F] text-[#14213D] hover:bg-[#E0BA68] px-7 py-3.5 rounded-full font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-[#D4A84F]"
          >
            <span>Join a Department</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            to="/contact"
            className="w-full sm:w-auto min-h-[44px] btn-ghost border border-white/30 text-white hover:border-[#D4A84F] hover:text-[#D4A84F] px-7 py-3.5 rounded-full font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-white"
          >
            Visit Us
          </Link>
        </div>
      </div>
    </section>
  </PublicLayout>
);

export default AboutPage;
