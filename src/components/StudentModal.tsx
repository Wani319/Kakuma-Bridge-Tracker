import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  CAMP_ZONES,
  deriveQualificationTier,
  KCSE_GRADES,
  PATHWAY_STATUSES,
  PREFERRED_TRACKS,
  VALIDATION_LIMITS,
} from '../lib/validation';
import { createStudent, updateStudent, type StudentInput } from '../lib/firestoreService';
import type { Student } from '../types';

interface StudentModalProps {
  uid: string;
  student?: Student | null;
  defaultOrg?: string;
  onClose: () => void;
}

export function StudentModal({ uid, student, defaultOrg = '', onClose }: StudentModalProps) {
  const isEditing = Boolean(student);
  const [form, setForm] = useState<StudentInput>({
    fullName: student?.fullName ?? '',
    communityId:
      student?.communityId ?? `KB-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 899)}`,
    zone: student?.zone ?? 'Kakuma 1',
    secondarySchool: student?.secondarySchool ?? '',
    kcseYear: student?.kcseYear ?? 2025,
    kcseGrade: student?.kcseGrade ?? 'D+',
    pathwayStatus: student?.pathwayStatus ?? 'Idle / Seeking Pathway',
    interestsRaw: student?.interests?.join(', ') ?? '',
    preferredTrack: student?.preferredTrack ?? 'TVET / Vocational Course',
    phone: student?.phone ?? '',
    guardianContact: student?.guardianContact ?? '',
    assignedCbo: student?.assignedCbo ?? defaultOrg,
    assignedMentorName: student?.assignedMentorName ?? '',
    notes: student?.notes ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const derivedTier = deriveQualificationTier(form.kcseGrade);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      if (isEditing && student) {
        await updateStudent(student.id, form);
      } else {
        await createStudent(uid, form);
      }
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save graduate record.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-start sm:items-center justify-center p-2.5 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl my-2 sm:my-8 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start sm:items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-slate-200">
          <div className="min-w-0">
            <h2 id="student-modal-title" className="font-display text-base sm:text-lg font-semibold text-slate-900">
              {isEditing ? 'Edit Form Four Graduate' : 'Register Form Four Graduate'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Qualification Tier: {derivedTier}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 max-h-[calc(100dvh-7rem)] sm:max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                minLength={VALIDATION_LIMITS.student.fullNameMin}
                maxLength={VALIDATION_LIMITS.student.fullNameMax}
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="e.g. Amani Nyok Deng"
                className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Tracker ID *
              </label>
              <input
                type="text"
                required
                minLength={VALIDATION_LIMITS.student.communityIdMin}
                maxLength={VALIDATION_LIMITS.student.communityIdMax}
                value={form.communityId}
                onChange={(e) => setForm({ ...form, communityId: e.target.value })}
                className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Form Four Secondary School *
              </label>
              <input
                type="text"
                required
                minLength={VALIDATION_LIMITS.student.secondarySchoolMin}
                maxLength={VALIDATION_LIMITS.student.secondarySchoolMax}
                value={form.secondarySchool}
                onChange={(e) => setForm({ ...form, secondarySchool: e.target.value })}
                placeholder="e.g. Kakuma Refugee Secondary School"
                className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Camp Zone / Community *
              </label>
              <select
                value={form.zone}
                onChange={(e) =>
                  setForm({ ...form, zone: e.target.value as StudentInput['zone'] })
                }
                className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
              >
                {CAMP_ZONES.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                KCSE Year *
              </label>
              <input
                type="number"
                required
                min={VALIDATION_LIMITS.student.kcseYearMin}
                max={VALIDATION_LIMITS.student.kcseYearMax}
                value={form.kcseYear}
                onChange={(e) =>
                  setForm({ ...form, kcseYear: Number(e.target.value) || 2025 })
                }
                className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                KCSE Mean Grade *
              </label>
              <select
                value={form.kcseGrade}
                onChange={(e) =>
                  setForm({ ...form, kcseGrade: e.target.value as StudentInput['kcseGrade'] })
                }
                className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
              >
                {KCSE_GRADES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Current Engagement *
              </label>
              <select
                value={form.pathwayStatus}
                onChange={(e) =>
                  setForm({
                    ...form,
                    pathwayStatus: e.target.value as StudentInput['pathwayStatus'],
                  })
                }
                className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
              >
                {PATHWAY_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Preferred Pathway Track
              </label>
              <select
                value={form.preferredTrack}
                onChange={(e) =>
                  setForm({
                    ...form,
                    preferredTrack: e.target.value as StudentInput['preferredTrack'],
                  })
                }
                className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
              >
                {PREFERRED_TRACKS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Skills &amp; Career Interests (comma-separated)
              </label>
              <input
                type="text"
                value={form.interestsRaw}
                onChange={(e) => setForm({ ...form, interestsRaw: e.target.value })}
                placeholder="e.g. Solar PV, Nursing Aid, Digital Literacy"
                className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Student Phone
              </label>
              <input
                type="text"
                maxLength={VALIDATION_LIMITS.student.phoneMax}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+254 7..."
                className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Guardian / Block Contact
              </label>
              <input
                type="text"
                maxLength={VALIDATION_LIMITS.student.guardianContactMax}
                value={form.guardianContact}
                onChange={(e) => setForm({ ...form, guardianContact: e.target.value })}
                placeholder="Name & block location"
                className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Assigned CBO / Organization
              </label>
              <input
                type="text"
                maxLength={VALIDATION_LIMITS.student.assignedCboMax}
                value={form.assignedCbo}
                onChange={(e) => setForm({ ...form, assignedCbo: e.target.value })}
                placeholder="e.g. Kakuma Youth Bridge CBO"
                className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Assigned Mentor Name
              </label>
              <input
                type="text"
                maxLength={VALIDATION_LIMITS.student.assignedMentorNameMax}
                value={form.assignedMentorName}
                onChange={(e) => setForm({ ...form, assignedMentorName: e.target.value })}
                placeholder="e.g. Grace Akello or Unassigned"
                className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Counselor &amp; Transition Notes
            </label>
            <textarea
              rows={3}
              maxLength={VALIDATION_LIMITS.student.notesMax}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Background, readiness for courses/mentorship, or outreach priorities..."
              className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>

          {errorMsg && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {errorMsg}
            </p>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2.5 sm:py-2 min-h-[44px] sm:min-h-[38px] rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto px-4 py-2.5 sm:py-2 min-h-[44px] sm:min-h-[38px] rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 disabled:opacity-50 transition-colors"
            >
              {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Register Graduate'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
