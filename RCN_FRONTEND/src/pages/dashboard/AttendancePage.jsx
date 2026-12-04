import { useState, useEffect } from 'react';
import { CheckCircle2, AlertCircle, Users, TrendingUp, Calendar } from 'lucide-react';
import { Alert, Spinner, SelectField, Badge, LoadingScreen, EmptyState } from '../../components/ui';
import { attendanceAPI, membersAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const AttendancePage = () => {
  const { hasRole } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [serviceType, setServiceType] = useState('SUNDAY_SERVICE');
  const [attendees, setAttendees] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Real members list (paginated fetch)
  const [members, setMembers] = useState([]);
  const [membersLoading, setMembersLoading] = useState(true);
  const [memberTotal, setMemberTotal] = useState(0);

  // Real attendance summary
  const [summary, setSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);

  // Load members on mount
  useEffect(() => {
    setMembersLoading(true);
    membersAPI.getMembers({ limit: 100, status: 'ACTIVE' })
      .then((res) => {
        const items = res.data?.data;
        const total = res.data?.pagination?.total || 0;
        if (Array.isArray(items)) {
          setMembers(items);
          setMemberTotal(total || items.length);
        }
      })
      .catch(() => {})
      .finally(() => setMembersLoading(false));
  }, []);

  // Load attendance summary for PASTOR+
  useEffect(() => {
    if (!hasRole('PASTOR')) return;
    setSummaryLoading(true);
    attendanceAPI.getAttendanceSummary()
      .then((res) => {
        const data = res.data?.data;
        if (data) setSummary(data);
      })
      .catch(() => {})
      .finally(() => setSummaryLoading(false));
  }, [hasRole]);

  const toggleAttendee = (memberId) => {
    setAttendees((prev) => ({ ...prev, [memberId]: !prev[memberId] }));
  };

  const selectedCount = Object.values(attendees).filter(Boolean).length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedCount === 0) {
      setError('Select at least one attendee');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await attendanceAPI.recordBulkAttendance({
        date: selectedDate,
        serviceType,
        memberIds: Object.entries(attendees).filter(([, v]) => v).map(([k]) => k),
      });
      setSuccess(true);
      setAttendees({});
    } catch {
      setError('Failed to record attendance. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const weeklyBreakdown = summary?.weeklyBreakdown || [];
  const avgAttendance = summary?.avgAttendance || 0;
  const totalSessions = summary?.totalSessions || 0;
  const latestCount = weeklyBreakdown.at(-1)?.count || 0;

  return (
    <div className="space-y-6 animate-fade-in max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100 dark:border-white/10">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
            Service Attendance
          </h1>
          <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Record sanctuary attendance rolls and track weekly attendance trends.
          </p>
        </div>
      </div>

      {/* Summary Metrics — PASTOR+ only */}
      {hasRole('PASTOR') && (
        summaryLoading ? (
          <div className="h-24 flex items-center justify-center text-gray-400 text-sm">
            Loading attendance summary...
          </div>
        ) : summary ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {[
              { label: 'Avg. Weekly', value: avgAttendance, icon: TrendingUp, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40' },
              { label: 'Total Sessions', value: totalSessions, icon: Calendar, color: 'text-[#14213D] dark:text-[#FAF8F2] bg-[#14213D]/10 dark:bg-[#14213D]' },
              { label: 'Latest Count', value: latestCount, icon: Users, color: 'text-accent bg-accent/10' },
              { label: 'Active Members', value: memberTotal, icon: Users, color: 'text-[#D4A84F] dark:text-[#E0BA68] bg-[#D4A84F]/15' },
            ].map((s) => (
              <div key={s.label} className="bg-white dark:bg-[#141F36] rounded-2xl border border-gray-100 dark:border-white/10 p-5 shadow-sm">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color} mb-3`}>
                  <s.icon className="w-5 h-5" />
                </div>
                <div className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">{s.value}</div>
                <div className="text-xs text-gray-400 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        ) : null
      )}

      {/* Record Form + Breakdown */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Record Form */}
        <div className="lg:col-span-2 bg-white dark:bg-[#141F36] rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm p-6">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4 text-base md:text-lg">
            Record New Service Attendance
          </h2>

          {success && (
            <Alert type="success" className="mb-4">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Attendance recorded successfully!</span>
            </Alert>
          )}
          {error && (
            <Alert type="error" className="mb-4">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{error}</span>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Service Date
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="input-base"
                />
              </div>
              <SelectField
                label="Service Type"
                name="serviceType"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
              >
                {['SUNDAY_SERVICE', 'MIDWEEK_SERVICE', 'PRAYER_MEETING', 'SPECIAL_SERVICE'].map((t) => (
                  <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>
                ))}
              </SelectField>
            </div>

            {membersLoading ? (
              <div className="py-8 flex items-center justify-center">
                <Spinner size="md" />
              </div>
            ) : members.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No active members found"
                message="Add members to the registry first."
              />
            ) : (
              <>
                {/* Select/Deselect Controls */}
                <div className="flex items-center justify-between py-3 border-y border-gray-100 dark:border-white/10 text-xs">
                  <span className="text-gray-600 dark:text-gray-300 font-medium">
                    {selectedCount} of {members.length} checked
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const allSelected = selectedCount === members.length;
                      const newState = {};
                      if (!allSelected) members.forEach((m) => { newState[m.id] = true; });
                      setAttendees(newState);
                    }}
                    className="text-accent font-semibold hover:underline"
                  >
                    {selectedCount === members.length ? 'Clear All' : 'Select All'}
                  </button>
                </div>

                {/* Member Checklist */}
                <div className="max-h-72 overflow-y-auto space-y-1.5 pr-1">
                  {members.map((member) => {
                    const firstName = member.profile?.firstName || member.firstName || '';
                    const lastName = member.profile?.lastName || member.lastName || '';
                    const initial = firstName[0] || 'M';
                    return (
                      <label
                        key={member.id}
                        className={`flex items-center gap-3 px-4 py-2.5 rounded-xl cursor-pointer transition-colors ${
                          attendees[member.id]
                            ? 'bg-accent/10 border border-accent/30'
                            : 'hover:bg-gray-50 dark:hover:bg-white/5 border border-transparent'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={!!attendees[member.id]}
                          onChange={() => toggleAttendee(member.id)}
                          className="rounded text-accent focus:ring-accent"
                        />
                        <div className="w-7 h-7 rounded-full bg-accent-gradient flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {initial}
                        </div>
                        <span className="text-xs md:text-sm text-gray-800 dark:text-gray-200 font-medium">
                          {firstName} {lastName}
                        </span>
                        <Badge variant="default" className="ml-auto text-xs">{member.memberNumber}</Badge>
                      </label>
                    );
                  })}
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading || selectedCount === 0 || membersLoading}
              className="btn-primary w-full py-3 text-xs md:text-sm font-semibold"
            >
              {loading ? (
                <><Spinner size="sm" /> Recording...</>
              ) : (
                `Commit Attendance Roll (${selectedCount})`
              )}
            </button>
          </form>
        </div>

        {/* Weekly Breakdown Panel — PASTOR+ only */}
        {hasRole('PASTOR') && summary && weeklyBreakdown.length > 0 && (
          <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm p-6 flex flex-col justify-between">
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2 text-base">
                <TrendingUp className="w-4 h-4 text-accent" /> Weekly Breakdown
              </h3>
              <div className="space-y-3.5">
                {weeklyBreakdown.map((w, i) => (
                  <div key={w.week || w.date || i}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-gray-600 dark:text-gray-400 font-medium">{w.week || w.date}</span>
                      <span className="font-bold text-gray-900 dark:text-white">{w.count}</span>
                    </div>
                    <div className="h-2.5 bg-gray-100 dark:bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-accent-gradient rounded-full transition-all duration-500"
                        style={{ width: `${Math.min((w.count / (avgAttendance * 1.5 || 500)) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-6 pt-4 border-t border-gray-100 dark:border-white/10 text-xs text-gray-400">
              Attendance records are audited weekly for pastoral care follow-up.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendancePage;
