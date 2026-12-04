import {
  Music,
  Flame,
  Globe2,
  Users,
  Radio,
  Sparkles,
  UserCheck,
  UserPlus,
  HeartPulse,
  Heart,
  Sliders,
  Megaphone,
  Shield,
  Building2,
  Smile,
} from 'lucide-react';
import PublicLayout from '../components/layout/PublicLayout';
import DepartmentsHero from '../components/departments/DepartmentsHero';
import DepartmentCard from '../components/departments/DepartmentCard';
import CTASection from '../components/departments/CTASection';
import NewsletterSection from '../components/departments/NewsletterSection';
import { DEPARTMENTS } from '../constants/departments';

// Shared helper preserved for member dashboard and joined storage compatibility
export const getDepartmentStorageKey = (userId) =>
  userId ? `rcn_joined_departments_${userId}` : 'rcn_joined_departments_guest';

// Preserved icon mapping for dashboard widgets
export const DEPARTMENT_ICONS = {
  'dep-001': Music,
  'dep-002': Flame,
  'dep-003': Globe2,
  'dep-004': Users,
  'dep-005': Radio,
  'dep-006': Sparkles,
  protocol: UserCheck,
  'sanctuary-keepers': Sparkles,
  'follow-up': UserPlus,
  medical: HeartPulse,
  welfare: Heart,
  ushering: Users,
  technical: Sliders,
  'sweet-psalmist': Music,
  'prayer-cell': Flame,
  'media-publicity': Megaphone,
  'logistics-security': Shield,
  facility: Building2,
  children: Smile,
};

const DepartmentsPage = () => {
  return (
    <PublicLayout>
      {/* 1. Hero Section */}
      <DepartmentsHero
        eyebrow="Ministry Arms"
        title="Serving the Body of Christ"
        subtitle="Every joint supplies. Our departments are the functional arms through which we serve the saints and fulfill the mandate of the Lord in Lagos."
        breadcrumb={['Home', 'Departments']}
      />

      {/* 2. Departments Grid */}
      <section
        className="section-padding bg-[#FAF8F2] dark:bg-[#0D1527] transition-colors"
        aria-labelledby="departments-list-heading"
      >
        <div className="container-custom">
          <h2 id="departments-list-heading" className="sr-only">
            List of Ministry Departments
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {DEPARTMENTS.map((dept) => (
              <DepartmentCard key={dept.id} department={dept} />
            ))}
          </div>
        </div>
      </section>

      {/* 3. CTA Section */}
      <CTASection />

      {/* 4. Newsletter Section */}
      <NewsletterSection />
    </PublicLayout>
  );
};

export default DepartmentsPage;
