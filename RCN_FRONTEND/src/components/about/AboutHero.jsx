import { Link } from 'react-router-dom';
import { Heart, Globe, BookOpen, Users } from 'lucide-react';
import about1 from '../../assets/images/about-1.jpeg';
import about2 from '../../assets/images/about-2.jpeg';
import about3 from '../../assets/images/about-3.jpeg';

const identityBadges = [
  { icon: Heart, label: 'Non-Denominational' },
  { icon: Globe, label: 'International Reach' },
  { icon: BookOpen, label: 'Word-Centred' },
  { icon: Users, label: 'Kingdom-Focused' },
];

const AboutHero = () => {
  return (
    <>
      {/* Top Page Title Banner */}
      <div className="relative pt-28 pb-14 md:pt-36 md:pb-16 bg-primary-gradient text-white">
        <div className="relative container-custom">
          <nav className="mb-3 text-white/60 text-sm" aria-label="Breadcrumb">
            <ol className="flex items-center gap-2">
              <li>
                <Link
                  to="/"
                  className="hover:text-white transition-colors focus:outline-none focus:underline"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-[#D4A84F] font-medium" aria-current="page">
                About
              </li>
            </ol>
          </nav>
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-white">
            About RCN
          </h1>
        </div>
      </div>

      {/* Our Identity & Photo Collage */}
      <section
        className="section-padding bg-white dark:bg-[#0D1527] transition-colors"
        aria-labelledby="our-identity-heading"
      >
        <div className="container-custom grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
          {/* Left: Existing Identity Text & Badges (preserved verbatim) */}
          <div>
            <p className="text-accent text-xs font-semibold uppercase tracking-[0.2em] mb-3">
              Our Identity
            </p>
            <h2
              id="our-identity-heading"
              className="font-display text-3xl md:text-4xl font-bold text-primary dark:text-white mb-5"
            >
              Remnant Christian Network
            </h2>
            <p className="text-[#6B7280] dark:text-[#D1D5DB] leading-relaxed mb-5">
              Remnant Christian Network (RCN) is an interdenominational and non-denominational international
              Ministry to the body of Christ with the mandate of restoring the apostolic order and Christianity
              as was seen in the days of the first generation of apostles of Jesus Christ, and thereby heralding
              the coming of the Lord Jesus Christ in this end of the age.
            </p>
            <p className="text-[#6B7280] dark:text-[#D1D5DB] leading-relaxed mb-8">
              We seek only to see the coming of the King and His Kingdom until His reality is furnished in the
              hearts of the sons of men. We are not a denomination — we are a movement of believers committed
              to the apostolic heritage of the Christian faith.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {identityBadges.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex items-center gap-3 text-sm font-medium text-[#252525] dark:text-[#FAF8F2]"
                >
                  <Icon className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: 3-Photo Collage */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 h-[280px] sm:h-[380px] lg:h-[420px]">
            <div className="rounded-2xl overflow-hidden row-span-2 shadow-xl border border-[rgba(20,33,61,0.08)] dark:border-white/10 bg-[#FAF8F2] dark:bg-[#141F36]">
              <img
                src={about2}
                alt="Members lifting hands in worship during an RCN Build Up Service"
                loading="lazy"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="rounded-2xl overflow-hidden shadow-lg border border-[rgba(20,33,61,0.08)] dark:border-white/10 bg-[#FAF8F2] dark:bg-[#141F36]">
              <img
                src={about1}
                alt="Minister leading prayer with a microphone during an RCN Build Up Service"
                loading="lazy"
                className="w-full h-full object-cover object-[center_18%]"
              />
            </div>
            <div className="rounded-2xl overflow-hidden shadow-lg border border-[rgba(20,33,61,0.08)] dark:border-white/10 bg-[#FAF8F2] dark:bg-[#141F36]">
              <img
                src={about3}
                alt="Believer bowed in prayer with clasped hands at an RCN service"
                loading="lazy"
                className="w-full h-full object-cover object-[center_28%]"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default AboutHero;
