import { useMemo, useState } from 'react';
import {
  Briefcase,
  Building2,
  Edit3,
  Mail,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  assignPathwayToStudent,
  deleteBpoPartnership,
  syncVerifiedCatalog,
  updateStudentQuickStatus,
} from '../lib/firestoreService';
import {
  BPO_OPPORTUNITY_TYPES,
  BPO_PARTNERSHIP_STATUSES,
} from '../lib/validation';
import type {
  BpoOpportunityType,
  BpoPartnership,
  BpoPartnershipStatus,
  Student,
} from '../types';

interface BpoPartnershipsViewProps {
  uid: string;
  adminName: string;
  partnerships: BpoPartnership[];
  students: Student[];
  onCreatePartnership: () => void;
  onEditPartnership: (partnership: BpoPartnership) => void;
}

export function BpoPartnershipsView({
  uid,
  adminName,
  partnerships,
  students,
  onCreatePartnership,
  onEditPartnership,
}: BpoPartnershipsViewProps) {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | BpoOpportunityType>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | BpoPartnershipStatus>('All');
  const [referringPartner, setReferringPartner] = useState<BpoPartnership | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [referring, setReferring] = useState(false);
  const [referFeedback, setReferFeedback] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return partnerships.filter((p) => {
      if (typeFilter !== 'All' && p.opportunityType !== typeFilter) return false;
      if (statusFilter !== 'All' && p.partnershipStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        p.bpoName.toLowerCase().includes(q) ||
        p.partnerCbo.toLowerCase().includes(q) ||
        p.roleTitle.toLowerCase().includes(q) ||
        p.requirements.toLowerCase().includes(q) ||
        p.workMode.toLowerCase().includes(q)
      );
    });
  }, [partnerships, searchQuery, typeFilter, statusFilter]);

  const metrics = useMemo(() => {
    const active = partnerships.filter(
      (p) =>
        p.partnershipStatus === 'Active Partnership' ||
        p.partnershipStatus === 'Recruiting Cohort',
    ).length;
    const totalSlots = partnerships
      .filter((p) => p.partnershipStatus !== 'Closed')
      .reduce((sum, p) => sum + (p.slotsAvailable || 0), 0);
    const uniqueCbos = new Set(partnerships.map((p) => p.partnerCbo.trim())).size;
    return { active, totalSlots, uniqueCbos };
  }, [partnerships]);

  const eligibleStudentsForModal = useMemo(() => {
    if (!referringPartner) return [];
    return students.filter((s) => referringPartner.eligibleTiers.includes(s.qualificationTier));
  }, [referringPartner, students]);

  const handleRefer = async () => {
    if (!referringPartner || !selectedStudentId) return;
    const stu = students.find((s) => s.id === selectedStudentId);
    if (!stu) return;
    setReferring(true);
    setReferFeedback(null);
    try {
      const category =
        referringPartner.opportunityType === 'Internship' ||
        referringPartner.opportunityType === 'Apprenticeship'
          ? 'BPO Internship'
          : 'Graduate Work';

      await assignPathwayToStudent(uid, {
        studentId: stu.id,
        opportunityId: referringPartner.id,
        opportunityTitle: `${referringPartner.roleTitle} (${referringPartner.bpoName})`,
        category,
        providerOrg: `${referringPartner.bpoName} × ${referringPartner.partnerCbo}`,
        stage: 'Recommended',
        mentorName:
          stu.assignedMentorName && stu.assignedMentorName !== 'Unassigned'
            ? stu.assignedMentorName
            : adminName,
        actionNotes: `BPO referral via ${referringPartner.partnerCbo} · ${referringPartner.workMode} · ${referringPartner.stipendOrPay}.`,
      });

      if (stu.pathwayStatus === 'Idle / Seeking Pathway') {
        await updateStudentQuickStatus(stu.id, {
          pathwayStatus: 'In Mentorship',
          assignedCbo: stu.assignedCbo || referringPartner.partnerCbo,
          assignedMentorName:
            stu.assignedMentorName && stu.assignedMentorName !== 'Unassigned'
              ? stu.assignedMentorName
              : adminName,
          notes: stu.notes,
        });
      }

      setReferFeedback(`Referred ${stu.fullName} to ${referringPartner.bpoName}.`);
      setSelectedStudentId('');
    } finally {
      setReferring(false);
    }
  };

  const handleSyncCatalog = async () => {
    setSyncing(true);
    setSyncMessage(null);
    try {
      const res = await syncVerifiedCatalog(uid);
      setSyncMessage(
        res.addedPartnerships > 0 || res.addedOpportunities > 0
          ? `Added ${res.addedPartnerships} CBO–BPO partnership(s) and ${res.addedOpportunities} student program(s).`
          : 'All verified starter CBO–BPO partnerships are already in your directory.',
      );
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            {t('bpo.title')}
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">{t('bpo.subtitle')}</p>
        </div>
        <button
          type="button"
          disabled={syncing}
          onClick={() => void handleSyncCatalog()}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-3.5 py-2.5 sm:py-2 min-h-[44px] sm:min-h-[38px] rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-teal-700 ${syncing ? 'animate-spin' : ''}`} />
          <span>{syncing ? t('opp.syncing') : t('opp.syncButton')}</span>
        </button>
      </div>

      {syncMessage && (
        <div className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-2.5 text-xs text-teal-900 flex items-center justify-between gap-3">
          <span>{syncMessage}</span>
          <button
            type="button"
            onClick={() => setSyncMessage(null)}
            className="text-teal-700 hover:text-teal-900 p-1"
            aria-label="Dismiss message"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Compact 3-Column Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-slate-200 border border-slate-200 rounded-xl overflow-hidden">
        <div className="bg-white p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Active &amp; Recruiting BPO Tracks</p>
          <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {metrics.active}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">Verified employer agreements</p>
        </div>
        <div className="bg-white p-4 sm:p-5">
          <p className="text-xs font-medium text-teal-700">Open Internship &amp; Work Slots</p>
          <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {metrics.totalSlots}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">Across remote, hybrid, and hub cohorts</p>
        </div>
        <div className="bg-white p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Participating Partner CBOs</p>
          <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {metrics.uniqueCbos}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">Screening &amp; mentoring Form Four youth</p>
        </div>
      </section>

      {/* Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4 flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('bpo.searchPlaceholder')}
            className="w-full ps-9 pe-3 py-2.5 sm:py-2 min-h-[44px] sm:min-h-[38px] rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto no-scrollbar">
          {(['All', ...BPO_OPPORTUNITY_TYPES] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setTypeFilter(type)}
              className={`px-3 py-2 sm:py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                typeFilter === type
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {type === 'All' ? t('bpo.allTypes') : type}
            </button>
          ))}
        </div>

        <select
          aria-label="Filter by partnership status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'All' | BpoPartnershipStatus)}
          className="w-full lg:w-auto min-w-0 max-w-full px-3 py-2.5 sm:py-2 min-h-[44px] sm:min-h-[38px] rounded-lg border border-slate-200 text-xs font-medium bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-700"
        >
          <option value="All">{t('bpo.allStatuses')}</option>
          {BPO_PARTNERSHIP_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Partnerships Directory */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10 text-center">
          <Briefcase className="w-8 h-8 text-teal-700 mx-auto mb-3" />
          <p className="font-display text-base font-semibold text-slate-900">
            {t('bpo.emptyTitle')}
          </p>
          <p className="text-sm text-slate-600 mt-1 mb-5 max-w-xl mx-auto">
            {t('bpo.emptyBody')}
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <button
              type="button"
              onClick={onCreatePartnership}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 min-h-[44px] sm:min-h-[38px] rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors"
            >
              <Plus className="w-4 h-4" />
              {t('bpo.newPartnership')}
            </button>
            <button
              type="button"
              disabled={syncing}
              onClick={() => void handleSyncCatalog()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 min-h-[44px] sm:min-h-[38px] rounded-lg border border-slate-200 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 disabled:opacity-50 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 text-teal-700 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? t('opp.syncing') : t('opp.syncButton')}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((p) => (
            <article
              key={p.id}
              className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3 text-xs text-slate-500 mb-2">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
                    <span className="font-semibold text-teal-700">{p.opportunityType}</span>
                    <span aria-hidden="true">·</span>
                    <span>{p.workMode}</span>
                  </div>
                  <span
                    className={`font-medium shrink-0 ${
                      p.partnershipStatus === 'Active Partnership'
                        ? 'text-emerald-700'
                        : p.partnershipStatus === 'Recruiting Cohort'
                          ? 'text-teal-700'
                          : p.partnershipStatus === 'MOU Pending'
                            ? 'text-amber-700'
                            : 'text-slate-500'
                    }`}
                  >
                    {p.partnershipStatus}
                  </span>
                </div>

                <h2 className="font-display text-base font-semibold text-slate-900">
                  {p.roleTitle}
                </h2>
                <p className="text-xs text-slate-700 mt-1 flex flex-wrap items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="font-semibold">{p.bpoName}</span>
                  <span className="text-slate-400">×</span>
                  <span>{p.partnerCbo}</span>
                </p>

                <p className="text-sm text-slate-600 mt-3 leading-relaxed">{p.requirements}</p>

                <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500 space-y-1">
                  <div>
                    <span className="font-medium text-slate-700">Pay / Stipend:</span>{' '}
                    {p.stipendOrPay} ·{' '}
                    <span className="font-mono tabular-nums">{p.slotsAvailable} slots</span>
                  </div>
                  <div>
                    <span className="font-medium text-slate-700">Eligible:</span>{' '}
                    {p.eligibleTiers.join(' · ')}
                  </div>
                  {p.contactEmail && (
                    <div className="flex items-center gap-1.5 text-slate-600 pt-0.5">
                      <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <a
                        href={`mailto:${p.contactEmail}`}
                        className="hover:text-teal-800 hover:underline truncate"
                      >
                        {p.contactEmail}
                      </a>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setReferringPartner(p);
                    setReferFeedback(null);
                    setSelectedStudentId('');
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-2.5 sm:py-1.5 min-h-[44px] sm:min-h-0 rounded-lg bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 transition-colors whitespace-nowrap"
                >
                  <UserPlus className="w-3.5 h-3.5 shrink-0" />
                  {t('bpo.referGraduate')}
                </button>

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onEditPartnership(p)}
                    className="inline-flex items-center gap-1 px-3 py-2 sm:py-1.5 min-h-[44px] sm:min-h-0 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </button>

                  {confirmDeleteId === p.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          void deleteBpoPartnership(p.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-3 py-2 sm:py-1.5 min-h-[44px] sm:min-h-0 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-2 sm:py-1.5 min-h-[44px] sm:min-h-0 rounded-lg border border-slate-200 text-xs text-slate-600 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(p.id)}
                      aria-label={`Delete ${p.roleTitle}`}
                      className="p-2.5 sm:p-1.5 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Quick Refer Graduate to BPO Modal */}
      {referringPartner && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={() => setReferringPartner(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Refer Graduate to BPO Partner
                </h3>
                <p className="text-xs text-slate-600 mt-0.5 break-words">
                  {referringPartner.roleTitle} · {referringPartner.bpoName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReferringPartner(null)}
                aria-label="Close referral modal"
                className="p-2 sm:p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Select Eligible Form Four Graduate
              </label>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
              >
                <option value="">Choose a graduate...</option>
                {eligibleStudentsForModal.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName} · {s.kcseGrade} ({s.pathwayStatus})
                  </option>
                ))}
              </select>
              {eligibleStudentsForModal.length === 0 && (
                <p className="text-xs text-slate-500 mt-2">
                  No tracked graduates currently match this partnership&apos;s eligible tiers.
                </p>
              )}
            </div>

            {referFeedback && (
              <p className="text-xs text-teal-800 bg-teal-50 border border-teal-200 rounded-lg px-3 py-2">
                {referFeedback}
              </p>
            )}

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReferringPartner(null)}
                className="w-full sm:w-auto px-3.5 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                disabled={!selectedStudentId || referring}
                onClick={() => void handleRefer()}
                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-lg bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 disabled:opacity-50"
              >
                {referring ? 'Assigning...' : 'Refer to BPO Track'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
