import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  deriveQualificationTier,
  sanitizeCommunityId,
  sanitizeInterests,
  sanitizeOptionalHttpUrl,
  sanitizeText,
  SUPER_ADMIN_EMAIL,
  VALIDATION_LIMITS,
} from './validation';
import {
  VERIFIED_BPO_PARTNERSHIPS,
  VERIFIED_OPPORTUNITIES,
} from './verifiedCatalog';
import type {
  AdminProfile,
  AdminRole,
  AdminStatus,
  BpoOpportunityType,
  BpoPartnershipStatus,
  BpoWorkMode,
  CampZone,
  DeliveryMode,
  KcseGrade,
  KnecRelease,
  KnecReleaseStatus,
  OpportunityCategory,
  OpportunityStatus,
  PathwayStage,
  PathwayStatus,
  PreferredTrack,
  QualificationTier,
  SessionType,
} from '../types';

export interface StudentInput {
  fullName: string;
  communityId: string;
  zone: CampZone;
  secondarySchool: string;
  kcseYear: number;
  kcseGrade: KcseGrade;
  pathwayStatus: PathwayStatus;
  interestsRaw: string;
  preferredTrack: PreferredTrack;
  phone: string;
  guardianContact: string;
  assignedCbo: string;
  assignedMentorName: string;
  notes: string;
}

export interface OpportunityInput {
  title: string;
  category: OpportunityCategory;
  providerOrg: string;
  eligibleTiers: QualificationTier[];
  minGradeLabel: string;
  deliveryMode: DeliveryMode;
  duration: string;
  deadline: string;
  seatsAvailable: number;
  status: OpportunityStatus;
  description: string;
  applicationUrl?: string;
}

export interface BpoPartnershipInput {
  bpoName: string;
  partnerCbo: string;
  opportunityType: BpoOpportunityType;
  roleTitle: string;
  workMode: BpoWorkMode;
  eligibleTiers: QualificationTier[];
  slotsAvailable: number;
  stipendOrPay: string;
  partnershipStatus: BpoPartnershipStatus;
  contactEmail: string;
  requirements: string;
}

export interface PathwayInput {
  studentId: string;
  opportunityId: string;
  opportunityTitle: string;
  category: OpportunityCategory;
  providerOrg: string;
  stage: PathwayStage;
  mentorName: string;
  actionNotes: string;
}

export interface SessionInput {
  studentId: string;
  mentorName: string;
  sessionType: SessionType;
  sessionDate: string;
  summary: string;
  nextStep: string;
}

export async function createOrEnsureAdminProfile(params: {
  uid: string;
  email: string;
  displayName: string;
}): Promise<void> {
  const path = `admins/${params.uid}`;
  const isSuper = params.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
  const fullName = sanitizeText(
    params.displayName || params.email.split('@')[0] || 'Coordinator',
    VALIDATION_LIMITS.adminProfile.fullNameMax,
  );
  const safeName =
    fullName.length >= VALIDATION_LIMITS.adminProfile.fullNameMin
      ? fullName
      : 'Coordinator';

  try {
    await setDoc(doc(db, 'admins', params.uid), {
      uid: params.uid,
      email: sanitizeText(params.email, VALIDATION_LIMITS.adminProfile.emailMax),
      fullName: safeName,
      organization: isSuper ? 'Kakuma Bridge Secretariat' : 'Partner CBO',
      role: isSuper ? 'super_admin' : 'cbo_admin',
      status: isSuper ? 'active' : 'pending',
      phone: '',
      zoneFocus: 'All Zones',
      bio: isSuper
        ? 'Lead administrator coordinating Form Four graduate pathways across Kakuma and Kalobeyei.'
        : '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateOwnAdminProfile(
  uid: string,
  updates: {
    fullName: string;
    organization: string;
    phone: string;
    zoneFocus: string;
    bio: string;
  },
): Promise<void> {
  const path = `admins/${uid}`;
  const fullName = sanitizeText(updates.fullName, VALIDATION_LIMITS.adminProfile.fullNameMax);
  const organization = sanitizeText(
    updates.organization,
    VALIDATION_LIMITS.adminProfile.organizationMax,
  );

  if (fullName.length < VALIDATION_LIMITS.adminProfile.fullNameMin) {
    throw new Error('Full name must be at least 2 characters.');
  }
  if (organization.length < VALIDATION_LIMITS.adminProfile.organizationMin) {
    throw new Error('Organization name must be at least 2 characters.');
  }

  try {
    await updateDoc(doc(db, 'admins', uid), {
      fullName,
      organization,
      phone: sanitizeText(updates.phone, VALIDATION_LIMITS.adminProfile.phoneMax),
      zoneFocus: sanitizeText(updates.zoneFocus, VALIDATION_LIMITS.adminProfile.zoneFocusMax),
      bio: sanitizeText(updates.bio, VALIDATION_LIMITS.adminProfile.bioMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateAdminAccessBySuperAdmin(
  adminUid: string,
  updates: {
    role: AdminRole;
    status: AdminStatus;
    zoneFocus?: string;
    organization?: string;
  },
  current: AdminProfile,
): Promise<void> {
  const path = `admins/${adminUid}`;
  try {
    await updateDoc(doc(db, 'admins', adminUid), {
      role: updates.role,
      status: updates.status,
      zoneFocus: sanitizeText(
        updates.zoneFocus ?? current.zoneFocus,
        VALIDATION_LIMITS.adminProfile.zoneFocusMax,
      ),
      organization: sanitizeText(
        updates.organization ?? current.organization,
        VALIDATION_LIMITS.adminProfile.organizationMax,
      ),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createStudent(uid: string, input: StudentInput): Promise<string> {
  const path = 'students';
  const fullName = sanitizeText(input.fullName, VALIDATION_LIMITS.student.fullNameMax);
  const secondarySchool = sanitizeText(
    input.secondarySchool,
    VALIDATION_LIMITS.student.secondarySchoolMax,
  );

  if (fullName.length < VALIDATION_LIMITS.student.fullNameMin) {
    throw new Error('Student full name must be at least 2 characters.');
  }
  if (secondarySchool.length < VALIDATION_LIMITS.student.secondarySchoolMin) {
    throw new Error('Secondary school name must be at least 2 characters.');
  }

  const kcseYear = Math.min(
    VALIDATION_LIMITS.student.kcseYearMax,
    Math.max(VALIDATION_LIMITS.student.kcseYearMin, Math.trunc(input.kcseYear)),
  );

  const payload = {
    fullName,
    communityId: sanitizeCommunityId(input.communityId),
    zone: input.zone,
    secondarySchool,
    kcseYear,
    kcseGrade: input.kcseGrade,
    qualificationTier: deriveQualificationTier(input.kcseGrade),
    pathwayStatus: input.pathwayStatus,
    interests: sanitizeInterests(input.interestsRaw),
    preferredTrack: input.preferredTrack,
    phone: sanitizeText(input.phone, VALIDATION_LIMITS.student.phoneMax),
    guardianContact: sanitizeText(
      input.guardianContact,
      VALIDATION_LIMITS.student.guardianContactMax,
    ),
    assignedCbo: sanitizeText(input.assignedCbo, VALIDATION_LIMITS.student.assignedCboMax),
    assignedMentorName: sanitizeText(
      input.assignedMentorName,
      VALIDATION_LIMITS.student.assignedMentorNameMax,
    ),
    notes: sanitizeText(input.notes, VALIDATION_LIMITS.student.notesMax),
    createdByUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = await addDoc(collection(db, 'students'), payload);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateStudent(studentId: string, input: StudentInput): Promise<void> {
  const path = `students/${studentId}`;
  const fullName = sanitizeText(input.fullName, VALIDATION_LIMITS.student.fullNameMax);
  const secondarySchool = sanitizeText(
    input.secondarySchool,
    VALIDATION_LIMITS.student.secondarySchoolMax,
  );

  if (fullName.length < VALIDATION_LIMITS.student.fullNameMin) {
    throw new Error('Student full name must be at least 2 characters.');
  }
  if (secondarySchool.length < VALIDATION_LIMITS.student.secondarySchoolMin) {
    throw new Error('Secondary school name must be at least 2 characters.');
  }

  const kcseYear = Math.min(
    VALIDATION_LIMITS.student.kcseYearMax,
    Math.max(VALIDATION_LIMITS.student.kcseYearMin, Math.trunc(input.kcseYear)),
  );

  try {
    await updateDoc(doc(db, 'students', studentId), {
      fullName,
      communityId: sanitizeCommunityId(input.communityId),
      zone: input.zone,
      secondarySchool,
      kcseYear,
      kcseGrade: input.kcseGrade,
      qualificationTier: deriveQualificationTier(input.kcseGrade),
      pathwayStatus: input.pathwayStatus,
      interests: sanitizeInterests(input.interestsRaw),
      preferredTrack: input.preferredTrack,
      phone: sanitizeText(input.phone, VALIDATION_LIMITS.student.phoneMax),
      guardianContact: sanitizeText(
        input.guardianContact,
        VALIDATION_LIMITS.student.guardianContactMax,
      ),
      assignedCbo: sanitizeText(input.assignedCbo, VALIDATION_LIMITS.student.assignedCboMax),
      assignedMentorName: sanitizeText(
        input.assignedMentorName,
        VALIDATION_LIMITS.student.assignedMentorNameMax,
      ),
      notes: sanitizeText(input.notes, VALIDATION_LIMITS.student.notesMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateStudentQuickStatus(
  studentId: string,
  updates: {
    pathwayStatus: PathwayStatus;
    assignedCbo: string;
    assignedMentorName: string;
    notes: string;
  },
): Promise<void> {
  const path = `students/${studentId}`;
  try {
    await updateDoc(doc(db, 'students', studentId), {
      pathwayStatus: updates.pathwayStatus,
      assignedCbo: sanitizeText(updates.assignedCbo, VALIDATION_LIMITS.student.assignedCboMax),
      assignedMentorName: sanitizeText(
        updates.assignedMentorName,
        VALIDATION_LIMITS.student.assignedMentorNameMax,
      ),
      notes: sanitizeText(updates.notes, VALIDATION_LIMITS.student.notesMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteStudent(studentId: string): Promise<void> {
  const path = `students/${studentId}`;
  try {
    await deleteDoc(doc(db, 'students', studentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createOpportunity(uid: string, input: OpportunityInput): Promise<string> {
  const path = 'opportunities';
  const title = sanitizeText(input.title, VALIDATION_LIMITS.opportunity.titleMax);
  const providerOrg = sanitizeText(
    input.providerOrg,
    VALIDATION_LIMITS.opportunity.providerOrgMax,
  );
  const description = sanitizeText(
    input.description,
    VALIDATION_LIMITS.opportunity.descriptionMax,
  );

  if (title.length < VALIDATION_LIMITS.opportunity.titleMin) {
    throw new Error('Opportunity title must be at least 3 characters.');
  }
  if (providerOrg.length < VALIDATION_LIMITS.opportunity.providerOrgMin) {
    throw new Error('Provider organization must be at least 2 characters.');
  }
  if (description.length < VALIDATION_LIMITS.opportunity.descriptionMin) {
    throw new Error('Description must be at least 5 characters.');
  }
  if (input.eligibleTiers.length < 1) {
    throw new Error('Select at least one eligible qualification tier.');
  }

  const seatsAvailable = Math.min(
    VALIDATION_LIMITS.opportunity.seatsMax,
    Math.max(0, Math.trunc(input.seatsAvailable)),
  );

  const safeUrl = sanitizeOptionalHttpUrl(
    input.applicationUrl ?? '',
    VALIDATION_LIMITS.opportunity.applicationUrlMax,
  );

  try {
    const payload: Record<string, unknown> = {
      title,
      category: input.category,
      providerOrg,
      eligibleTiers: input.eligibleTiers.slice(0, 4),
      minGradeLabel: sanitizeText(
        input.minGradeLabel || 'Open',
        VALIDATION_LIMITS.opportunity.minGradeLabelMax,
      ),
      deliveryMode: input.deliveryMode,
      duration: sanitizeText(input.duration || 'Flexible', VALIDATION_LIMITS.opportunity.durationMax),
      deadline: sanitizeText(input.deadline || 'Rolling', VALIDATION_LIMITS.opportunity.deadlineMax),
      seatsAvailable,
      status: input.status,
      description,
      createdByUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (safeUrl) {
      payload.applicationUrl = safeUrl;
    }
    const ref = await addDoc(collection(db, 'opportunities'), payload);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateOpportunity(
  opportunityId: string,
  input: OpportunityInput,
): Promise<void> {
  const path = `opportunities/${opportunityId}`;
  const title = sanitizeText(input.title, VALIDATION_LIMITS.opportunity.titleMax);
  const providerOrg = sanitizeText(
    input.providerOrg,
    VALIDATION_LIMITS.opportunity.providerOrgMax,
  );
  const description = sanitizeText(
    input.description,
    VALIDATION_LIMITS.opportunity.descriptionMax,
  );

  if (title.length < VALIDATION_LIMITS.opportunity.titleMin) {
    throw new Error('Opportunity title must be at least 3 characters.');
  }
  if (providerOrg.length < VALIDATION_LIMITS.opportunity.providerOrgMin) {
    throw new Error('Provider organization must be at least 2 characters.');
  }
  if (description.length < VALIDATION_LIMITS.opportunity.descriptionMin) {
    throw new Error('Description must be at least 5 characters.');
  }
  if (input.eligibleTiers.length < 1) {
    throw new Error('Select at least one eligible qualification tier.');
  }

  const seatsAvailable = Math.min(
    VALIDATION_LIMITS.opportunity.seatsMax,
    Math.max(0, Math.trunc(input.seatsAvailable)),
  );
  const safeUrl = sanitizeOptionalHttpUrl(
    input.applicationUrl ?? '',
    VALIDATION_LIMITS.opportunity.applicationUrlMax,
  );

  try {
    await updateDoc(doc(db, 'opportunities', opportunityId), {
      title,
      category: input.category,
      providerOrg,
      eligibleTiers: input.eligibleTiers.slice(0, 4),
      minGradeLabel: sanitizeText(
        input.minGradeLabel || 'Open',
        VALIDATION_LIMITS.opportunity.minGradeLabelMax,
      ),
      deliveryMode: input.deliveryMode,
      duration: sanitizeText(input.duration || 'Flexible', VALIDATION_LIMITS.opportunity.durationMax),
      deadline: sanitizeText(input.deadline || 'Rolling', VALIDATION_LIMITS.opportunity.deadlineMax),
      seatsAvailable,
      status: input.status,
      description,
      applicationUrl: safeUrl,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOpportunity(opportunityId: string): Promise<void> {
  const path = `opportunities/${opportunityId}`;
  try {
    await deleteDoc(doc(db, 'opportunities', opportunityId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createBpoPartnership(
  uid: string,
  input: BpoPartnershipInput,
): Promise<string> {
  const path = 'bpoPartnerships';
  const bpoName = sanitizeText(input.bpoName, VALIDATION_LIMITS.bpoPartnership.bpoNameMax);
  const partnerCbo = sanitizeText(
    input.partnerCbo,
    VALIDATION_LIMITS.bpoPartnership.partnerCboMax,
  );
  const roleTitle = sanitizeText(input.roleTitle, VALIDATION_LIMITS.bpoPartnership.roleTitleMax);
  const requirements = sanitizeText(
    input.requirements,
    VALIDATION_LIMITS.bpoPartnership.requirementsMax,
  );

  if (bpoName.length < VALIDATION_LIMITS.bpoPartnership.bpoNameMin) {
    throw new Error('BPO company name must be at least 2 characters.');
  }
  if (partnerCbo.length < VALIDATION_LIMITS.bpoPartnership.partnerCboMin) {
    throw new Error('Partner CBO name must be at least 2 characters.');
  }
  if (roleTitle.length < VALIDATION_LIMITS.bpoPartnership.roleTitleMin) {
    throw new Error('Role title must be at least 3 characters.');
  }
  if (requirements.length < VALIDATION_LIMITS.bpoPartnership.requirementsMin) {
    throw new Error('Requirements must be at least 5 characters.');
  }
  if (input.eligibleTiers.length < 1) {
    throw new Error('Select at least one eligible qualification tier.');
  }

  const slotsAvailable = Math.min(
    VALIDATION_LIMITS.bpoPartnership.slotsMax,
    Math.max(0, Math.trunc(input.slotsAvailable)),
  );

  try {
    const ref = await addDoc(collection(db, 'bpoPartnerships'), {
      bpoName,
      partnerCbo,
      opportunityType: input.opportunityType,
      roleTitle,
      workMode: input.workMode,
      eligibleTiers: input.eligibleTiers.slice(0, 4),
      slotsAvailable,
      stipendOrPay: sanitizeText(
        input.stipendOrPay || 'Stipend / Paid',
        VALIDATION_LIMITS.bpoPartnership.stipendOrPayMax,
      ),
      partnershipStatus: input.partnershipStatus,
      contactEmail: sanitizeText(
        input.contactEmail,
        VALIDATION_LIMITS.bpoPartnership.contactEmailMax,
      ),
      requirements,
      createdByUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateBpoPartnership(
  partnershipId: string,
  input: BpoPartnershipInput,
): Promise<void> {
  const path = `bpoPartnerships/${partnershipId}`;
  const bpoName = sanitizeText(input.bpoName, VALIDATION_LIMITS.bpoPartnership.bpoNameMax);
  const partnerCbo = sanitizeText(
    input.partnerCbo,
    VALIDATION_LIMITS.bpoPartnership.partnerCboMax,
  );
  const roleTitle = sanitizeText(input.roleTitle, VALIDATION_LIMITS.bpoPartnership.roleTitleMax);
  const requirements = sanitizeText(
    input.requirements,
    VALIDATION_LIMITS.bpoPartnership.requirementsMax,
  );

  if (bpoName.length < VALIDATION_LIMITS.bpoPartnership.bpoNameMin) {
    throw new Error('BPO company name must be at least 2 characters.');
  }
  if (partnerCbo.length < VALIDATION_LIMITS.bpoPartnership.partnerCboMin) {
    throw new Error('Partner CBO name must be at least 2 characters.');
  }
  if (roleTitle.length < VALIDATION_LIMITS.bpoPartnership.roleTitleMin) {
    throw new Error('Role title must be at least 3 characters.');
  }
  if (requirements.length < VALIDATION_LIMITS.bpoPartnership.requirementsMin) {
    throw new Error('Requirements must be at least 5 characters.');
  }
  if (input.eligibleTiers.length < 1) {
    throw new Error('Select at least one eligible qualification tier.');
  }

  const slotsAvailable = Math.min(
    VALIDATION_LIMITS.bpoPartnership.slotsMax,
    Math.max(0, Math.trunc(input.slotsAvailable)),
  );

  try {
    await updateDoc(doc(db, 'bpoPartnerships', partnershipId), {
      bpoName,
      partnerCbo,
      opportunityType: input.opportunityType,
      roleTitle,
      workMode: input.workMode,
      eligibleTiers: input.eligibleTiers.slice(0, 4),
      slotsAvailable,
      stipendOrPay: sanitizeText(
        input.stipendOrPay || 'Stipend / Paid',
        VALIDATION_LIMITS.bpoPartnership.stipendOrPayMax,
      ),
      partnershipStatus: input.partnershipStatus,
      contactEmail: sanitizeText(
        input.contactEmail,
        VALIDATION_LIMITS.bpoPartnership.contactEmailMax,
      ),
      requirements,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteBpoPartnership(partnershipId: string): Promise<void> {
  const path = `bpoPartnerships/${partnershipId}`;
  try {
    await deleteDoc(doc(db, 'bpoPartnerships', partnershipId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function syncVerifiedCatalog(uid: string): Promise<{
  addedOpportunities: number;
  addedPartnerships: number;
}> {
  let existingOppsSnap;
  let existingBposSnap;
  try {
    existingOppsSnap = await getDocs(collection(db, 'opportunities'));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'opportunities');
  }
  try {
    existingBposSnap = await getDocs(collection(db, 'bpoPartnerships'));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'bpoPartnerships');
  }

  const existingOppsMap = new Map(
    existingOppsSnap.docs.map((d) => [d.id, d.data() as Record<string, unknown>]),
  );
  const existingBpoIds = new Set(existingBposSnap.docs.map((d) => d.id));

  const batch = writeBatch(db);
  let addedOpportunities = 0;
  let addedPartnerships = 0;
  let hasOps = false;

  for (const opp of VERIFIED_OPPORTUNITIES) {
    const existing = existingOppsMap.get(opp.id);
    const ref = doc(db, 'opportunities', opp.id);
    if (!existing) {
      batch.set(ref, {
        title: opp.title,
        category: opp.category,
        providerOrg: opp.providerOrg,
        eligibleTiers: opp.eligibleTiers,
        minGradeLabel: opp.minGradeLabel,
        deliveryMode: opp.deliveryMode,
        duration: opp.duration,
        deadline: opp.deadline,
        seatsAvailable: opp.seatsAvailable,
        status: opp.status,
        description: opp.description,
        applicationUrl: opp.applicationUrl,
        createdByUid: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      addedOpportunities += 1;
      hasOps = true;
    } else if (!existing.applicationUrl && opp.applicationUrl) {
      batch.update(ref, {
        applicationUrl: opp.applicationUrl,
        updatedAt: serverTimestamp(),
      });
      hasOps = true;
    }
  }

  for (const bpo of VERIFIED_BPO_PARTNERSHIPS) {
    if (!existingBpoIds.has(bpo.id)) {
      batch.set(doc(db, 'bpoPartnerships', bpo.id), {
        bpoName: bpo.bpoName,
        partnerCbo: bpo.partnerCbo,
        opportunityType: bpo.opportunityType,
        roleTitle: bpo.roleTitle,
        workMode: bpo.workMode,
        eligibleTiers: bpo.eligibleTiers,
        slotsAvailable: bpo.slotsAvailable,
        stipendOrPay: bpo.stipendOrPay,
        partnershipStatus: bpo.partnershipStatus,
        contactEmail: bpo.contactEmail,
        requirements: bpo.requirements,
        createdByUid: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      addedPartnerships += 1;
      hasOps = true;
    }
  }

  if (hasOps) {
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'opportunities');
    }
  }

  return { addedOpportunities, addedPartnerships };
}

export async function assignPathwayToStudent(uid: string, input: PathwayInput): Promise<void> {
  const path = `students/${input.studentId}/pathways`;
  const opportunityTitle = sanitizeText(
    input.opportunityTitle,
    VALIDATION_LIMITS.pathway.opportunityTitleMax,
  );
  const providerOrg = sanitizeText(
    input.providerOrg,
    VALIDATION_LIMITS.pathway.providerOrgMax,
  );

  if (opportunityTitle.length < VALIDATION_LIMITS.pathway.opportunityTitleMin) {
    throw new Error('Pathway title must be at least 2 characters.');
  }
  if (providerOrg.length < VALIDATION_LIMITS.pathway.providerOrgMin) {
    throw new Error('Provider organization must be at least 2 characters.');
  }

  const safeOppId = input.opportunityId.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 128);

  try {
    await addDoc(collection(db, 'students', input.studentId, 'pathways'), {
      studentId: input.studentId,
      opportunityId: safeOppId,
      opportunityTitle,
      category: input.category,
      providerOrg,
      stage: input.stage,
      mentorName: sanitizeText(input.mentorName, VALIDATION_LIMITS.pathway.mentorNameMax),
      actionNotes: sanitizeText(input.actionNotes, VALIDATION_LIMITS.pathway.actionNotesMax),
      assignedByUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updatePathwayStage(
  studentId: string,
  pathwayId: string,
  updates: {
    stage: PathwayStage;
    mentorName: string;
    actionNotes: string;
  },
): Promise<void> {
  const path = `students/${studentId}/pathways/${pathwayId}`;
  try {
    await updateDoc(doc(db, 'students', studentId, 'pathways', pathwayId), {
      stage: updates.stage,
      mentorName: sanitizeText(updates.mentorName, VALIDATION_LIMITS.pathway.mentorNameMax),
      actionNotes: sanitizeText(updates.actionNotes, VALIDATION_LIMITS.pathway.actionNotesMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deletePathway(studentId: string, pathwayId: string): Promise<void> {
  const path = `students/${studentId}/pathways/${pathwayId}`;
  try {
    await deleteDoc(doc(db, 'students', studentId, 'pathways', pathwayId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function logMentorshipSession(uid: string, input: SessionInput): Promise<void> {
  const path = `students/${input.studentId}/sessions`;
  const mentorName = sanitizeText(input.mentorName, VALIDATION_LIMITS.session.mentorNameMax);
  const summary = sanitizeText(input.summary, VALIDATION_LIMITS.session.summaryMax);

  if (mentorName.length < VALIDATION_LIMITS.session.mentorNameMin) {
    throw new Error('Mentor name must be at least 2 characters.');
  }
  if (summary.length < VALIDATION_LIMITS.session.summaryMin) {
    throw new Error('Session summary must be at least 3 characters.');
  }

  try {
    await addDoc(collection(db, 'students', input.studentId, 'sessions'), {
      studentId: input.studentId,
      mentorName,
      sessionType: input.sessionType,
      sessionDate: sanitizeText(input.sessionDate, VALIDATION_LIMITS.session.sessionDateMax),
      summary,
      nextStep: sanitizeText(input.nextStep, VALIDATION_LIMITS.session.nextStepMax),
      loggedByUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function seedStarterCohort(uid: string): Promise<void> {
  const batch = writeBatch(db);

  for (const opp of VERIFIED_OPPORTUNITIES) {
    const ref = doc(db, 'opportunities', opp.id);
    batch.set(ref, {
      title: opp.title,
      category: opp.category,
      providerOrg: opp.providerOrg,
      eligibleTiers: opp.eligibleTiers,
      minGradeLabel: opp.minGradeLabel,
      deliveryMode: opp.deliveryMode,
      duration: opp.duration,
      deadline: opp.deadline,
      seatsAvailable: opp.seatsAvailable,
      status: opp.status,
      description: opp.description,
      applicationUrl: opp.applicationUrl,
      createdByUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const bpo of VERIFIED_BPO_PARTNERSHIPS) {
    batch.set(doc(db, 'bpoPartnerships', bpo.id), {
      bpoName: bpo.bpoName,
      partnerCbo: bpo.partnerCbo,
      opportunityType: bpo.opportunityType,
      roleTitle: bpo.roleTitle,
      workMode: bpo.workMode,
      eligibleTiers: bpo.eligibleTiers,
      slotsAvailable: bpo.slotsAvailable,
      stipendOrPay: bpo.stipendOrPay,
      partnershipStatus: bpo.partnershipStatus,
      contactEmail: bpo.contactEmail,
      requirements: bpo.requirements,
      createdByUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  const starterStudents: Array<{
    id: string;
    data: Omit<StudentInput, 'interestsRaw'> & { interests: string[] };
  }> = [
    {
      id: 'stu_amani_nyok',
      data: {
        fullName: 'Amani Nyok Deng',
        communityId: 'KB-2025-101',
        zone: 'Kakuma 1',
        secondarySchool: 'Kakuma Refugee Secondary School',
        kcseYear: 2025,
        kcseGrade: 'D+',
        pathwayStatus: 'Idle / Seeking Pathway',
        interests: ['Solar Installation', 'Electrical Repair', 'Entrepreneurship'],
        preferredTrack: 'TVET / Vocational Course',
        phone: '+254 712 401 118',
        guardianContact: 'Mary Nyok (Kakuma 1, Block 4)',
        assignedCbo: 'Kakuma Youth Bridge CBO',
        assignedMentorName: 'Unassigned',
        notes: 'Completed Form 4 in Nov 2025; eager for hands-on solar PV skills while supporting family.',
      },
    },
    {
      id: 'stu_halima_abdi',
      data: {
        fullName: 'Halima Abdi Hassan',
        communityId: 'KB-2025-102',
        zone: 'Kakuma 3',
        secondarySchool: 'Morneau Shepell Girls Secondary',
        kcseYear: 2025,
        kcseGrade: 'C-',
        pathwayStatus: 'In Mentorship',
        interests: ['Community Health', 'Nursing Aid', 'Youth Leadership'],
        preferredTrack: 'Mentorship',
        phone: '+254 723 891 204',
        guardianContact: 'Abdi Hassan (Kakuma 3, Zone 2)',
        assignedCbo: 'Windle International Kenya',
        assignedMentorName: 'Grace Akello',
        notes: 'Did not hit C+ university cut-off; strongly motivated for Kalobeyei health assistant track.',
      },
    },
    {
      id: 'stu_peter_ekiru',
      data: {
        fullName: 'Peter Ekiru Lomuria',
        communityId: 'KB-2025-103',
        zone: 'Host Community',
        secondarySchool: 'Turkana Central Secondary',
        kcseYear: 2025,
        kcseGrade: 'D',
        pathwayStatus: 'Idle / Seeking Pathway',
        interests: ['Digital Literacy', 'Agribusiness', 'Data Entry'],
        preferredTrack: 'Online / Bridging Course',
        phone: '+254 701 554 912',
        guardianContact: 'Joseph Lomuria (Kakuma Town)',
        assignedCbo: 'Turkana Youth Empowerment CBO',
        assignedMentorName: 'Unassigned',
        notes: 'Currently idle at home since December; needs structured bridging course and mentorship check-in.',
      },
    },
    {
      id: 'stu_grace_muhonja',
      data: {
        fullName: 'Grace Achieng Odhiambo',
        communityId: 'KB-2025-104',
        zone: 'Kalobeyei Village 1',
        secondarySchool: 'Kalobeyei Settlement Secondary',
        kcseYear: 2024,
        kcseGrade: 'B-',
        pathwayStatus: 'Scholarship Placed',
        interests: ['Education', 'Mathematics', 'Community Teaching'],
        preferredTrack: 'Scholarship',
        phone: '+254 714 228 609',
        guardianContact: 'Esther Odhiambo (Village 1)',
        assignedCbo: 'Windle International Kenya',
        assignedMentorName: 'Daniel Kuol',
        notes: 'Shortlisted and placed in DAFI pre-university orientation cohort.',
      },
    },
    {
      id: 'stu_samuel_garang',
      data: {
        fullName: 'Samuel Garang Mabior',
        communityId: 'KB-2025-105',
        zone: 'Kakuma 4',
        secondarySchool: 'Greenlight Secondary School',
        kcseYear: 2025,
        kcseGrade: 'C',
        pathwayStatus: 'Enrolled in Course',
        interests: ['Computer Networking', 'Academic Writing', 'IT Support'],
        preferredTrack: 'Online / Bridging Course',
        phone: '+254 790 312 440',
        guardianContact: 'Rebecca Mabior (Kakuma 4, Block 2)',
        assignedCbo: 'Jesuit Worldwide Learning',
        assignedMentorName: 'Moses Kiprop',
        notes: 'Enrolled in JWL Bridging cohort; attends Kakuma 4 learning hub 4 days per week.',
      },
    },
    {
      id: 'stu_fatuma_omar',
      data: {
        fullName: 'Fatuma Omar Farah',
        communityId: 'KB-2025-106',
        zone: 'Kakuma 2',
        secondarySchool: 'Kakuma Arid Zone Secondary',
        kcseYear: 2025,
        kcseGrade: 'D-',
        pathwayStatus: 'Idle / Seeking Pathway',
        interests: ['Tailoring', 'Digital Basics', 'Women Enterprise'],
        preferredTrack: 'TVET / Vocational Course',
        phone: '+254 720 671 335',
        guardianContact: 'Hawa Farah (Kakuma 2, Zone 1)',
        assignedCbo: 'Kakuma Women & Youth CBO',
        assignedMentorName: 'Unassigned',
        notes: 'Needs immediate outreach for vocational placement and peer mentorship.',
      },
    },
    {
      id: 'stu_david_ndayizeye',
      data: {
        fullName: 'David Ndayizeye',
        communityId: 'KB-2026-107',
        zone: 'Kalobeyei Village 2',
        secondarySchool: 'Kalobeyei Settlement Secondary',
        kcseYear: 2026,
        kcseGrade: 'Awaiting',
        pathwayStatus: 'In Mentorship',
        interests: ['Software Basics', 'Civic Leadership', 'English Fluency'],
        preferredTrack: 'Mentorship',
        phone: '+254 711 904 771',
        guardianContact: 'Jean Ndayizeye (Village 2)',
        assignedCbo: 'Kakuma Youth Bridge CBO',
        assignedMentorName: 'Grace Akello',
        notes: 'Recently completed Form 4 exams; attending weekly mentorship to prevent post-exam idleness.',
      },
    },
    {
      id: 'stu_mary_akot',
      data: {
        fullName: 'Mary Akot Bol',
        communityId: 'KB-2024-108',
        zone: 'Kakuma 1',
        secondarySchool: 'Morneau Shepell Girls Secondary',
        kcseYear: 2024,
        kcseGrade: 'C-',
        pathwayStatus: 'Employed / Self-Reliant',
        interests: ['Solar Maintenance', 'Small Business', 'Peer Mentoring'],
        preferredTrack: 'TVET / Vocational Course',
        phone: '+254 728 119 450',
        guardianContact: 'Martha Bol (Kakuma 1)',
        assignedCbo: 'Danish Refugee Council',
        assignedMentorName: 'Daniel Kuol',
        notes: 'Completed Solar PV Certificate in 2025 and now runs a phone-charging & solar repair kiosk.',
      },
    },
  ];

  for (const stu of starterStudents) {
    const ref = doc(db, 'students', stu.id);
    batch.set(ref, {
      fullName: stu.data.fullName,
      communityId: stu.data.communityId,
      zone: stu.data.zone,
      secondarySchool: stu.data.secondarySchool,
      kcseYear: stu.data.kcseYear,
      kcseGrade: stu.data.kcseGrade,
      qualificationTier: deriveQualificationTier(stu.data.kcseGrade),
      pathwayStatus: stu.data.pathwayStatus,
      interests: stu.data.interests,
      preferredTrack: stu.data.preferredTrack,
      phone: stu.data.phone,
      guardianContact: stu.data.guardianContact,
      assignedCbo: stu.data.assignedCbo,
      assignedMentorName: stu.data.assignedMentorName,
      notes: stu.data.notes,
      createdByUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  batch.set(doc(db, 'knecReleases', 'kcse_2025'), {
    examYear: 2025,
    status: 'Released',
    releaseDate: '2026-01-09',
    portalUrl: 'https://results.knec.ac.ke',
    announcementNote:
      '2025 KCSE national examination results officially released by KNEC. All 2025 graduates should have verified grades and assigned pathways.',
    updatedByUid: uid,
    updatedByName: 'Kakuma Bridge Coordinator',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'knecReleases', 'kcse_2026'), {
    examYear: 2026,
    status: 'Pending Release',
    releaseDate: 'Expected Jan 2027',
    portalUrl: 'https://results.knec.ac.ke',
    announcementNote:
      '2026 KCSE candidates have completed Form Four exams. Keep awaiting students engaged in weekly mentorship until KNEC releases results.',
    updatedByUid: uid,
    updatedByName: 'Kakuma Bridge Coordinator',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'students');
  }

  const subBatch = writeBatch(db);

  // Add a sample pathway & session for Halima and Samuel so detail views are rich immediately
  subBatch.set(doc(db, 'students', 'stu_halima_abdi', 'pathways', 'pw_halima_1'), {
    studentId: 'stu_halima_abdi',
    opportunityId: 'opp_kalobeyei_nursing_aid',
    opportunityTitle: 'Community Health & Lab Assistant Training Track',
    category: 'Course',
    providerOrg: 'Kenya Red Cross & Kalobeyei Health CBO',
    stage: 'Applied',
    mentorName: 'Grace Akello',
    actionNotes: 'Application submitted with secondary transcript; interview scheduled next Tuesday.',
    assignedByUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  subBatch.set(doc(db, 'students', 'stu_halima_abdi', 'sessions', 'ses_halima_1'), {
    studentId: 'stu_halima_abdi',
    mentorName: 'Grace Akello',
    sessionType: 'Career Guidance',
    sessionDate: '2026-11-20',
    summary:
      'Reviewed KCSE C- options and confirmed strong interest in community health rather than waiting idle for university re-sit.',
    nextStep: 'Follow up with Kalobeyei Health CBO on practicum interview slot.',
    loggedByUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  subBatch.set(doc(db, 'students', 'stu_samuel_garang', 'pathways', 'pw_samuel_1'), {
    studentId: 'stu_samuel_garang',
    opportunityId: 'opp_jwl_diploma',
    opportunityTitle: 'JWL Higher Education Bridging & Liberal Studies',
    category: 'Course',
    providerOrg: 'Jesuit Worldwide Learning (Kakuma Hub)',
    stage: 'Enrolled',
    mentorName: 'Moses Kiprop',
    actionNotes: 'Attending Kakuma 4 learning hub Monday through Thursday.',
    assignedByUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await subBatch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'students/pathways');
  }
}

export async function upsertKnecRelease(params: {
  uid: string;
  updatedByName: string;
  existing?: KnecRelease | null;
  examYear: number;
  status: KnecReleaseStatus;
  releaseDate: string;
  portalUrl: string;
  announcementNote: string;
}): Promise<void> {
  const safeYear = Math.min(
    VALIDATION_LIMITS.knecRelease.examYearMax,
    Math.max(VALIDATION_LIMITS.knecRelease.examYearMin, Math.trunc(params.examYear)),
  );
  const releaseId = `kcse_${safeYear}`;
  const path = `knecReleases/${releaseId}`;

  const safeName = sanitizeText(
    params.updatedByName || 'Coordinator',
    VALIDATION_LIMITS.knecRelease.updatedByNameMax,
  );
  const updatedByName =
    safeName.length >= VALIDATION_LIMITS.knecRelease.updatedByNameMin
      ? safeName
      : 'Coordinator';

  const releaseDate = sanitizeText(
    params.releaseDate || (params.status === 'Released' ? new Date().toISOString().slice(0, 10) : 'Pending'),
    VALIDATION_LIMITS.knecRelease.releaseDateMax,
  );
  const portalUrl = sanitizeText(
    params.portalUrl || 'https://results.knec.ac.ke',
    VALIDATION_LIMITS.knecRelease.portalUrlMax,
  );
  const announcementNote = sanitizeText(
    params.announcementNote,
    VALIDATION_LIMITS.knecRelease.announcementNoteMax,
  );

  if (params.existing) {
    try {
      await updateDoc(doc(db, 'knecReleases', releaseId), {
        status: params.status,
        releaseDate,
        portalUrl,
        announcementNote,
        updatedByUid: params.uid,
        updatedByName,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
    return;
  }

  try {
    await setDoc(doc(db, 'knecReleases', releaseId), {
      examYear: safeYear,
      status: params.status,
      releaseDate,
      portalUrl,
      announcementNote,
      updatedByUid: params.uid,
      updatedByName,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

