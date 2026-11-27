import { useMemo, useState } from 'react';
import { Edit3, Plus, Search, Trash2, UserPlus, X } from 'lucide-react';
import { assignPathwayToStudent, deleteOpportunity, updateStudentQuickStatus } from '../lib/firestoreService';
import { OPPORTUNITY_CATEGORIES, QUALIFICATION_TIERS } from '../lib/validation';
import type { Opportunity, OpportunityCategory, QualificationTier, Student } from '../types';

interface OpportunitiesViewProps {
  uid: string;
  adminName: string;
  opportunities: Opportunity[];
  students: Student[];
  onCreateOpportunity: () => void;
  onEditOpportunity: (opp: Opportunity) => void;
}

export function OpportunitiesView({
  uid,
  adminName,
  opportunities,
  students,
  onCreateOpportunity,
  onEditOpportunity,
}: OpportunitiesViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | OpportunityCategory>('All');
  const [tierFilter, setTierFilter] = useState<'All' | QualificationTier>('All');
  const [referringOpp, setReferringOpp] = useState<Opportunity | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [referring, setReferring] = useState(false);
  const [referFeedback, setReferFeedback] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return opportunities.filter((opp) => {
      if (categoryFilter !== 'All' && opp.category !== categoryFilter) return false;
      if (tierFilter !== 'All' && !opp.eligibleTiers.includes(tierFilter)) return false;
      if (!q) return true;
      return (
        opp.title.toLowerCase().includes(q) ||
        opp.providerOrg.toLowerCase().includes(q) ||
        opp.description.toLowerCase().includes(q) ||
        opp.deliveryMode.toLowerCase().includes(q)
      );
    });
  }, [opportunities, searchQuery, categoryFilter, tierFilter]);

  const eligibleStudentsForModal = useMemo(() => {
    if (!referringOpp) return [];
    return students.filter((s) => referringOpp.eligibleTiers.includes(s.qualificationTier));
  }, [referringOpp, students]);

  const handleRefer = async () => {
    if (!referringOpp || !selectedStudentId) return;
    const stu = students.find((s) => s.id === selectedStudentId);
    if (!stu) return;
    setReferring(true);
    setReferFeedback(null);
    try {
      await assignPathwayToStudent(uid, {
        studentId: stu.id,
        opportunityId: referringOpp.id,
        opportunityTitle: referringOpp.title,
        category: referringOpp.category,
        providerOrg: referringOpp.providerOrg,
        stage: 'Recommended',
        mentorName:
          stu.assignedMentorName && stu.assignedMentorName !== 'Unassigned'
            ? stu.assignedMentorName
            : adminName,
        actionNotes: `Referred from Opportunities directory (${referringOpp.minGradeLabel}).`,
      });
      if (stu.pathwayStatus === 'Idle / Seeking Pathway') {
        await updateStudentQuickStatus(stu.id, {
          pathwayStatus: 'In Mentorship',
          assignedCbo: stu.assignedCbo || referringOpp.providerOrg,
          assignedMentorName:
            stu.assignedMentorName && stu.assignedMentorName !== 'Unassigned'
              ? stu.assignedMentorName
              : adminName,
          notes: stu.notes,
        });
      }
      setReferFeedback(`Assigned "${referringOpp.title}" to ${stu.fullName}.`);
      setSelectedStudentId('');
    } finally {
      setReferring(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Scholarships, Courses &amp; Mentorship Programs
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Curated opportunities across Kakuma, Kalobeyei, and regional partners—explicitly tagged for bridging, TVET, and university tracks.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateOpportunity}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 self-start"
        >
          <Plus className="w-4 h-4" />
          Add Opportunity
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search opportunities by title, provider CBO, or mode..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
          {(['All', ...OPPORTUNITY_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === cat
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <select
          aria-label="Filter by eligible qualification tier"
          value={tierFilter}
          onChange={(e) => setTierFilter(e.target.value as 'All' | QualificationTier)}
          className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-700"
        >
          <option value="All">All Qualification Tiers</option>
          {QUALIFICATION_TIERS.map((tier) => (
            <option key={tier} value={tier}>
              {tier}
            </option>
          ))}
        </select>
      </div>

      {/* Directory List */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="font-display text-base font-semibold text-slate-900">
            No matching opportunities found
          </p>
          <p className="text-sm text-slate-600 mt-1 mb-5">
            Publish a new scholarship, TVET course, or mentorship cohort so CBO coordinators can refer idle graduates.
          </p>
          <button
            type="button"
            onClick={onCreateOpportunity}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Publish First Opportunity
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((opp) => (
            <article
              key={opp.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-3 text-xs text-slate-500 mb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-teal-700">{opp.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{opp.deliveryMode}</span>
                    <span aria-hidden="true">·</span>
                    <span>{opp.duration}</span>
                  </div>
                  <span
                    className={`font-medium shrink-0 ${
                      opp.status === 'Open'
                        ? 'text-emerald-700'
                        : opp.status === 'Closing Soon'
                          ? 'text-amber-700'
                          : 'text-slate-500'
                    }`}
                  >
                    {opp.status}
                  </span>
                </div>

                <h2 className="font-display text-base font-semibold text-slate-900">
                  {opp.title}
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">{opp.providerOrg}</p>
                <p className="text-sm text-slate-600 mt-3 leading-relaxed">{opp.description}</p>

                <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500 space-y-1">
                  <div>
                    <span className="font-medium text-slate-700">Entry:</span>{' '}
                    {opp.minGradeLabel} ·{' '}
                    <span className="font-mono tabular-nums">{opp.seatsAvailable} seats</span> ·
                    Deadline: <span className="font-mono">{opp.deadline}</span>
                  </div>
                  <div>
                    <span className="font-medium text-slate-700">Eligible:</span>{' '}
                    {opp.eligibleTiers.join(' · ')}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setReferringOpp(opp);
                    setReferFeedback(null);
                    setSelectedStudentId('');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 transition-colors whitespace-nowrap"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Refer Graduate
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onEditOpportunity(opp)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </button>

                  {confirmDeleteId === opp.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          void deleteOpportunity(opp.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(opp.id)}
                      aria-label={`Delete ${opp.title}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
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

      {/* Quick Refer Modal */}
      {referringOpp && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Refer Graduate to Program
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">{referringOpp.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setReferringOpp(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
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
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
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
                  No tracked graduates currently match this program&apos;s eligible tiers.
                </p>
              )}
            </div>

            {referFeedback && (
              <p className="text-xs text-teal-800 bg-teal-50 border border-teal-200 rounded-lg px-3 py-2">
                {referFeedback}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReferringOpp(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                disabled={!selectedStudentId || referring}
                onClick={() => void handleRefer()}
                className="px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 disabled:opacity-50"
              >
                {referring ? 'Assigning...' : 'Assign Pathway'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
