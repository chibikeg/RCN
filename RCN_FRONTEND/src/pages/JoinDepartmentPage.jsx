import { useState, useMemo } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  AlertCircle,
  Send,
  ArrowLeft,
  Clock,
} from 'lucide-react';
import PublicLayout from '../components/layout/PublicLayout';
import { LoadingScreen } from '../components/ui';
import { DEPARTMENTS } from '../constants/departments';
import { getDepartmentStorageKey } from './DepartmentsPage';
import { useAuth } from '../context/AuthContext';
import { contactAPI } from '../services/api';

/**
 * Read saved department memberships / requests from localStorage.
 * Reuses getDepartmentStorageKey so the member dashboard stays in sync.
 */
const readSavedDepartments = (userId) => {
  try {
    const raw = localStorage.getItem(getDepartmentStorageKey(userId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

/**
 * Check whether a department is already joined or requested by the member.
 */
const hasExistingRequest = (savedItems, department) => {
  if (!department) return false;
  return savedItems.some((item) => {
    if (typeof item === 'string') {
      return item === department.id || item.toLowerCase() === department.name.toLowerCase();
    }
    if (item && typeof item === 'object') {
      return (
        item.id === department.id ||
        item.departmentId === department.id ||
        (item.name && item.name.toLowerCase() === department.name.toLowerCase()) ||
        (item.departmentName && item.departmentName.toLowerCase() === department.name.toLowerCase())
      );
    }
    return false;
  });
};

/**
 * Submit handler — POSTs to the backend /api/v1/contact/department-joins endpoint.
 * Falls back to localStorage when the API is unreachable (development mode).
 */
async function submitDepartmentRequest({ userId, department, phone, reason, name, email }) {
  const storageKey = getDepartmentStorageKey(userId);
  const existing = readSavedDepartments(userId);

  if (hasExistingRequest(existing, department)) {
    const err = new Error('You have already requested to join this department');
    err.code = 'DUPLICATE_REQUEST';
    throw err;
  }

  let serverResponse;
  try {
    const res = await contactAPI.submitDepartmentJoin({
      name,
      email,
      phone,
      departmentId: department.id,
      departmentName: department.name,
      reason,
    });
    serverResponse = res.data?.data;
  } catch (err) {
    // 409 from backend means duplicate — surface it
    if (err.response?.status === 409) {
      const dupErr = new Error(err.response.data?.message || 'You have already requested to join this department');
      dupErr.code = 'DUPLICATE_REQUEST';
      throw dupErr;
    }
    // Network failure — fall through to localStorage fallback below
  }

  const newRequest = {
    id: department.id,
    name: department.name,
    status: 'Pending',
    phone: phone.trim(),
    reason: reason.trim(),
    requestedAt: new Date().toISOString(),
    ...(serverResponse ? { serverId: serverResponse.id } : {}),
  };

  try {
    localStorage.setItem(storageKey, JSON.stringify([...existing, newRequest]));
  } catch {
    // Storage full — the server copy (if any) is what matters
  }
  return newRequest;
}

const JoinDepartmentPage = () => {
  const { user, isAuthenticated, loading } = useAuth();
  const [searchParams] = useSearchParams();
  const deptParam = searchParams.get('dept') || '';

  const matchedDept = useMemo(() => {
    if (!deptParam) return null;
    const target = deptParam.trim().toLowerCase();
    return (
      DEPARTMENTS.find(
        (d) => d.name.toLowerCase() === target || d.id.toLowerCase() === target
      ) || null
    );
  }, [deptParam]);

  const [userSelectedDeptId, setUserSelectedDeptId] = useState(null);
  const [phoneInput, setPhoneInput] = useState(null);
  const [reason, setReason] = useState('');
  const [refreshTick, setRefreshTick] = useState(0);
  const [fieldError, setFieldError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedDeptName, setSubmittedDeptName] = useState('');

  const selectedDeptId = userSelectedDeptId ?? (matchedDept?.id || '');
  const phone = phoneInput ?? (user?.profile?.phone || '');
  const savedEntries = useMemo(
    () => readSavedDepartments(user?.id),
    // refreshTick intentionally forces re-reading after submit
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user?.id, refreshTick]
  );

  // Wait for session hydration before deciding redirect
  if (loading) {
    return (
      <PublicLayout>
        <div className="pt-28 pb-20">
          <LoadingScreen message="Checking session..." />
        </div>
      </PublicLayout>
    );
  }

  // Logged-out visitors are redirected to Create Account preserving ?dept=
  if (!isAuthenticated) {
    const registerUrl = deptParam
      ? `/register?dept=${encodeURIComponent(deptParam)}`
      : '/register';
    return <Navigate to={registerUrl} replace />;
  }

  const fullName =
    [user?.profile?.firstName, user?.profile?.lastName].filter(Boolean).join(' ') ||
    user?.email ||
    '';
  const email = user?.email || '';

  const selectedDept = DEPARTMENTS.find((d) => d.id === selectedDeptId) || null;
  const alreadyRequested = hasExistingRequest(savedEntries, selectedDept);
  const headingText = selectedDept
    ? `Join ${selectedDept.name} Department`
    : 'Join a Department';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldError('');

    if (!selectedDept) {
      setFieldError('Please select a department to join.');
      return;
    }

    if (alreadyRequested) {
      setFieldError('You have already requested to join this department');
      return;
    }

    if (phone.trim() && !/^[+\d\s()-]{7,20}$/.test(phone.trim())) {
      setFieldError('Please enter a valid phone number.');
      return;
    }

    setIsSubmitting(true);
    try {
      await submitDepartmentRequest({
        userId: user?.id,
        department: selectedDept,
        phone,
        reason,
        name: fullName,
        email,
      });
      setRefreshTick((t) => t + 1);
      setSubmittedDeptName(selectedDept.name);
      setReason('');
    } catch (err) {
      setFieldError(err.message || 'Unable to submit your request right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      {/* Top Banner */}
      <div className="relative pt-28 pb-14 md:pt-32 md:pb-16 bg-primary-gradient text-white">
        <div className="container-custom max-w-3xl mx-auto px-4 text-center">
          <nav className="mb-4 text-xs md:text-sm text-white/60" aria-label="Breadcrumb">
            <ol className="flex items-center justify-center gap-2">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link to="/departments" className="hover:text-white transition-colors">
                  Departments
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-[#D4A84F] font-medium" aria-current="page">
                Join Department
              </li>
            </ol>
          </nav>

          <p className="text-[#D4A84F] text-xs font-semibold uppercase tracking-[0.2em] mb-3">
            Service Application
          </p>
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight">
            {headingText}
          </h1>
        </div>
      </div>

      {/* Form Section */}
      <section className="section-padding bg-[#FAF8F2] dark:bg-[#0D1527] transition-colors">
        <div className="container-custom max-w-2xl mx-auto px-4">
          <div className="mb-6">
            <Link
              to="/departments"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#14213D] dark:text-white/80 hover:text-[#D4A84F] dark:hover:text-[#D4A84F] transition-colors focus:outline-none focus:underline"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to All Departments</span>
            </Link>
          </div>

          <div className="bg-white dark:bg-[#141F36] rounded-3xl border border-[rgba(20,33,61,0.08)] dark:border-white/10 p-6 sm:p-8 md:p-10 shadow-sm transition-colors">
            {submittedDeptName ? (
              <div
                className="py-8 text-center space-y-4 animate-fade-in"
                role="status"
                aria-live="polite"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-sm">
                  <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
                </div>
                <h2 className="font-display text-2xl font-bold text-[#14213D] dark:text-white">
                  Request Submitted
                </h2>
                <p className="text-sm sm:text-base text-[#6B7280] dark:text-[#D1D5DB] max-w-md mx-auto leading-relaxed">
                  Your request to join {submittedDeptName} has been received.
                </p>
                <div className="pt-4 flex flex-wrap justify-center gap-3">
                  <Link
                    to="/dashboard"
                    className="bg-[#D4A84F] text-[#14213D] hover:bg-[#E0BA68] px-6 py-3 rounded-full font-semibold text-sm transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-[#D4A84F]"
                  >
                    Go to Dashboard
                  </Link>
                  <Link
                    to="/departments"
                    className="px-6 py-3 rounded-full font-semibold text-sm border border-[rgba(20,33,61,0.15)] dark:border-white/15 text-[#14213D] dark:text-white hover:border-[#D4A84F] hover:text-[#D4A84F] transition-colors"
                  >
                    Browse Departments
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="flex items-center gap-3 pb-4 border-b border-[rgba(20,33,61,0.08)] dark:border-white/10">
                  <div className="w-11 h-11 rounded-xl bg-[#D4A84F]/15 text-[#D4A84F] flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#14213D] dark:text-white">
                      Member Details
                    </h2>
                    <p className="text-xs text-[#6B7280] dark:text-gray-400">
                      Confirm your details and submit your request to serve.
                    </p>
                  </div>
                </div>

                {/* Duplicate Request Notice */}
                {alreadyRequested && (
                  <div
                    role="alert"
                    className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 flex items-start gap-3 text-sm text-amber-800 dark:text-amber-300"
                  >
                    <Clock className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold">
                        You have already requested to join this department
                      </p>
                      <p className="text-xs mt-1 opacity-90">
                        You can view your department status under &ldquo;My Departments&rdquo; on your{' '}
                        <Link to="/dashboard" className="underline font-semibold">
                          dashboard
                        </Link>
                        .
                      </p>
                    </div>
                  </div>
                )}

                {/* Validation / Error Alert */}
                {fieldError && !alreadyRequested && (
                  <div
                    role="alert"
                    className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/60 flex items-center gap-3 text-sm text-red-700 dark:text-red-400"
                  >
                    <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>{fieldError}</span>
                  </div>
                )}

                {/* Full Name & Email (Read-only) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="join-full-name"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#14213D] dark:text-white mb-2"
                    >
                      Full Name
                    </label>
                    <input
                      id="join-full-name"
                      type="text"
                      value={fullName}
                      readOnly
                      aria-readonly="true"
                      className="w-full px-4 py-3 rounded-xl bg-gray-100 dark:bg-[#0D1527]/80 border border-gray-200 dark:border-white/10 text-sm text-[#6B7280] dark:text-gray-300 cursor-not-allowed focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="join-email"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#14213D] dark:text-white mb-2"
                    >
                      Email Address
                    </label>
                    <input
                      id="join-email"
                      type="email"
                      value={email}
                      readOnly
                      aria-readonly="true"
                      className="w-full px-4 py-3 rounded-xl bg-gray-100 dark:bg-[#0D1527]/80 border border-gray-200 dark:border-white/10 text-sm text-[#6B7280] dark:text-gray-300 cursor-not-allowed focus:outline-none"
                    />
                  </div>
                </div>

                {/* Department Select */}
                <div>
                  <label
                    htmlFor="join-department"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#14213D] dark:text-white mb-2"
                  >
                    Department <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="join-department"
                    value={selectedDeptId}
                    onChange={(e) => {
                      setUserSelectedDeptId(e.target.value);
                      setFieldError('');
                    }}
                    required
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF8F2] dark:bg-[#0D1527] border border-gray-200 dark:border-white/10 text-sm text-[#252525] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D4A84F] focus:border-transparent transition-all"
                  >
                    <option value="">Select a department...</option>
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Phone Number (Optional) */}
                <div>
                  <label
                    htmlFor="join-phone"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#14213D] dark:text-white mb-2"
                  >
                    Phone Number{' '}
                    <span className="text-gray-400 font-normal normal-case">(optional)</span>
                  </label>
                  <input
                    id="join-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhoneInput(e.target.value);
                      if (fieldError) setFieldError('');
                    }}
                    placeholder="+234 800 000 0000"
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF8F2] dark:bg-[#0D1527] border border-gray-200 dark:border-white/10 text-sm text-[#252525] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#D4A84F] focus:border-transparent transition-all"
                  />
                </div>

                {/* Why do you want to join? (Optional) */}
                <div>
                  <label
                    htmlFor="join-reason"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#14213D] dark:text-white mb-2"
                  >
                    Why do you want to join?{' '}
                    <span className="text-gray-400 font-normal normal-case">(optional)</span>
                  </label>
                  <textarea
                    id="join-reason"
                    rows={4}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Share a brief note about your interest or experience..."
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF8F2] dark:bg-[#0D1527] border border-gray-200 dark:border-white/10 text-sm text-[#252525] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#D4A84F] focus:border-transparent transition-all resize-y"
                  />
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting || alreadyRequested}
                    className="w-full h-12 bg-[#D4A84F] text-[#14213D] hover:bg-[#E0BA68] rounded-xl font-bold text-base transition-all duration-200 shadow-md shadow-[#D4A84F]/20 flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#D4A84F] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>{isSubmitting ? 'Sending...' : 'Submit Request'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default JoinDepartmentPage;
