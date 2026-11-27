import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
  DELIVERY_MODES,
  OPPORTUNITY_CATEGORIES,
  OPPORTUNITY_STATUSES,
  QUALIFICATION_TIERS,
  VALIDATION_LIMITS,
} from '../lib/validation';
import {
  createOpportunity,
  updateOpportunity,
  type OpportunityInput,
} from '../lib/firestoreService';
import type { Opportunity, QualificationTier } from '../types';

interface OpportunityModalProps {
  uid: string;
  opportunity?: Opportunity | null;
  defaultOrg?: string;
  onClose: () => void;
}

export function OpportunityModal({
  uid,
  opportunity,
  defaultOrg = '',
  onClose,
}: OpportunityModalProps) {
  const isEditing = Boolean(opportunity);
  const [form, setForm] = useState<OpportunityInput>({
    title: opportunity?.title ?? '',
    category: opportunity?.category ?? 'Course',
    providerOrg: opportunity?.providerOrg ?? defaultOrg,
    eligibleTiers: opportunity?.eligibleTiers ?? [
      'Vocational & Bridging (D+ & Below)',
      'Diploma & Technical (C to C-)',
    ],
    minGradeLabel: opportunity?.minGradeLabel ?? 'D and above (Bridging Open)',
    deliveryMode: opportunity?.deliveryMode ?? 'In-Person (Kakuma)',
    duration: opportunity?.duration ?? '6 Months',
    deadline: opportunity?.deadline ?? 'Rolling Intake',
    seatsAvailable: opportunity?.seatsAvailable ?? 25,
    status: opportunity?.status ?? 'Open',
    description: opportunity?.description ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
      if (isEditing && opportunity) {
        await updateOpportunity(opportunity.id, form);
      } else {
        await createOpportunity(uid, form);
      }
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save opportunity.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="opp-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl my-8 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 id="opp-modal-title" className="font-display text-lg font-semibold text-slate-900">
            {isEditing ? 'Edit Opportunity' : 'Publish Opportunity'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Program / Opportunity Title *
              </label>
              <input
                type="text"
                required
                minLength={VALIDATION_LIMITS.opportunity.titleMin}
                maxLength={VALIDATION_LIMITS.opportunity.titleMax}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Solar PV Installation Certificate"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Category *
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({
                    ...form,
                    category: e.target.value as OpportunityInput['category'],
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
              >
                {OPPORTUNITY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Provider Organization / CBO *
              </label>
              <input
                type="text"
                required
                minLength={VALIDATION_LIMITS.opportunity.providerOrgMin}
                maxLength={VALIDATION_LIMITS.opportunity.providerOrgMax}
                value={form.providerOrg}
                onChange={(e) => setForm({ ...form, providerOrg: e.target.value })}
                placeholder="e.g. Danish Refugee Council"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Minimum Grade / Entry Requirement
              </label>
              <input
                type="text"
                required
                maxLength={VALIDATION_LIMITS.opportunity.minGradeLabelMax}
                value={form.minGradeLabel}
                onChange={(e) => setForm({ ...form, minGradeLabel: e.target.value })}
                placeholder="e.g. Open to D- through C"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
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
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-xs cursor-pointer transition-colors ${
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Delivery Mode
              </label>
              <select
                value={form.deliveryMode}
                onChange={(e) =>
                  setForm({
                    ...form,
                    deliveryMode: e.target.value as OpportunityInput['deliveryMode'],
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
              >
                {DELIVERY_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Duration
              </label>
              <input
                type="text"
                required
                maxLength={VALIDATION_LIMITS.opportunity.durationMax}
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                placeholder="e.g. 6 Months"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as OpportunityInput['status'],
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
              >
                {OPPORTUNITY_STATUSES.map((s) => (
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
                Application Deadline
              </label>
              <input
                type="text"
                required
                maxLength={VALIDATION_LIMITS.opportunity.deadlineMax}
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                placeholder="e.g. 2026-12-20 or Rolling Intake"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Available Seats
              </label>
              <input
                type="number"
                required
                min={0}
                max={VALIDATION_LIMITS.opportunity.seatsMax}
                value={form.seatsAvailable}
                onChange={(e) =>
                  setForm({ ...form, seatsAvailable: Number(e.target.value) || 0 })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Program Details &amp; Support Included *
            </label>
            <textarea
              rows={3}
              required
              minLength={VALIDATION_LIMITS.opportunity.descriptionMin}
              maxLength={VALIDATION_LIMITS.opportunity.descriptionMax}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe what graduates gain, stipend or toolkits if any, and how CBOs refer candidates..."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>

          {errorMsg && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 disabled:opacity-50 transition-colors"
            >
              {saving ? 'Saving...' : isEditing ? 'Save Opportunity' : 'Publish Opportunity'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
