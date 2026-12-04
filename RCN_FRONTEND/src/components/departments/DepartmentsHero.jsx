import { Link } from 'react-router-dom';

const DepartmentsHero = ({
  eyebrow = 'Ministry Arms',
  title = 'Serving the Body of Christ',
  subtitle = 'Every joint supplies. Our departments are the functional arms through which we serve the saints and fulfill the mandate of the Lord in Lagos.',
  breadcrumb = ['Home', 'Departments'],
}) => {
  return (
    <div
      className="relative pt-24 pb-20 md:pt-32 md:pb-28 bg-[#14213D] text-white overflow-hidden"
      style={{
        backgroundImage: 'url(/community-bg.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Dark Navy Overlay */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#14213D]/90 via-[#14213D]/85 to-[#14213D]/95"
        aria-hidden="true"
      />

      <div className="container-custom relative z-10 text-center max-w-3xl mx-auto px-4">
        {/* Breadcrumb */}
        {breadcrumb && breadcrumb.length > 0 && (
          <nav className="mb-5" aria-label="Breadcrumb">
            <ol className="flex items-center justify-center gap-2 text-xs md:text-sm text-white/60">
              {breadcrumb.map((crumb, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  {idx > 0 && <span className="text-white/40">/</span>}
                  {idx === breadcrumb.length - 1 ? (
                    <span className="text-[#D4A84F] font-medium" aria-current="page">
                      {crumb}
                    </span>
                  ) : (
                    <Link
                      to={idx === 0 ? '/' : '#'}
                      className="hover:text-white transition-colors"
                    >
                      {crumb}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}

        {/* Small Label / Eyebrow */}
        {eyebrow && (
          <p className="text-[#D4A84F] text-xs md:text-sm font-semibold uppercase tracking-[0.25em] mb-4">
            {eyebrow}
          </p>
        )}

        {/* Heading */}
        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-5 tracking-tight">
          {title}
        </h1>

        {/* Subtext */}
        {subtitle && (
          <p className="text-white/80 text-base md:text-lg leading-relaxed max-w-2xl mx-auto">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
};

export default DepartmentsHero;
