import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  BPO_OPPORTUNITY_TYPES,
  BPO_PARTNERSHIP_STATUSES,
  BPO_WORK_MODES,
  QUALIFICATION_TIERS,
  VALIDATION_LIMITS,
} from '../lib/validation';
import {
  createBpoPartnership,
  updateBpoPartnership,
  type BpoPartnershipInput,
} from '../lib/firestoreService';
import type { BpoPartnership, QualificationTier } from '../types';

interface BpoPartnershipModalProps {
  uid: string;
  partnership?: BpoPartnership | null;
  defaultOrg?: string;
  onClose: () => void;
}

export function BpoPartnershipModal({
  uid,
  partnership,
  defaultOrg = '',
  onClose,
}: BpoPartnershipModalProps) {
  const isEditing = Boolean(partnership);
  const [form, setForm] = useState<BpoPartnershipInput>({
    bpoName: partnership?.bpoName ?? '',
    partnerCbo: partnership?.partnerCbo ?? defaultOrg,
    opportunityType: partnership?.opportunityType ?? 'Internship',
    roleTitle: partnership?.roleTitle ?? '',
    workMode: partnership?.workMode ?? 'Remote (Kakuma Hub)',
    eligibleTiers: partnership?.eligibleTiers ?? [
      'University Eligible (C+ & Above)',
      'Diploma & Technical (C to C-)',
    ],
    slotsAvailable: partnership?.slotsAvailable ?? 15,
    stipendOrPay: partnership?.stipendOrPay ?? 'KES 15,000 / mo stipend',
    partnershipStatus: partnership?.partnershipStatus ?? 'Recruiting Cohort',
    contactEmail: partnership?.contactEmail ?? '',
    requirements: partnership?.requirements ?? '',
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

  const toggleTier = (tier: QualificationTier) => {
    setForm((prev) => {
      const exists = prev.eligibleTiers.includes(tier);
      const next = exists
        ? prev.eligibleTiers.filter((t) => t !== tier)
        : [...prev.eligibleTiers, tier];
      return { ...prev, eligibleTiers: next };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      if (isEditing && partnership) {
        await updateBpoPartnership(partnership.id, form);
      } else {
        await createBpoPartnership(uid, form);
      }
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save CBO–BPO partnership.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-start sm:items-center justify-center p-2.5 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bpo-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl my-2 sm:my-8 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-slate-200">
          <h2 id="bpo-modal-title" className="font-display text-base sm:text-lg font-semibold text-slate-900">
            {isEditing ? 'Edit CBO–BPO Partnership' : 'Register CBO–BPO Partnership'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-4 sm:p-6 space-y-4 max-h-[calc(100dvh-7rem)] sm:max-h-[80vh] overflow-y-auto"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                BPO Employer / Impact Partner *
              </label>
              <input
                type="text"
                required
                minLength={VALIDATION_LIMITS.bpoPartnership.bpoNameMin}
                maxLength={VALIDATION_LIMITS.bpoPartnership.bpoNameMax}
                value={form.bpoName}
                onChange={(e) => setForm({ ...form, bpoName: e.target.value })}
                placeholder="e.g. Sama, Digital Divide Data, CloudFactory"
                className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Partner Local CBO *
              </label>
              <input
                type="text"
                required
                minLength={VALIDATION_LIMITS.bpoPartnership.partnerCboMin}
                maxLength={VALIDATION_LIMITS.bpoPartnership.partnerCboMax}
                value={form.partnerCbo}
                onChange={(e) => setForm({ ...form, partnerCbo: e.target.value })}
                placeholder="e.g. Kakuma Youth Bridge CBO"
                className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Internship / Work Role Title *
              </label>
              <input
                type="text"
                required
                minLength={VALIDATION_LIMITS.bpoPartnership.roleTitleMin}
                maxLength={VALIDATION_LIMITS.bpoPartnership.roleTitleMax}
                value={form.roleTitle}
                onChange={(e) => setForm({ ...form, roleTitle: e.target.value })}
                placeholder="e.g. Junior AI Data Annotator & QA Intern"
                className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Opportunity Type *
              </label>
              <select
                value={form.opportunityType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    opportunityType: e.target.value as BpoPartnershipInput['opportunityType'],
                  })
                }
                className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
              >
                {BPO_OPPORTUNITY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Work Mode *
              </label>
              <select
                value={form.workMode}
                onChange={(e) =>
                  setForm({
                    ...form,
                    workMode: e.target.value as BpoPartnershipInput['workMode'],
                  })
                }
                className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
              >
                {BPO_WORK_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Partnership Status *
              </label>
              <select
                value={form.partnershipStatus}
                onChange={(e) =>
                  setForm({
                    ...form,
                    partnershipStatus: e.target.value as BpoPartnershipInput['partnershipStatus'],
                  })
                }
                className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
              >
                {BPO_PARTNERSHIP_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Open Slots *
              </label>
              <input
                type="number"
                required
                min={0}
                max={VALIDATION_LIMITS.bpoPartnership.slotsMax}
                value={form.slotsAvailable}
                onChange={(e) =>
                  setForm({ ...form, slotsAvailable: Number(e.target.value) || 0 })
                }
                className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Stipend / Compensation *
              </label>
              <input
                type="text"
                required
                maxLength={VALIDATION_LIMITS.bpoPartnership.stipendOrPayMax}
                value={form.stipendOrPay}
                onChange={(e) => setForm({ ...form, stipendOrPay: e.target.value })}
                placeholder="e.g. KES 15,000 / mo training stipend"
                className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Partner Contact Email
              </label>
              <input
                type="email"
                maxLength={VALIDATION_LIMITS.bpoPartnership.contactEmailMax}
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                placeholder="e.g. talent@partnerbpo.com"
                className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">
              Eligible Form Four Qualification Tiers *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {QUALIFICATION_TIERS.map((tier) => {
                const checked = form.eligibleTiers.includes(tier);
                return (
                  <label
                    key={tier}
                    className={`flex items-center gap-2.5 px-3 py-2.5 sm:py-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                      checked
                        ? 'border-teal-700 bg-teal-50 text-teal-900 font-medium'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleTier(tier)}
                      className="accent-teal-700"
                    />
                    <span>{tier}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Screening Requirements &amp; CBO Readiness Support *
            </label>
            <textarea
              rows={3}
              required
              minLength={VALIDATION_LIMITS.bpoPartnership.requirementsMin}
              maxLength={VALIDATION_LIMITS.bpoPartnership.requirementsMax}
              value={form.requirements}
              onChange={(e) => setForm({ ...form, requirements: e.target.value })}
              placeholder="List typing speed, ID verification, KCSE minimum, and what workspace/internet support the partner CBO provides..."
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
              {saving ? 'Saving...' : isEditing ? 'Save Partnership' : 'Publish Partnership'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
