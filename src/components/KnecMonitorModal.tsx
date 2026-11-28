import React, { useEffect, useMemo, useState } from 'react';
import { BellRing, CheckCircle2, ExternalLink, Plus, X } from 'lucide-react';
import { upsertKnecRelease } from '../lib/firestoreService';
import { KNEC_RELEASE_STATUSES, VALIDATION_LIMITS } from '../lib/validation';
import type { KnecRelease, KnecReleaseStatus, Student } from '../types';

interface KnecMonitorModalProps {
  uid: string;
  adminName: string;
  releases: KnecRelease[];
  students: Student[];
  onSelectStudent: (student: Student) => void;
  onClose: () => void;
}

export function KnecMonitorModal({
  uid,
  adminName,
  releases,
  students,
  onSelectStudent,
  onClose,
}: KnecMonitorModalProps) {
  const availableYears = useMemo(() => {
    const yearSet = new Set<number>([2026, 2025]);
    releases.forEach((r) => yearSet.add(r.examYear));
    students.forEach((s) => yearSet.add(s.kcseYear));
    return Array.from(yearSet).sort((a, b) => b - a);
  }, [releases, students]);

  const [selectedYear, setSelectedYear] = useState<number>(availableYears[0] ?? 2026);
  const currentRelease = useMemo(
    () => releases.find((r) => r.examYear === selectedYear) ?? null,
    [releases, selectedYear],
  );

  const [status, setStatus] = useState<KnecReleaseStatus>(
    currentRelease?.status ?? 'Pending Release',
  );
  const [releaseDate, setReleaseDate] = useState<string>(
    currentRelease?.releaseDate ?? 'Expected Jan 2027',
  );
  const [portalUrl, setPortalUrl] = useState<string>(
    currentRelease?.portalUrl ?? 'https://results.knec.ac.ke',
  );
  const [announcementNote, setAnnouncementNote] = useState<string>(
    currentRelease?.announcementNote ?? '',
  );
  const [customYearInput, setCustomYearInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSelectYear = (year: number) => {
    setSelectedYear(year);
    setSavedFlag(false);
    setErrorMsg(null);
    const match = releases.find((r) => r.examYear === year) ?? null;
    setStatus(match?.status ?? 'Pending Release');
    setReleaseDate(
      match?.releaseDate ??
        (year <= 2025 ? `${year + 1}-01-10` : `Expected Jan ${year + 1}`),
    );
    setPortalUrl(match?.portalUrl ?? 'https://results.knec.ac.ke');
    setAnnouncementNote(match?.announcementNote ?? '');
  };

  const awaitingInYear = useMemo(
    () =>
      students.filter(
        (s) => s.kcseYear === selectedYear && s.kcseGrade === 'Awaiting',
      ),
    [students, selectedYear],
  );

  const totalInYear = useMemo(
    () => students.filter((s) => s.kcseYear === selectedYear).length,
    [students, selectedYear],
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedFlag(false);
    setErrorMsg(null);
    try {
      await upsertKnecRelease({
        uid,
        updatedByName: adminName,
        existing: currentRelease,
        examYear: selectedYear,
        status,
        releaseDate,
        portalUrl,
        announcementNote:
          announcementNote.trim() ||
          (status === 'Released'
            ? `KNEC ${selectedYear} KCSE Form Four results are released. Update awaiting student grades and assign pathways.`
            : `${selectedYear} KCSE cohort awaiting official KNEC release.`),
      });
      setSavedFlag(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save KNEC status.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickReleaseToggle = async () => {
    const nextStatus: KnecReleaseStatus =
      status === 'Released' ? 'Pending Release' : 'Released';
    const nextDate =
      nextStatus === 'Released'
        ? new Date().toISOString().slice(0, 10)
        : `Expected Jan ${selectedYear + 1}`;
    const nextNote =
      nextStatus === 'Released'
        ? `KNEC ${selectedYear} KCSE Form Four results officially released. Review awaiting students below to record grades and assign scholarships or courses.`
        : `${selectedYear} KCSE cohort awaiting official KNEC release.`;

    setStatus(nextStatus);
    setReleaseDate(nextDate);
    setAnnouncementNote(nextNote);
    setSaving(true);
    setSavedFlag(false);
    setErrorMsg(null);
    try {
      await upsertKnecRelease({
        uid,
        updatedByName: adminName,
        existing: currentRelease,
        examYear: selectedYear,
        status: nextStatus,
        releaseDate: nextDate,
        portalUrl,
        announcementNote: nextNote,
      });
      setSavedFlag(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update KNEC release alert.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddYear = () => {
    const yr = Number(customYearInput.trim());
    if (
      !Number.isInteger(yr) ||
      yr < VALIDATION_LIMITS.knecRelease.examYearMin ||
      yr > VALIDATION_LIMITS.knecRelease.examYearMax
    ) {
      return;
    }
    setCustomYearInput('');
    handleSelectYear(yr);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-start sm:items-center justify-center p-2.5 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="knec-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl my-2 sm:my-8 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id="knec-modal-title" className="font-display text-base sm:text-lg font-semibold text-slate-900">
              KNEC Form Four Results Alert Monitor
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Track official Kenya National Examinations Council (KNEC) KCSE releases and update awaiting graduates immediately.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close KNEC monitor"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 max-h-[calc(100dvh-7rem)] sm:max-h-[80vh] overflow-y-auto">
          {/* Exam Year Tabs */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto max-w-full">
              {availableYears.map((yr) => {
                const rel = releases.find((r) => r.examYear === yr);
                const isReleased = rel?.status === 'Released';
                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => handleSelectYear(yr)}
                    className={`px-3 py-2 sm:py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 font-mono tabular-nums ${
                      selectedYear === yr
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    KCSE {yr} · {isReleased ? 'Released' : 'Pending'}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <input
                type="number"
                value={customYearInput}
                onChange={(e) => setCustomYearInput(e.target.value)}
                placeholder="Year"
                min={2010}
                max={2035}
                className="w-24 sm:w-20 px-2.5 py-2 sm:py-1.5 rounded-lg border border-slate-200 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
              <button
                type="button"
                onClick={handleAddYear}
                className="inline-flex items-center gap-1 px-3 py-2 sm:px-2.5 sm:py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Plus className="w-3.5 h-3.5" />
                Year
              </button>
            </div>
          </div>

          {/* Quick Release Action Strip */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {status === 'Released' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                ) : (
                  <BellRing className="w-4 h-4 text-amber-700 shrink-0" />
                )}
                <span className="font-display text-sm font-semibold text-slate-900">
                  KCSE {selectedYear}:{' '}
                  <span className={status === 'Released' ? 'text-emerald-700' : 'text-amber-700'}>
                    {status === 'Released' ? 'Results Released' : 'Pending KNEC Release'}
                  </span>
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1 tabular-nums">
                {totalInYear} tracked student(s) in {selectedYear} cohort ·{' '}
                <span className="font-medium text-slate-800">
                  {awaitingInYear.length} awaiting grade update
                </span>
              </p>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={() => void handleQuickReleaseToggle()}
              className={`w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                status === 'Released'
                  ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  : 'bg-teal-700 text-white hover:bg-teal-800'
              }`}
            >
              {status === 'Released'
                ? 'Revert to Pending'
                : 'Mark KNEC Results Released'}
            </button>
          </div>

          {/* Official KNEC Portal Verification Helper */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 text-xs text-slate-600 border-b border-slate-200 pb-4">
            <span>
              Verify candidate results on the official KNEC portal or via Kenya SMS code{' '}
              <span className="font-mono font-medium text-slate-900">20076</span> (Index Number + KCSE).
            </span>
            <a
              href={portalUrl || 'https://results.knec.ac.ke'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-teal-700 font-medium hover:underline whitespace-nowrap shrink-0"
            >
              <span>results.knec.ac.ke</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Detailed Status Form */}
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  KNEC Release Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as KnecReleaseStatus)}
                  className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                >
                  {KNEC_RELEASE_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Release / Expected Date
                </label>
                <input
                  type="text"
                  maxLength={VALIDATION_LIMITS.knecRelease.releaseDateMax}
                  value={releaseDate}
                  onChange={(e) => setReleaseDate(e.target.value)}
                  placeholder="e.g. 2026-11-27"
                  className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Official KNEC Portal URL
                </label>
                <input
                  type="url"
                  maxLength={VALIDATION_LIMITS.knecRelease.portalUrlMax}
                  value={portalUrl}
                  onChange={(e) => setPortalUrl(e.target.value)}
                  className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Coordinator Alert Note
              </label>
              <textarea
                rows={2}
                maxLength={VALIDATION_LIMITS.knecRelease.announcementNoteMax}
                value={announcementNote}
                onChange={(e) => setAnnouncementNote(e.target.value)}
                placeholder="Instructions for CBO coordinators once KNEC results are out..."
                className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            {errorMsg && (
              <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {errorMsg}
              </p>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                {savedFlag && (
                  <span className="text-xs font-medium text-teal-800">
                    KNEC alert settings saved for all CBO coordinators.
                  </span>
                )}
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 min-h-[44px] sm:min-h-[38px] rounded-lg bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Alert Details'}
              </button>
            </div>
          </form>

          {/* Awaiting Students List for Quick Grade Entry */}
          <section className="pt-4 border-t border-slate-200">
            <h3 className="font-display text-sm font-semibold text-slate-900 mb-2">
              {selectedYear} Graduates Currently Marked &ldquo;Awaiting&rdquo; ({awaitingInYear.length})
            </h3>
            {awaitingInYear.length === 0 ? (
              <p className="text-xs text-slate-500">
                All tracked {selectedYear} graduates already have a recorded KCSE grade.
              </p>
            ) : (
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg bg-white">
                {awaitingInYear.map((stu) => (
                  <div
                    key={stu.id}
                    className="px-3.5 sm:px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {stu.fullName}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {stu.communityId} · {stu.secondarySchool} · {stu.zone}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectStudent(stu);
                      }}
                      className="w-full sm:w-auto px-3 py-2 sm:py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-teal-700 hover:bg-teal-50 transition-colors whitespace-nowrap shrink-0"
                    >
                      Enter KCSE Grade
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
