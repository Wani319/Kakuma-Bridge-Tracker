import React, { useEffect, useState } from 'react';
import { Clock, LogOut, ShieldAlert, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { updateOwnAdminProfile } from '../lib/firestoreService';
import { CAMP_ZONES, SUPER_ADMIN_EMAIL, VALIDATION_LIMITS } from '../lib/validation';
import { AppFooter } from './AppFooter';
import { BrandLogo } from './BrandLogo';
import { LanguageSelector } from './LanguageSelector';

export function PendingAccessView() {
  const { user, adminProfile, logout } = useAuth();
  const { t } = useLanguage();
  const [fullName, setFullName] = useState('');
  const [organization, setOrganization] = useState('');
  const [phone, setPhone] = useState('');
  const [zoneFocus, setZoneFocus] = useState('All Zones');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (adminProfile) {
      setFullName(adminProfile.fullName);
      setOrganization(adminProfile.organization);
      setPhone(adminProfile.phone);
      setZoneFocus(adminProfile.zoneFocus || 'All Zones');
      setBio(adminProfile.bio);
    }
  }, [adminProfile]);

  const isSuspended = adminProfile?.status === 'suspended';

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setErrorMsg(null);
    setSavedNotice(false);
    try {
      await updateOwnAdminProfile(user.uid, {
        fullName,
        organization,
        phone,
        zoneFocus,
        bio,
      });
      setSavedNotice(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col overflow-x-hidden">
      <header className="bg-white border-b border-slate-200 px-3 sm:px-6 py-2 sm:py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-2 sm:gap-3">
          <BrandLogo />
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <LanguageSelector compact />
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-2 min-h-[40px] sm:min-h-[38px] rounded-lg border border-slate-200 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              {t('nav.signOut')}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-8">
          <div className="flex items-start gap-3 mb-5">
            {isSuspended ? (
              <ShieldAlert className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
            ) : (
              <Clock className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
            )}
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                {isSuspended
                  ? 'Administrator access suspended'
                  : 'Administrator verification pending'}
              </h1>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed break-words">
                {isSuspended
                  ? `Your access to student records has been suspended. Contact ${SUPER_ADMIN_EMAIL} if you believe this is an error.`
                  : `Signed in as ${user?.email}. To protect Form Four student privacy, a lead administrator (${SUPER_ADMIN_EMAIL}) must activate your CBO coordinator profile before you can view student records.`}
              </p>
            </div>
          </div>

          {!isSuspended && (
            <form onSubmit={handleSave} className="space-y-4 pt-5 border-t border-slate-200">
              <h2 className="font-display text-sm font-semibold text-slate-900">
                Complete your CBO coordinator profile
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    minLength={VALIDATION_LIMITS.adminProfile.fullNameMin}
                    maxLength={VALIDATION_LIMITS.adminProfile.fullNameMax}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Organization / CBO
                  </label>
                  <input
                    type="text"
                    required
                    minLength={VALIDATION_LIMITS.adminProfile.organizationMin}
                    maxLength={VALIDATION_LIMITS.adminProfile.organizationMax}
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="e.g. Kakuma Youth Bridge CBO"
                    className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    maxLength={VALIDATION_LIMITS.adminProfile.phoneMax}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+254 7..."
                    className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Zone Focus
                  </label>
                  <select
                    value={zoneFocus}
                    onChange={(e) => setZoneFocus(e.target.value)}
                    className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                  >
                    <option value="All Zones">All Zones</option>
                    {CAMP_ZONES.map((z) => (
                      <option key={z} value={z}>
                        {z}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Role &amp; Mentorship Focus
                </label>
                <textarea
                  rows={3}
                  maxLength={VALIDATION_LIMITS.adminProfile.bioMax}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Briefly describe your CBO role or mentorship area..."
                  className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>

              {errorMsg && (
                <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {errorMsg}
                </p>
              )}

              {savedNotice && (
                <p className="inline-flex items-center gap-1.5 text-sm text-teal-800">
                  <Check className="w-4 h-4" />
                  Profile updated and ready for approval.
                </p>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full sm:w-auto px-4 py-2.5 sm:py-2 min-h-[44px] sm:min-h-[38px] rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 disabled:opacity-50 transition-colors"
                >
                  {saving ? 'Saving...' : 'Update Request Profile'}
                </button>
              </div>
            </form>
          )}
        </div>
      </main>

      <AppFooter />
    </div>
  );
}
