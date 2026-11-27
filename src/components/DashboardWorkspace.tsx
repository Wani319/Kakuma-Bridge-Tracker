import { useEffect, useMemo, useState } from 'react';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import {
  BellRing,
  Download,
  ExternalLink,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Search,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { seedStarterCohort } from '../lib/firestoreService';
import {
  CAMP_ZONES,
  PATHWAY_STATUSES,
  QUALIFICATION_TIERS,
} from '../lib/validation';
import type {
  KnecRelease,
  Opportunity,
  PathwayStatus,
  QualificationTier,
  Student,
} from '../types';
import { AdminProfilesView } from './AdminProfilesView';
import { KnecMonitorModal } from './KnecMonitorModal';
import { OpportunitiesView } from './OpportunitiesView';
import { OpportunityModal } from './OpportunityModal';
import { StudentDrawer } from './StudentDrawer';
import { StudentModal } from './StudentModal';

type NavSection = 'overview' | 'registry' | 'opportunities' | 'admin';

export function DashboardWorkspace() {
  const { user, adminProfile, isSuperAdmin, logout } = useAuth();
  const [nav, setNav] = useState<NavSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [students, setStudents] = useState<Student[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [knecReleases, setKnecReleases] = useState<KnecRelease[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(true);
  const [oppsLoading, setOppsLoading] = useState(true);

  // Search & filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | PathwayStatus>('All');
  const [tierFilter, setTierFilter] = useState<'All' | QualificationTier>('All');
  const [zoneFilter, setZoneFilter] = useState<string>('All');

  // Modals & Drawers
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [oppModalOpen, setOppModalOpen] = useState(false);
  const [editingOpp, setEditingOpp] = useState<Opportunity | null>(null);
  const [knecModalOpen, setKnecModalOpen] = useState(false);
  const [dismissedBannerId, setDismissedBannerId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    if (!user) return;

    const unsubStudents = onSnapshot(
      query(collection(db, 'students'), orderBy('updatedAt', 'desc')),
      (snap) => {
        setStudents(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Student, 'id'>) })),
        );
        setStudentsLoading(false);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'students'),
    );

    const unsubOpps = onSnapshot(
      query(collection(db, 'opportunities'), orderBy('createdAt', 'desc')),
      (snap) => {
        setOpportunities(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Opportunity, 'id'>) })),
        );
        setOppsLoading(false);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'opportunities'),
    );

    const unsubKnec = onSnapshot(
      query(collection(db, 'knecReleases'), orderBy('examYear', 'desc')),
      (snap) => {
        setKnecReleases(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<KnecRelease, 'id'>) })),
        );
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'knecReleases'),
    );

    return () => {
      unsubStudents();
      unsubOpps();
      unsubKnec();
    };
  }, [user]);

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) ?? null,
    [students, selectedStudentId],
  );

  const metrics = useMemo(() => {
    const total = students.length;
    const idleCount = students.filter(
      (s) => s.pathwayStatus === 'Idle / Seeking Pathway',
    ).length;
    const bridgingCohort = students.filter(
      (s) =>
        s.qualificationTier === 'Vocational & Bridging (D+ & Below)' ||
        s.qualificationTier === 'Diploma & Technical (C to C-)',
    ).length;
    const activePathways = total - idleCount;
    const idlePct = total > 0 ? Math.round((idleCount / total) * 100) : 0;

    return { total, idleCount, idlePct, bridgingCohort, activePathways };
  }, [students]);

  const knecAlert = useMemo(() => {
    const awaitingStudents = students.filter((s) => s.kcseGrade === 'Awaiting');
    const releasedCohorts = knecReleases.filter((r) => r.status === 'Released');
    const releasedWithAwaiting = releasedCohorts
      .map((release) => ({
        release,
        awaitingCount: awaitingStudents.filter((s) => s.kcseYear === release.examYear).length,
      }))
      .filter((item) => item.awaitingCount > 0);

    const urgent = releasedWithAwaiting[0] ?? null;
    const latestReleased = releasedCohorts[0] ?? null;

    return {
      urgent,
      latestReleased,
      totalAwaiting: awaitingStudents.length,
    };
  }, [students, knecReleases]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      if (statusFilter !== 'All' && s.pathwayStatus !== statusFilter) return false;
      if (tierFilter !== 'All' && s.qualificationTier !== tierFilter) return false;
      if (zoneFilter !== 'All' && s.zone !== zoneFilter) return false;
      if (!q) return true;
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.communityId.toLowerCase().includes(q) ||
        s.secondarySchool.toLowerCase().includes(q) ||
        s.zone.toLowerCase().includes(q) ||
        s.kcseGrade.toLowerCase().includes(q) ||
        s.assignedCbo.toLowerCase().includes(q) ||
        s.assignedMentorName.toLowerCase().includes(q) ||
        s.interests.some((i) => i.toLowerCase().includes(q))
      );
    });
  }, [students, searchQuery, statusFilter, tierFilter, zoneFilter]);

  const tierBreakdown = useMemo(() => {
    return QUALIFICATION_TIERS.map((tier) => ({
      tier,
      count: students.filter((s) => s.qualificationTier === tier).length,
      idle: students.filter(
        (s) => s.qualificationTier === tier && s.pathwayStatus === 'Idle / Seeking Pathway',
      ).length,
    }));
  }, [students]);

  const handleDownloadCsv = () => {
    const headers = [
      'Tracker ID',
      'Full Name',
      'Zone',
      'Secondary School',
      'KCSE Year',
      'KCSE Grade',
      'Qualification Tier',
      'Engagement Status',
      'Preferred Track',
      'Assigned CBO',
      'Assigned Mentor',
      'Interests',
    ];
    const escapeCell = (val: string | number) =>
      `"${String(val ?? '').replace(/"/g, '""')}"`;

    const rows = filteredStudents.map((s) =>
      [
        s.communityId,
        s.fullName,
        s.zone,
        s.secondarySchool,
        s.kcseYear,
        s.kcseGrade,
        s.qualificationTier,
        s.pathwayStatus,
        s.preferredTrack,
        s.assignedCbo,
        s.assignedMentorName,
        s.interests.join('; '),
      ]
        .map(escapeCell)
        .join(','),
    );
    const csv = [headers.map(escapeCell).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kakuma-bridge-graduates-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSeedStarter = async () => {
    if (!user) return;
    setSeeding(true);
    try {
      await seedStarterCohort(user.uid);
    } finally {
      setSeeding(false);
    }
  };

  const navItems: Array<{ id: NavSection; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'overview', label: 'Overview & Search', icon: LayoutDashboard },
    { id: 'registry', label: 'Graduate Registry', icon: Users },
    { id: 'opportunities', label: 'Opportunities', icon: GraduationCap },
    { id: 'admin', label: 'Admin Profile', icon: ShieldCheck },
  ];

  const breadcrumbLabel =
    nav === 'overview'
      ? 'Overview & Search'
      : nav === 'registry'
        ? 'Graduate Registry'
        : nav === 'opportunities'
          ? 'Opportunities'
          : 'Admin Profile';

  const loadingInitial = studentsLoading || oppsLoading;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200">
        <div className="px-6 py-5 border-b border-slate-200">
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
            Kakuma Bridge
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = nav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setNav(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-teal-50 text-teal-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">
              {adminProfile?.fullName ?? user?.displayName ?? 'Administrator'}
            </p>
            <p className="text-xs text-slate-500 truncate">
              {adminProfile?.organization ?? 'Kakuma Bridge CBO'}
            </p>
            <p className="text-xs text-teal-700 mt-0.5">
              {isSuperAdmin ? 'Lead Super Admin' : 'Active CBO Admin'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void logout()}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden bg-slate-900/40 flex">
          <div className="w-64 bg-white h-full border-r border-slate-200 flex flex-col">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <span className="font-display text-lg font-bold text-slate-900">
                Kakuma Bridge
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = nav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setNav(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                      active ? 'bg-teal-50 text-teal-800' : 'text-slate-600'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => void logout()}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Bar Contract: Breadcrumb on left, 1 primary action on right */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-500 hidden sm:inline">Kakuma Bridge</span>
              <span className="text-slate-400 hidden sm:inline">/</span>
              <span className="font-display font-semibold text-slate-900 truncate">
                {breadcrumbLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center shrink-0">
            {nav === 'opportunities' ? (
              <button
                type="button"
                onClick={() => {
                  setEditingOpp(null);
                  setOppModalOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-700 text-white text-xs sm:text-sm font-medium hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Add Opportunity</span>
              </button>
            ) : nav === 'admin' ? (
              <button
                type="button"
                onClick={() => setNav('overview')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-700 text-white text-xs sm:text-sm font-medium hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Open Dashboard</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setEditingStudent(null);
                  setStudentModalOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-700 text-white text-xs sm:text-sm font-medium hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Register Graduate</span>
              </button>
            )}
          </div>
        </header>

        {/* Viewport Body */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-8">
          {nav === 'admin' ? (
            <AdminProfilesView />
          ) : nav === 'opportunities' ? (
            <OpportunitiesView
              uid={user?.uid ?? ''}
              adminName={adminProfile?.fullName ?? user?.displayName ?? 'Coordinator'}
              opportunities={opportunities}
              students={students}
              onCreateOpportunity={() => {
                setEditingOpp(null);
                setOppModalOpen(true);
              }}
              onEditOpportunity={(opp) => {
                setEditingOpp(opp);
                setOppModalOpen(true);
              }}
            />
          ) : (
            <div className="space-y-6">
              {nav === 'overview' && (
                <>
                  <div>
                    <h1 className="font-display text-2xl font-bold text-slate-900">
                      Form Four Graduate Pathway Tracker
                    </h1>
                    <p className="text-sm text-slate-600 mt-1">
                      Search tracked graduates across Kakuma and Kalobeyei, identify idle youth, and match them with mentorship, courses, and scholarships.
                    </p>
                  </div>

                  {/* KNEC KCSE Results Release Alert Banner */}
                  {knecAlert.urgent ? (
                    <section
                      role="alert"
                      className="rounded-xl border border-amber-300 bg-amber-50 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3">
                        <BellRing className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-display text-sm font-semibold text-slate-900">
                            KNEC {knecAlert.urgent.release.examYear} KCSE Results Released —{' '}
                            <span className="tabular-nums text-amber-900">
                              {knecAlert.urgent.awaitingCount} Form Four student(s) awaiting grade entry
                            </span>
                          </p>
                          <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                            {knecAlert.urgent.release.announcementNote}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setTierFilter('Awaiting Results')}
                          className="px-3.5 py-2 rounded-lg bg-amber-800 text-white text-xs font-medium hover:bg-amber-900 transition-colors whitespace-nowrap"
                        >
                          Filter Awaiting Students
                        </button>
                        <button
                          type="button"
                          onClick={() => setKnecModalOpen(true)}
                          className="px-3.5 py-2 rounded-lg border border-amber-300 bg-white text-slate-800 text-xs font-medium hover:bg-amber-100/50 transition-colors whitespace-nowrap"
                        >
                          Open KNEC Monitor
                        </button>
                      </div>
                    </section>
                  ) : knecAlert.latestReleased &&
                    dismissedBannerId !== knecAlert.latestReleased.id ? (
                    <section
                      aria-label="KNEC release status"
                      className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3">
                        <BellRing className="w-5 h-5 text-teal-800 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-display text-sm font-semibold text-slate-900">
                            KNEC {knecAlert.latestReleased.examYear} KCSE Results Released (
                            {knecAlert.latestReleased.releaseDate})
                          </p>
                          <p className="text-xs text-slate-700 mt-0.5 leading-relaxed">
                            {knecAlert.latestReleased.announcementNote}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <a
                          href={knecAlert.latestReleased.portalUrl || 'https://results.knec.ac.ke'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-teal-200 bg-white text-xs font-medium text-teal-800 hover:bg-teal-50 whitespace-nowrap"
                        >
                          <span>KNEC Portal</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => setKnecModalOpen(true)}
                          className="px-3 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 whitespace-nowrap"
                        >
                          KNEC Monitor
                        </button>
                        <button
                          type="button"
                          onClick={() => setDismissedBannerId(knecAlert.latestReleased!.id)}
                          aria-label="Dismiss KNEC notice"
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-teal-100 hover:text-slate-900"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </section>
                  ) : null}

                  {/* Single-Elevation 4-Column Metric Strip */}
                  <section
                    aria-label="Cohort summary metrics"
                    className="bg-white border border-slate-200 rounded-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200"
                  >
                    <div className="p-5">
                      <p className="text-xs font-medium text-slate-500">Tracked Graduates</p>
                      <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
                        {loadingInitial ? '—' : metrics.total}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Across all KCSE grades &amp; zones
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setStatusFilter((prev) =>
                          prev === 'Idle / Seeking Pathway' ? 'All' : 'Idle / Seeking Pathway',
                        )
                      }
                      className="p-5 text-left hover:bg-slate-50 transition-colors"
                    >
                      <p className="text-xs font-medium text-amber-700">
                        Idle / Needs Outreach
                      </p>
                      <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
                        {loadingInitial ? '—' : metrics.idleCount}
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums mt-1">
                        {metrics.idlePct}% of cohort · Click to filter
                      </p>
                    </button>

                    <div className="p-5">
                      <p className="text-xs font-medium text-slate-500">
                        Non-C+ &amp; Bridging Cohort
                      </p>
                      <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
                        {loadingInitial ? '—' : metrics.bridgingCohort}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        C to E grades eligible for TVET &amp; bridging
                      </p>
                    </div>

                    <div className="p-5">
                      <p className="text-xs font-medium text-teal-700">
                        Active Pathways &amp; Placed
                      </p>
                      <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
                        {loadingInitial ? '—' : metrics.activePathways}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        In mentorship, courses, scholarships, or work
                      </p>
                    </div>
                  </section>
                </>
              )}

              {nav === 'registry' && (
                <div>
                  <h1 className="font-display text-2xl font-bold text-slate-900">
                    Graduate Registry
                  </h1>
                  <p className="text-sm text-slate-600 mt-1">
                    Full searchable roster of Form Four secondary school leavers. Select any graduate to manage pathways and mentorship logs.
                  </p>
                </div>
              )}

              {/* Empty State with Real Firestore Seed Option */}
              {!loadingInitial && students.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center max-w-2xl mx-auto">
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    Your Kakuma Bridge workspace is ready
                  </h2>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    Start by registering a Form Four graduate manually, or load a starter cohort of Kakuma and Kalobeyei graduates along with TVET, bridging, mentorship, and scholarship programs into your database.
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingStudent(null);
                        setStudentModalOpen(true);
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      Register First Graduate
                    </button>
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={() => void handleSeedStarter()}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 disabled:opacity-50 transition-colors"
                    >
                      {seeding ? 'Loading Starter Cohort...' : 'Load Starter Kakuma Cohort'}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Search & Filter Toolbar */}
                  <section className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                    <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="search"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search by student name, ID, school, grade, zone, CBO, or interest..."
                          className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label="Filter by qualification tier"
                          value={tierFilter}
                          onChange={(e) =>
                            setTierFilter(e.target.value as 'All' | QualificationTier)
                          }
                          className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-700"
                        >
                          <option value="All">All Qualification Tiers</option>
                          {QUALIFICATION_TIERS.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>

                        <select
                          aria-label="Filter by zone"
                          value={zoneFilter}
                          onChange={(e) => setZoneFilter(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-700"
                        >
                          <option value="All">All Zones</option>
                          {CAMP_ZONES.map((z) => (
                            <option key={z} value={z}>
                              {z}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => setKnecModalOpen(true)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                        >
                          <BellRing className="w-3.5 h-3.5 text-teal-700" />
                          <span>
                            KNEC Alerts{knecAlert.totalAwaiting > 0 ? ` (${knecAlert.totalAwaiting})` : ''}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={handleDownloadCsv}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Export CSV
                        </button>
                      </div>
                    </div>

                    {/* Segmented Status Filters */}
                    <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
                      {(['All', ...PATHWAY_STATUSES] as const).map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setStatusFilter(status)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                            statusFilter === status
                              ? 'bg-white text-slate-900 shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {status === 'All' ? 'All Graduates' : status}
                        </button>
                      ))}
                    </div>
                  </section>

                  {/* Graduate Data Table */}
                  <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                    {loadingInitial ? (
                      <div className="divide-y divide-slate-200">
                        {[0, 1, 2, 3, 4].map((row) => (
                          <div key={row} className="px-6 py-4 flex items-center justify-between gap-4 animate-pulse">
                            <div className="h-4 bg-slate-100 rounded w-48" />
                            <div className="h-4 bg-slate-100 rounded w-24" />
                            <div className="h-4 bg-slate-100 rounded w-32" />
                            <div className="h-4 bg-slate-100 rounded w-28" />
                          </div>
                        ))}
                      </div>
                    ) : filteredStudents.length === 0 ? (
                      <div className="p-10 text-center">
                        <p className="font-display text-sm font-semibold text-slate-900">
                          No graduates match your active filters
                        </p>
                        <p className="text-xs text-slate-500 mt-1 mb-4">
                          Try clearing the search query or switching qualification tier filters.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            setStatusFilter('All');
                            setTierFilter('All');
                            setZoneFilter('All');
                          }}
                          className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Reset Filters
                        </button>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                              <th className="py-3 px-5">Graduate &amp; School</th>
                              <th className="py-3 px-4">Zone</th>
                              <th className="py-3 px-4">KCSE &amp; Tier</th>
                              <th className="py-3 px-4">Engagement Status</th>
                              <th className="py-3 px-4">Assigned CBO &amp; Mentor</th>
                              <th className="py-3 px-5 text-right">Pathway</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 text-sm">
                            {filteredStudents.map((s) => (
                              <tr
                                key={s.id}
                                onClick={() => setSelectedStudentId(s.id)}
                                className="hover:bg-slate-50 cursor-pointer transition-colors"
                              >
                                <td className="py-3.5 px-5">
                                  <p className="font-semibold text-slate-900">{s.fullName}</p>
                                  <p className="text-xs text-slate-500 mt-0.5">
                                    <span className="font-mono">{s.communityId}</span>
                                    <span className="mx-1.5" aria-hidden="true">·</span>
                                    <span>{s.secondarySchool}</span>
                                  </p>
                                </td>
                                <td className="py-3.5 px-4 text-xs text-slate-700 whitespace-nowrap">
                                  {s.zone}
                                </td>
                                <td className="py-3.5 px-4">
                                  <p className="font-mono text-xs font-medium text-slate-900 tabular-nums">
                                    {s.kcseGrade} ({s.kcseYear})
                                  </p>
                                  <p className="text-xs text-slate-500 mt-0.5 whitespace-nowrap">
                                    {s.qualificationTier}
                                  </p>
                                </td>
                                <td className="py-3.5 px-4 whitespace-nowrap">
                                  <span
                                    className={`text-xs font-medium ${
                                      s.pathwayStatus === 'Idle / Seeking Pathway'
                                        ? 'text-amber-700'
                                        : s.pathwayStatus === 'Scholarship Placed' ||
                                            s.pathwayStatus === 'Employed / Self-Reliant'
                                          ? 'text-emerald-700'
                                          : 'text-teal-700'
                                    }`}
                                  >
                                    {s.pathwayStatus}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4">
                                  <p className="text-xs text-slate-800">
                                    {s.assignedCbo || 'Unassigned CBO'}
                                  </p>
                                  <p className="text-xs text-slate-500 mt-0.5">
                                    Mentor: {s.assignedMentorName || 'Unassigned'}
                                  </p>
                                </td>
                                <td className="py-3.5 px-5 text-right whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedStudentId(s.id);
                                    }}
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-white hover:border-teal-700 hover:text-teal-800 transition-colors"
                                  >
                                    Open Plan
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>

                  {/* Qualification Tier Overview Strip on Overview tab */}
                  {nav === 'overview' && students.length > 0 && (
                    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                      <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                        <h2 className="font-display text-base font-semibold text-slate-900">
                          Qualification Tier Coverage &amp; Idleness Breakdown
                        </h2>
                        <span className="text-xs text-slate-500">
                          Click any tier to filter the dashboard above
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                        {tierBreakdown.map((item) => (
                          <button
                            key={item.tier}
                            type="button"
                            onClick={() =>
                              setTierFilter((prev) =>
                                prev === item.tier ? 'All' : item.tier,
                              )
                            }
                            className={`p-5 text-left transition-colors ${
                              tierFilter === item.tier
                                ? 'bg-teal-50/70'
                                : 'hover:bg-slate-50'
                            }`}
                          >
                            <p className="text-xs font-medium text-slate-700">
                              {item.tier}
                            </p>
                            <div className="mt-2 flex items-baseline justify-between">
                              <span className="font-display text-xl font-bold text-slate-900 tabular-nums">
                                {item.count}
                              </span>
                              <span className="text-xs text-amber-700 tabular-nums">
                                {item.idle} idle
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </section>
                  )}
                </>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Student Detail & Pathway Drawer */}
      {selectedStudent && (
        <StudentDrawer
          uid={user?.uid ?? ''}
          adminName={adminProfile?.fullName ?? user?.displayName ?? 'Coordinator'}
          isSuperAdmin={isSuperAdmin}
          student={selectedStudent}
          opportunities={opportunities}
          onClose={() => setSelectedStudentId(null)}
          onEditStudent={(stu) => {
            setEditingStudent(stu);
            setStudentModalOpen(true);
          }}
        />
      )}

      {/* Student Form Modal */}
      {studentModalOpen && user && (
        <StudentModal
          uid={user.uid}
          student={editingStudent}
          defaultOrg={adminProfile?.organization ?? ''}
          onClose={() => {
            setStudentModalOpen(false);
            setEditingStudent(null);
          }}
        />
      )}

      {/* Opportunity Form Modal */}
      {oppModalOpen && user && (
        <OpportunityModal
          uid={user.uid}
          opportunity={editingOpp}
          defaultOrg={adminProfile?.organization ?? ''}
          onClose={() => {
            setOppModalOpen(false);
            setEditingOpp(null);
          }}
        />
      )}

      {/* KNEC Release Alert Monitor Modal */}
      {knecModalOpen && user && (
        <KnecMonitorModal
          uid={user.uid}
          adminName={adminProfile?.fullName ?? user.displayName ?? 'Coordinator'}
          releases={knecReleases}
          students={students}
          onSelectStudent={(stu) => {
            setEditingStudent(stu);
            setStudentModalOpen(true);
          }}
          onClose={() => setKnecModalOpen(false)}
        />
      )}
    </div>
  );
}
