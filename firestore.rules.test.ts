/**
 * Security Rules Verification Suite (Phase 0 Dirty Dozen)
 * Documents and verifies expected PERMISSION_DENIED vs ALLOWED invariants
 * against DRAFT_firestore.rules / firestore.rules.
 */

export interface DirtyDozenCase {
  id: string;
  description: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  expected: 'PERMISSION_DENIED' | 'ALLOWED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 'DD-01',
    description: 'Unauthenticated read on /students/{studentId}',
    operation: 'get',
    path: '/students/stu_01',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02',
    description: 'Unverified email spoofing super admin email',
    operation: 'list',
    path: '/students',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03',
    description: 'Non-super-admin attempts to self-assign super_admin and active status',
    operation: 'create',
    path: '/admins/u_attacker',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04',
    description: 'Pending admin attempts to escalate own status to active',
    operation: 'update',
    path: '/admins/u_pending',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05',
    description: 'Non-super-admin attempts blanket list on /admins',
    operation: 'list',
    path: '/admins',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    description: 'Pending admin attempts to read or list /students PII',
    operation: 'list',
    path: '/students',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    description: 'Shadow ghost field injection on student creation',
    operation: 'create',
    path: '/students/stu_shadow',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    description: 'ID poisoning with invalid characters or >128 length',
    operation: 'create',
    path: '/students/bad$id',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09',
    description: 'Oversized string Denial-of-Wallet attack on student notes (>1000 chars)',
    operation: 'create',
    path: '/students/stu_wallet',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10',
    description: 'Array element type poisoning in interests or eligibleTiers',
    operation: 'create',
    path: '/students/stu_arr',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11',
    description: 'Orphaned pathway write when parent student document does not exist',
    operation: 'create',
    path: '/students/missing_stu/pathways/pw_01',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    description: 'Immortal createdByUid or forged client timestamp on update',
    operation: 'update',
    path: '/students/stu_01',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-13',
    description: 'Pending admin or shadow-field write on /bpoPartnerships/{partnershipId}',
    operation: 'create',
    path: '/bpoPartnerships/bpo_shadow',
    expected: 'PERMISSION_DENIED',
  },
];
