import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { Check, ShieldCheck, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  updateAdminAccessBySuperAdmin,
  updateOwnAdminProfile,
} from '../lib/firestoreService';
import { CAMP_ZONES, VALIDATION_LIMITS } from '../lib/validation';
import type { AdminProfile, AdminRole, AdminStatus } from '../types';

export function AdminProfilesView() {
  const { user, adminProfile, isSuperAdmin } = useAuth();
  const [fullName, setFullName] = useState(adminProfile?.fullName ?? '');
  const [organization, setOrganization] = useState(adminProfile?.organization ?? '');
  const [phone, setPhone] = useState(adminProfile?.phone ?? '');
  const [zoneFocus, setZoneFocus] = useState(adminProfile?.zoneFocus ?? 'All Zones');
  const [bio, setBio] = useState(adminProfile?.bio ?? '');
  const [savingOwn, setSavingOwn] = useState(false);
  const [savedOwn, setSavedOwn] = useState(false);
  const [ownError, setOwnError] = useState<string | null>(null);

  const [allAdmins, setAllAdmins] = useState<AdminProfile[]>([]);
  const [updatingUid, setUpdatingUid] = useState<string | null>(null);

  useEffect(() => {
    if (adminProfile) {
      setFullName(adminProfile.fullName);
      setOrganization(adminProfile.organization);
      setPhone(adminProfile.phone);
      setZoneFocus(adminProfile.zoneFocus || 'All Zones');
      setBio(adminProfile.bio);
    }
  }, [adminProfile]);

  useEffect(() => {
    if (!isSuperAdmin) return;
    const unsub = onSnapshot(
      query(collection(db, 'admins'), orderBy('createdAt', 'desc')),
      (snap) => {
        setAllAdmins(snap.docs.map((d) => d.data() as AdminProfile));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'admins'),
    );
    return () => unsub();
  }, [isSuperAdmin]);

  const handleSaveOwn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingOwn(true);
    setSavedOwn(false);
    setOwnError(null);
    try {
      await updateOwnAdminProfile(user.uid, {
        fullName,
        organization,
        phone,
        zoneFocus,
        bio,
      });
      setSavedOwn(true);
    } catch (err) {
      setOwnError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSavingOwn(false);
    }
  };

  const handleRoleStatusChange = async (
    target: AdminProfile,
    role: AdminRole,
    status: AdminStatus,
  ) => {
    setUpdatingUid(target.uid);
    try {
      await updateAdminAccessBySuperAdmin(
        target.uid,
        { role, status },
        target,
      );
    } finally {
      setUpdatingUid(null);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
          Administrator Profile &amp; Access Governance
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Manage your verified CBO coordinator identity and review security permissions across Kakuma Bridge.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Own Secure Profile */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-4 sm:p-6">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 mb-5">
            <div className="min-w-0">
              <h2 className="font-display text-base font-semibold text-slate-900">
                My Administrator Profile
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 break-words">
                {adminProfile?.email ?? user?.email} ·{' '}
                <span className="font-medium text-teal-700">
                  {adminProfile?.role === 'super_admin'
                    ? 'Lead Super Admin'
                    : adminProfile?.role === 'mentor_coordinator'
                      ? 'Mentor Coordinator'
                      : 'CBO Administrator'}
                </span>{' '}
                ·{' '}
                <span className="text-emerald-700 font-medium">
                  {adminProfile?.status ?? 'active'}
                </span>
              </p>
            </div>
            <ShieldCheck className="w-5 h-5 text-teal-700 shrink-0" />
          </div>

          <form onSubmit={handleSaveOwn} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Full Name *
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
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  CBO / Organization *
                </label>
                <input
                  type="text"
                  required
                  minLength={VALIDATION_LIMITS.adminProfile.organizationMin}
                  maxLength={VALIDATION_LIMITS.adminProfile.organizationMax}
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Coordination Phone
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
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Zone Coverage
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
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Coordinator Bio &amp; Focus
              </label>
              <textarea
                rows={3}
                maxLength={VALIDATION_LIMITS.adminProfile.bioMax}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            {ownError && (
              <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {ownError}
              </p>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <div>
                {savedOwn && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-800">
                    <Check className="w-4 h-4" />
                    Profile saved securely
                  </span>
                )}
              </div>
              <button
                type="submit"
                disabled={savingOwn}
                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 min-h-[44px] sm:min-h-[38px] rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 disabled:opacity-50 transition-colors"
              >
                {savingOwn ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        </section>

        {/* Access Governance Panel */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-4 sm:p-6">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 mb-4">
            <div className="min-w-0">
              <h2 className="font-display text-base font-semibold text-slate-900">
                {isSuperAdmin ? 'CBO Administrator Directory' : 'Account Security & Privacy'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isSuperAdmin
                  ? 'Approve pending CBO coordinators or update access status.'
                  : 'Your account uses verified Google Sign-In and role-gated Firestore rules.'}
              </p>
            </div>
            <UserCheck className="w-5 h-5 text-slate-500 shrink-0" />
          </div>

          {!isSuperAdmin ? (
            <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
              <p>
                Student contact details, KCSE grades, and mentorship logs are strictly protected by server-enforced Firestore Security Rules.
              </p>
              <p>
                Only verified administrators approved by the lead secretariat can view or update Form Four graduate pathways. Role or status changes require Super Admin authorization.
              </p>
            </div>
          ) : allAdmins.length === 0 ? (
            <p className="text-sm text-slate-500">No administrator profiles recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-200">
              {allAdmins.map((adm) => {
                const isSelf = adm.uid === user?.uid;
                return (
                  <div key={adm.uid} className="py-3.5 first:pt-0 last:pb-0 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {adm.fullName} {isSelf ? '(You)' : ''}
                        </p>
                        <p className="text-xs text-slate-500 break-words">
                          {adm.email} · {adm.organization} · {adm.zoneFocus}
                        </p>
                      </div>
                      <span
                        className={`text-xs font-medium shrink-0 ${
                          adm.status === 'active'
                            ? 'text-emerald-700'
                            : adm.status === 'pending'
                              ? 'text-amber-700'
                              : 'text-red-700'
                        }`}
                      >
                        {adm.status}
                      </span>
                    </div>

                    {!isSelf && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <select
                          aria-label={`Role for ${adm.fullName}`}
                          disabled={updatingUid === adm.uid}
                          value={adm.role}
                          onChange={(e) =>
                            void handleRoleStatusChange(
                              adm,
                              e.target.value as AdminRole,
                              adm.status,
                            )
                          }
                          className="flex-1 sm:flex-initial min-w-0 px-2.5 py-2 sm:py-1 rounded-lg border border-slate-200 text-xs bg-white text-slate-700"
                        >
                          <option value="cbo_admin">CBO Admin</option>
                          <option value="mentor_coordinator">Mentor Coordinator</option>
                          <option value="super_admin">Super Admin</option>
                        </select>

                        {adm.status !== 'active' && (
                          <button
                            type="button"
                            disabled={updatingUid === adm.uid}
                            onClick={() =>
                              void handleRoleStatusChange(adm, adm.role, 'active')
                            }
                            className="px-3 py-2 sm:py-1 rounded-lg bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 disabled:opacity-50"
                          >
                            Approve Access
                          </button>
                        )}

                        {adm.status === 'active' && (
                          <button
                            type="button"
                            disabled={updatingUid === adm.uid}
                            onClick={() =>
                              void handleRoleStatusChange(adm, adm.role, 'suspended')
                            }
                            className="px-3 py-2 sm:py-1 rounded-lg border border-red-200 text-red-700 text-xs font-medium hover:bg-red-50 disabled:opacity-50"
                          >
                            Suspend
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
