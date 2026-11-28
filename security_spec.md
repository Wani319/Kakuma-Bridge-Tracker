# Kakuma Bridge Security Specification (Phase 0)

## 1. Data Invariants
1. **Default Deny**: Every unmatched path is denied (`match /{document=**} { allow read, write: if false; }`).
2. **Verified Email Mandate**: No authenticated read or write is permitted unless `request.auth != null && request.auth.token.email_verified == true`.
3. **Zero Self-Assigned Privilege Escalation**: Non-super-admin users creating `/admins/{uid}` may ONLY create their own document (`uid == request.auth.uid`) with `role == 'cbo_admin'` and `status == 'pending'`. Only the bootstrapped super admin (`amoswani27@gmail.com` with `email_verified == true`) may create or update an admin profile to `status == 'active'` or `role == 'super_admin'`.
4. **PII Isolation**: Student records (`/students/{studentId}`), pathways, and mentorship sessions contain personal contact and academic records and are strictly readable/writable only by verified active administrators (`isSuperAdmin() || isActiveAdmin()`). Administrator profiles (`/admins/{adminUid}`) can only be read individually by the owner or an active admin, and listed only by the super admin or scoped to `resource.data.uid == request.auth.uid`.
5. **Master Gate Subcollections**: Every `/students/{studentId}/pathways/{pathwayId}` and `/students/{studentId}/sessions/{sessionId}` document requires the parent `/students/{studentId}` document to exist (`exists(...)`), and `data.studentId == studentId`.
6. **Temporal Integrity & Immortal Ownership**: `createdAt == request.time` on creation; `createdAt` and creator/owner UIDs (`uid`, `createdByUid`, `assignedByUid`, `loggedByUid`) are immutable after creation; `updatedAt == request.time` on every update.
7. **Strict Key & Boundary Enforcement**: All writes run `isValid[Entity](incoming())` checking exact key allowlists (`hasAll` + `hasOnly`), `isValidId(docId)` on single-doc operations, string `.size()` bounds on every string, and array size + element type checks on every list.
8. **CBO–BPO Partnership Isolation**: `/bpoPartnerships/{partnershipId}` listings and mutations require `isActiveAdmin()`, strictly validate `slotsAvailable` bounds, allowed `opportunityType`/`workMode`/`partnershipStatus` enums, and immutable `createdByUid`/`createdAt`.

## 2. The "Dirty Dozen" Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Student Read**: `get /students/stu_01` with `auth = null`.
2. **Unverified Email Admin Spoof**: `list /students` with `auth = { email: 'amoswani27@gmail.com', email_verified: false }`.
3. **Self-Assigned Active Admin Creation**: User `u_attacker` creates `/admins/u_attacker` with `{ role: 'super_admin', status: 'active' }`.
4. **Admin Privilege Escalation Update**: Pending admin `u_pending` updates `/admins/u_pending` changing `status: 'active'` or `role: 'super_admin'`.
5. **Cross-Admin PII Listing**: Non-super-admin `u_other` calls `list /admins` without scoping to `uid == request.auth.uid`.
6. **Pending Admin Student Scraping**: User with `/admins/u_pending` (`status: 'pending'`) attempts `list /students` or `get /students/stu_01`.
7. **Shadow Ghost Field Injection**: Active admin creates `/students/stu_02` with an undeclared ghost field `{ ..., isVerifiedOverride: true }`.
8. **ID Poisoning / Resource Exhaustion**: Active admin creates `/students/${'x'.repeat(200)}` or `/students/bad$id` failing `isValidId()`.
9. **Oversized String Denial-of-Wallet**: Active admin creates `/students/stu_03` with `notes` of length `5000` (exceeding `1000`).
10. **Array Element Type Poisoning**: Active admin creates `/students/stu_04` with `interests: [12345]` instead of strings, or `interests.length > 8`.
11. **Orphaned Subcollection Write**: Active admin creates `/students/nonexistent_stu/pathways/pw_01` where parent `/students/nonexistent_stu` does not exist.
12. **Immortal Field / Timestamp Forgery**: Active admin updates `/students/stu_01` modifying `createdByUid` or setting `updatedAt` to a client timestamp instead of `request.time`.
