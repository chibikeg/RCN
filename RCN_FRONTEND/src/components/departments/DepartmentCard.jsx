import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  UserCheck,
  Sparkles,
  UserPlus,
  HeartPulse,
  Heart,
  Users,
  Sliders,
  Music,
  Flame,
  Megaphone,
  Shield,
  Building2,
  Smile,
  Maximize2,
  Minimize2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

const ICON_MAP = {
  UserCheck,
  Sparkles,
  UserPlus,
  HeartPulse,
  Heart,
  Users,
  Sliders,
  Music,
  Flame,
  Megaphone,
  Shield,
  Building2,
  Smile,
};

const DepartmentCard = ({ department }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { isAuthenticated } = useAuth();
  const IconComponent = ICON_MAP[department.icon] || Users;
  const isLongDescription = (department.description?.length || 0) > 220;
  const joinPath = isAuthenticated
    ? `/join-department?dept=${encodeURIComponent(department.name)}`
    : `/register?dept=${encodeURIComponent(department.name)}`;

  return (
    <div
      className="bg-white dark:bg-[#141F36] rounded-2xl border border-[rgba(20,33,61,0.08)] dark:border-white/10 p-6 sm:p-7 shadow-sm hover:shadow-md hover:border-[#D4A84F]/40 dark:hover:border-[#D4A84F]/40 transition-all duration-300 flex flex-col justify-between group relative"
    >
      {/* Top Bar: Icon & Expand Button */}
      <div>
        <div className="flex items-start justify-between mb-5">
          <div className="w-12 h-12 rounded-xl bg-[#D4A84F]/10 dark:bg-[#D4A84F]/15 text-[#14213D] dark:text-[#D4A84F] flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
            <IconComponent className="w-6 h-6" aria-hidden="true" />
          </div>

          {isLongDescription && (
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              aria-expanded={isExpanded}
              aria-label={`${isExpanded ? 'Collapse' : 'Expand'} full description of ${department.name}`}
              title={isExpanded ? 'Show less' : 'Read full description'}
              className="w-11 h-11 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center border border-[rgba(20,33,61,0.1)] dark:border-white/10 text-gray-400 hover:text-[#D4A84F] hover:bg-[#D4A84F]/10 dark:hover:bg-white/5 transition-colors focus:outline-none focus:ring-2 focus:ring-[#D4A84F]"
            >
              {isExpanded ? (
                <Minimize2 className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Maximize2 className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          )}
        </div>

        {/* Department Name */}
        <h3 className="font-display text-xl font-bold text-[#14213D] dark:text-white mb-3 group-hover:text-[#D4A84F] transition-colors pr-6">
          {department.name}
        </h3>

        {/* Department Description with Expand/Collapse */}
        <div className="text-sm leading-relaxed text-[#6B7280] dark:text-[#D1D5DB]">
          <p className={isExpanded ? 'whitespace-pre-line' : 'line-clamp-4'}>
            {department.description}
          </p>

          {isLongDescription && (
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              aria-expanded={isExpanded}
              className="mt-2 min-h-[44px] sm:min-h-0 py-1.5 text-xs font-semibold text-[#D4A84F] hover:text-[#E0BA68] inline-flex items-center gap-1 focus:outline-none focus:underline cursor-pointer"
            >
              <span>{isExpanded ? 'Show less' : 'Read more'}</span>
              {isExpanded ? (
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Card Action Link */}
      <div className="pt-4 mt-5 border-t border-[rgba(20,33,61,0.06)] dark:border-white/10">
        <Link
          to={joinPath}
          className="min-h-[44px] sm:min-h-0 text-xs font-bold uppercase tracking-widest text-[#D4A84F] hover:text-[#E0BA68] inline-flex items-center gap-1.5 transition-colors group/link focus:outline-none focus:ring-2 focus:ring-[#D4A84F] rounded py-2 px-1"
        >
          <span>Join Dept</span>
          <span
            className="transition-transform duration-200 group-hover/link:translate-x-1"
            aria-hidden="true"
          >
            →
          </span>
        </Link>
      </div>
    </div>
  );
};

export default DepartmentCard;
