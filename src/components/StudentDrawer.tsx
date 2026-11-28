import React, { useEffect, useMemo, useState } from 'react';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import {
  Check,
  Edit3,
  MessageSquarePlus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  assignPathwayToStudent,
  deletePathway,
  deleteStudent,
  logMentorshipSession,
  updatePathwayStage,
  updateStudentQuickStatus,
} from '../lib/firestoreService';
import {
  PATHWAY_STAGES,
  PATHWAY_STATUSES,
  SESSION_TYPES,
  VALIDATION_LIMITS,
} from '../lib/validation';
import type {
  MentorshipSession,
  Opportunity,
  PathwayAssignment,
  PathwayStage,
  PathwayStatus,
  SessionType,
  Student,
} from '../types';

interface StudentDrawerProps {
  uid: string;
  adminName: string;
  isSuperAdmin: boolean;
  student: Student;
  opportunities: Opportunity[];
  onClose: () => void;
  onEditStudent: (student: Student) => void;
}

export function StudentDrawer({
  uid,
  adminName,
  isSuperAdmin,
  student,
  opportunities,
  onClose,
  onEditStudent,
}: StudentDrawerProps) {
  const [pathways, setPathways] = useState<PathwayAssignment[]>([]);
  const [sessions, setSessions] = useState<MentorshipSession[]>([]);
  const [activeTab, setActiveTab] = useState<'pathways' | 'mentorship' | 'profile'>('pathways');

  // Quick status editing
  const [quickStatus, setQuickStatus] = useState<PathwayStatus>(student.pathwayStatus);
  const [quickCbo, setQuickCbo] = useState(student.assignedCbo);
  const [quickMentor, setQuickMentor] = useState(student.assignedMentorName);
  const [quickNotes, setQuickNotes] = useState(student.notes);
  const [statusSaving, setStatusSaving] = useState(false);
  const [statusSaved, setStatusSaved] = useState(false);

  // New session form
  const [showSessionForm, setShowSessionForm] = useState(false);
  const [sessionType, setSessionType] = useState<SessionType>('One-on-One Check-in');
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().slice(0, 10));
  const [sessionMentor, setSessionMentor] = useState(
    student.assignedMentorName && student.assignedMentorName !== 'Unassigned'
      ? student.assignedMentorName
      : adminName,
  );
  const [sessionSummary, setSessionSummary] = useState('');
  const [sessionNextStep, setSessionNextStep] = useState('');
  const [sessionSaving, setSessionSaving] = useState(false);

  // Confirm delete state (no window.confirm)
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [assigningOppId, setAssigningOppId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    setQuickStatus(student.pathwayStatus);
    setQuickCbo(student.assignedCbo);
    setQuickMentor(student.assignedMentorName);
    setQuickNotes(student.notes);
  }, [student]);

  useEffect(() => {
    const pathwaysPath = `students/${student.id}/pathways`;
    const sessionsPath = `students/${student.id}/sessions`;

    const unsubPathways = onSnapshot(
      query(collection(db, 'students', student.id, 'pathways'), orderBy('createdAt', 'desc')),
      (snap) => {
        setPathways(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PathwayAssignment, 'id'>) })),
        );
      },
      (error) => handleFirestoreError(error, OperationType.LIST, pathwaysPath),
    );

    const unsubSessions = onSnapshot(
      query(collection(db, 'students', student.id, 'sessions'), orderBy('createdAt', 'desc')),
      (snap) => {
        setSessions(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MentorshipSession, 'id'>) })),
        );
      },
      (error) => handleFirestoreError(error, OperationType.LIST, sessionsPath),
    );

    return () => {
      unsubPathways();
      unsubSessions();
    };
  }, [student.id]);

  const matchedOpportunities = useMemo(() => {
    const assignedOppIds = new Set(pathways.map((p) => p.opportunityId));
    return opportunities.filter(
      (opp) =>
        opp.status !== 'Closed' &&
        opp.eligibleTiers.includes(student.qualificationTier) &&
        !assignedOppIds.has(opp.id),
    );
  }, [opportunities, pathways, student.qualificationTier]);

  const handleSaveQuickStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusSaving(true);
    setStatusSaved(false);
    setActionError(null);
    try {
      await updateStudentQuickStatus(student.id, {
        pathwayStatus: quickStatus,
        assignedCbo: quickCbo,
        assignedMentorName: quickMentor,
        notes: quickNotes,
      });
      setStatusSaved(true);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not update student status.');
    } finally {
      setStatusSaving(false);
    }
  };

  const handleAssignOpportunity = async (opp: Opportunity) => {
    setAssigningOppId(opp.id);
    setActionError(null);
    try {
      await assignPathwayToStudent(uid, {
        studentId: student.id,
        opportunityId: opp.id,
        opportunityTitle: opp.title,
        category: opp.category,
        providerOrg: opp.providerOrg,
        stage: 'Recommended',
        mentorName:
          student.assignedMentorName && student.assignedMentorName !== 'Unassigned'
            ? student.assignedMentorName
            : adminName,
        actionNotes: `Matched for ${student.qualificationTier} (${student.kcseGrade}).`,
      });
      if (student.pathwayStatus === 'Idle / Seeking Pathway') {
        await updateStudentQuickStatus(student.id, {
          pathwayStatus: 'In Mentorship',
          assignedCbo: student.assignedCbo || opp.providerOrg,
          assignedMentorName:
            student.assignedMentorName && student.assignedMentorName !== 'Unassigned'
              ? student.assignedMentorName
              : adminName,
          notes: student.notes,
        });
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to assign pathway.');
    } finally {
      setAssigningOppId(null);
    }
  };

  const handleStageChange = async (pw: PathwayAssignment, nextStage: PathwayStage) => {
    setActionError(null);
    try {
      await updatePathwayStage(student.id, pw.id, {
        stage: nextStage,
        mentorName: pw.mentorName,
        actionNotes: pw.actionNotes,
      });
      if (nextStage === 'Enrolled') {
        const mappedStatus: PathwayStatus =
          pw.category === 'Scholarship'
            ? 'Scholarship Placed'
            : pw.category === 'Course'
              ? 'Enrolled in Course'
              : pw.category === 'BPO Internship' || pw.category === 'Graduate Work'
                ? 'Employed / Self-Reliant'
                : 'In Mentorship';
        await updateStudentQuickStatus(student.id, {
          pathwayStatus: mappedStatus,
          assignedCbo: student.assignedCbo,
          assignedMentorName: student.assignedMentorName,
          notes: student.notes,
        });
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update pathway stage.');
    }
  };

  const handleLogSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setSessionSaving(true);
    setActionError(null);
    try {
      await logMentorshipSession(uid, {
        studentId: student.id,
        mentorName: sessionMentor,
        sessionType,
        sessionDate,
        summary: sessionSummary,
        nextStep: sessionNextStep,
      });
      setSessionSummary('');
      setSessionNextStep('');
      setShowSessionForm(false);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to save session.');
    } finally {
      setSessionSaving(false);
    }
  };

  const handleDeleteGraduate = async () => {
    setDeleting(true);
    setActionError(null);
    try {
      await deleteStudent(student.id);
      onClose();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to delete record.');
      setDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-student-name"
      onClick={onClose}
    >
      <div
        className="bg-white border-l border-slate-200 w-full max-w-2xl h-full flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-slate-200 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 font-mono mb-1">
              <span>{student.communityId}</span>
              <span aria-hidden="true">·</span>
              <span>{student.zone}</span>
              <span aria-hidden="true">·</span>
              <span>KCSE {student.kcseYear} ({student.kcseGrade})</span>
            </div>
            <h2
              id="drawer-student-name"
              className="font-display text-lg sm:text-xl font-bold text-slate-900 break-words"
            >
              {student.fullName}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              {student.qualificationTier} ·{' '}
              <span
                className={
                  student.pathwayStatus === 'Idle / Seeking Pathway'
                    ? 'text-amber-700 font-medium'
                    : 'text-teal-700 font-medium'
                }
              >
                {student.pathwayStatus}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onEditStudent(student)}
              className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 min-h-[44px] sm:min-h-0 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Edit
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close graduate drawer"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Segmented Tab Controls */}
        <div className="px-4 sm:px-6 py-2.5 sm:py-3 border-b border-slate-200 bg-slate-50 overflow-x-auto">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg min-w-max">
            <button
              type="button"
              onClick={() => setActiveTab('pathways')}
              className={`px-3 py-2 sm:py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                activeTab === 'pathways'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Pathways &amp; Matches ({pathways.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('mentorship')}
              className={`px-3 py-2 sm:py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                activeTab === 'mentorship'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Mentorship Logs ({sessions.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`px-3 py-2 sm:py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                activeTab === 'profile'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Engagement &amp; Bio
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {actionError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
              {actionError}
            </div>
          )}

          {activeTab === 'pathways' && (
            <>
              {/* Assigned Pathways */}
              <section>
                <h3 className="font-display text-sm font-semibold text-slate-900 mb-3">
                  Assigned Scholarships, Courses &amp; Mentorship
                </h3>

                {pathways.length === 0 ? (
                  <div className="p-4 sm:p-5 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-600">
                    No pathways assigned yet. Select a recommended opportunity below to move this graduate out of idleness.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg bg-white">
                    {pathways.map((pw) => {
                      const isLocked =
                        (pw.stage === 'Completed' || pw.stage === 'Withdrawn') && !isSuperAdmin;
                      return (
                        <div key={pw.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 mb-0.5">
                              <span className="font-medium text-teal-700">{pw.category}</span>
                              <span aria-hidden="true">·</span>
                              <span>{pw.providerOrg}</span>
                              <span aria-hidden="true">·</span>
                              <span>Mentor: {pw.mentorName || 'Unassigned'}</span>
                            </div>
                            <p className="text-sm font-semibold text-slate-900 break-words">
                              {pw.opportunityTitle}
                            </p>
                            {pw.actionNotes && (
                              <p className="text-xs text-slate-600 mt-1">{pw.actionNotes}</p>
                            )}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <select
                              aria-label={`Stage for ${pw.opportunityTitle}`}
                              value={pw.stage}
                              disabled={isLocked}
                              onChange={(e) =>
                                void handleStageChange(pw, e.target.value as PathwayStage)
                              }
                              className="flex-1 sm:flex-initial px-2.5 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-lg border border-slate-200 text-xs font-medium bg-white text-slate-800 disabled:bg-slate-100 disabled:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-700"
                            >
                              {PATHWAY_STAGES.map((stage) => (
                                <option key={stage} value={stage}>
                                  {stage}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => void deletePathway(student.id, pw.id)}
                              title="Remove pathway"
                              className="p-2 sm:p-1.5 min-h-[40px] min-w-[40px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Smart Matched Opportunities */}
              <section className="pt-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    Eligible Opportunities for {student.qualificationTier}
                  </h3>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {matchedOpportunities.length} available
                  </span>
                </div>

                {matchedOpportunities.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    All currently open eligible opportunities have already been assigned, or add new programs in the Opportunities directory.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg bg-white">
                    {matchedOpportunities.map((opp) => (
                      <div key={opp.id} className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 mb-0.5">
                            <span className="font-medium text-teal-700">{opp.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{opp.providerOrg}</span>
                            <span aria-hidden="true">·</span>
                            <span>{opp.deliveryMode}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{opp.seatsAvailable} seats</span>
                          </div>
                          <p className="text-sm font-semibold text-slate-900">{opp.title}</p>
                          <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                            {opp.description}
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={assigningOppId === opp.id}
                          onClick={() => void handleAssignOpportunity(opp)}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-lg bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          {assigningOppId === opp.id ? 'Assigning...' : 'Assign'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {activeTab === 'mentorship' && (
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    Mentorship &amp; Outreach Check-Ins
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Assigned Mentor: {student.assignedMentorName || 'Unassigned'} · CBO:{' '}
                    {student.assignedCbo || 'Unassigned'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSessionForm((prev) => !prev)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-lg bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5" />
                  {showSessionForm ? 'Cancel' : 'Log Check-In'}
                </button>
              </div>

              {showSessionForm && (
                <form
                  onSubmit={handleLogSession}
                  className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Session Type
                      </label>
                      <select
                        value={sessionType}
                        onChange={(e) => setSessionType(e.target.value as SessionType)}
                        className="w-full px-2.5 py-2 sm:py-1.5 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                      >
                        {SESSION_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Date
                      </label>
                      <input
                        type="date"
                        required
                        value={sessionDate}
                        onChange={(e) => setSessionDate(e.target.value)}
                        className="w-full px-2.5 py-2 sm:py-1.5 rounded-lg border border-slate-200 text-xs bg-white font-mono focus:outline-none focus:ring-2 focus:ring-teal-700"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Mentor Name
                      </label>
                      <input
                        type="text"
                        required
                        minLength={VALIDATION_LIMITS.session.mentorNameMin}
                        maxLength={VALIDATION_LIMITS.session.mentorNameMax}
                        value={sessionMentor}
                        onChange={(e) => setSessionMentor(e.target.value)}
                        className="w-full px-2.5 py-2 sm:py-1.5 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Session Summary *
                    </label>
                    <textarea
                      rows={2}
                      required
                      minLength={VALIDATION_LIMITS.session.summaryMin}
                      maxLength={VALIDATION_LIMITS.session.summaryMax}
                      value={sessionSummary}
                      onChange={(e) => setSessionSummary(e.target.value)}
                      placeholder="Key discussion points, barriers addressed, or scholarship/course progress..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Next Action Step
                    </label>
                    <input
                      type="text"
                      maxLength={VALIDATION_LIMITS.session.nextStepMax}
                      value={sessionNextStep}
                      onChange={(e) => setSessionNextStep(e.target.value)}
                      placeholder="e.g. Submit JWL bridging application before Friday"
                      className="w-full px-3 py-2 sm:py-1.5 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={sessionSaving}
                      className="w-full sm:w-auto px-3.5 py-2 sm:py-1.5 rounded-lg bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 disabled:opacity-50 transition-colors"
                    >
                      {sessionSaving ? 'Saving...' : 'Save Session Log'}
                    </button>
                  </div>
                </form>
              )}

              {sessions.length === 0 ? (
                <div className="p-4 sm:p-5 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-600">
                  No mentorship sessions recorded yet. Log a check-in to document guidance and prevent post-school disengagement.
                </div>
              ) : (
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg bg-white">
                  {sessions.map((s) => (
                    <div key={s.id} className="p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mb-1">
                        <span className="font-medium text-slate-800">{s.sessionType}</span>
                        <span className="font-mono tabular-nums">{s.sessionDate}</span>
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed">{s.summary}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span>Mentor: {s.mentorName}</span>
                        {s.nextStep && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-teal-800">Next: {s.nextStep}</span>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {activeTab === 'profile' && (
            <div className="space-y-6">
              {/* Academic & Contact Overview */}
              <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm border border-slate-200 rounded-lg p-4 bg-slate-50">
                <div>
                  <p className="text-xs text-slate-500">Secondary School</p>
                  <p className="font-medium text-slate-900 mt-0.5">{student.secondarySchool}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Preferred Track</p>
                  <p className="font-medium text-slate-900 mt-0.5">{student.preferredTrack}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Student Phone</p>
                  <p className="font-mono text-slate-900 mt-0.5">{student.phone || 'Not listed'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Guardian / Block Contact</p>
                  <p className="text-slate-900 mt-0.5">{student.guardianContact || 'Not listed'}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-slate-500">Interests &amp; Strengths</p>
                  <p className="text-slate-900 mt-0.5">
                    {student.interests.length > 0
                      ? student.interests.join(' · ')
                      : 'No interests listed'}
                  </p>
                </div>
              </section>

              {/* Quick Engagement Update */}
              <form
                onSubmit={handleSaveQuickStatus}
                className="border border-slate-200 rounded-lg p-4 space-y-4"
              >
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  Update Engagement Status &amp; Mentor Assignment
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Pathway Status
                    </label>
                    <select
                      value={quickStatus}
                      onChange={(e) => setQuickStatus(e.target.value as PathwayStatus)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                    >
                      {PATHWAY_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Assigned CBO
                    </label>
                    <input
                      type="text"
                      maxLength={VALIDATION_LIMITS.student.assignedCboMax}
                      value={quickCbo}
                      onChange={(e) => setQuickCbo(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Assigned Mentor
                    </label>
                    <input
                      type="text"
                      maxLength={VALIDATION_LIMITS.student.assignedMentorNameMax}
                      value={quickMentor}
                      onChange={(e) => setQuickMentor(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-700"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Coordinator Notes
                  </label>
                  <textarea
                    rows={3}
                    maxLength={VALIDATION_LIMITS.student.notesMax}
                    value={quickNotes}
                    onChange={(e) => setQuickNotes(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    {statusSaved && (
                      <span className="inline-flex items-center gap-1 text-xs text-teal-800">
                        <Check className="w-3.5 h-3.5" />
                        Saved
                      </span>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={statusSaving}
                    className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-lg bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 disabled:opacity-50 transition-colors"
                  >
                    {statusSaving ? 'Updating...' : 'Save Status'}
                  </button>
                </div>
              </form>

              {/* Delete Record */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 hover:underline py-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove graduate record
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs text-red-800 font-medium">
                      Confirm permanent deletion of {student.fullName}?
                    </span>
                    <button
                      type="button"
                      disabled={deleting}
                      onClick={() => void handleDeleteGraduate()}
                      className="px-3 py-2 sm:py-1.5 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 disabled:opacity-50"
                    >
                      {deleting ? 'Deleting...' : 'Delete Permanently'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="px-3 py-2 sm:py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
