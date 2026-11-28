import type {
  BpoOpportunityType,
  BpoPartnershipStatus,
  BpoWorkMode,
  CampZone,
  DeliveryMode,
  KcseGrade,
  KnecReleaseStatus,
  OpportunityCategory,
  OpportunityStatus,
  PathwayStage,
  PathwayStatus,
  PreferredTrack,
  QualificationTier,
  SessionType,
} from '../types';

export const SUPER_ADMIN_EMAIL = 'amoswani27@gmail.com';

export const VALIDATION_PATTERNS = {
  id: /^[a-zA-Z0-9_\-]+$/,
  optionalId: /^[a-zA-Z0-9_\-]*$/,
} as const;

export const VALIDATION_LIMITS = {
  adminProfile: {
    emailMax: 160,
    fullNameMin: 2,
    fullNameMax: 100,
    organizationMin: 2,
    organizationMax: 120,
    phoneMax: 32,
    zoneFocusMax: 80,
    bioMax: 400,
  },
  student: {
    fullNameMin: 2,
    fullNameMax: 100,
    communityIdMin: 2,
    communityIdMax: 40,
    secondarySchoolMin: 2,
    secondarySchoolMax: 120,
    kcseYearMin: 2010,
    kcseYearMax: 2035,
    interestsMaxCount: 8,
    interestItemMax: 40,
    phoneMax: 32,
    guardianContactMax: 100,
    assignedCboMax: 120,
    assignedMentorNameMax: 100,
    notesMax: 1000,
  },
  opportunity: {
    titleMin: 3,
    titleMax: 140,
    providerOrgMin: 2,
    providerOrgMax: 120,
    eligibleTiersMin: 1,
    eligibleTiersMax: 4,
    minGradeLabelMax: 40,
    durationMax: 60,
    deadlineMax: 40,
    seatsMax: 100000,
    descriptionMin: 5,
    descriptionMax: 1000,
    applicationUrlMax: 240,
  },
  pathway: {
    opportunityTitleMin: 2,
    opportunityTitleMax: 140,
    providerOrgMin: 2,
    providerOrgMax: 120,
    mentorNameMax: 100,
    actionNotesMax: 600,
  },
  session: {
    mentorNameMin: 2,
    mentorNameMax: 100,
    sessionDateMin: 4,
    sessionDateMax: 32,
    summaryMin: 3,
    summaryMax: 800,
    nextStepMax: 300,
  },
  knecRelease: {
    examYearMin: 2010,
    examYearMax: 2035,
    releaseDateMax: 40,
    portalUrlMax: 200,
    announcementNoteMax: 500,
    updatedByNameMin: 2,
    updatedByNameMax: 100,
  },
  bpoPartnership: {
    bpoNameMin: 2,
    bpoNameMax: 120,
    partnerCboMin: 2,
    partnerCboMax: 120,
    roleTitleMin: 3,
    roleTitleMax: 120,
    stipendOrPayMax: 80,
    contactEmailMax: 160,
    requirementsMin: 5,
    requirementsMax: 800,
    slotsMax: 10000,
  },
} as const;

export const KNEC_RELEASE_STATUSES: KnecReleaseStatus[] = [
  'Pending Release',
  'Released',
];

export const CAMP_ZONES: CampZone[] = [
  'Kakuma 1',
  'Kakuma 2',
  'Kakuma 3',
  'Kakuma 4',
  'Kalobeyei Village 1',
  'Kalobeyei Village 2',
  'Kalobeyei Village 3',
  'Host Community',
];

export const KCSE_GRADES: KcseGrade[] = [
  'A',
  'A-',
  'B+',
  'B',
  'B-',
  'C+',
  'C',
  'C-',
  'D+',
  'D',
  'D-',
  'E',
  'Awaiting',
];

export const QUALIFICATION_TIERS: QualificationTier[] = [
  'University Eligible (C+ & Above)',
  'Diploma & Technical (C to C-)',
  'Vocational & Bridging (D+ & Below)',
  'Awaiting Results',
];

export const PATHWAY_STATUSES: PathwayStatus[] = [
  'Idle / Seeking Pathway',
  'In Mentorship',
  'Enrolled in Course',
  'Scholarship Placed',
  'Employed / Self-Reliant',
];

export const PREFERRED_TRACKS: PreferredTrack[] = [
  'Mentorship',
  'Scholarship',
  'TVET / Vocational Course',
  'Online / Bridging Course',
  'Undecided',
];

export const OPPORTUNITY_CATEGORIES: OpportunityCategory[] = [
  'Scholarship',
  'Course',
  'Mentorship',
  'BPO Internship',
  'Graduate Work',
];

export const BPO_OPPORTUNITY_TYPES: BpoOpportunityType[] = [
  'Internship',
  'Entry-Level Work',
  'Apprenticeship',
  'Remote Micro-Work',
];

export const BPO_WORK_MODES: BpoWorkMode[] = [
  'Remote (Kakuma Hub)',
  'Hybrid (Kakuma / Kalobeyei)',
  'On-Site (Nairobi / Regional)',
  'Fully Remote',
];

export const BPO_PARTNERSHIP_STATUSES: BpoPartnershipStatus[] = [
  'Active Partnership',
  'Recruiting Cohort',
  'MOU Pending',
  'Closed',
];

export const DELIVERY_MODES: DeliveryMode[] = [
  'In-Person (Kakuma)',
  'In-Person (Kalobeyei)',
  'Hybrid Learning Hub',
  'Online / Self-Paced',
  'Regional / Nairobi',
];

export const OPPORTUNITY_STATUSES: OpportunityStatus[] = [
  'Open',
  'Closing Soon',
  'Closed',
];

export const PATHWAY_STAGES: PathwayStage[] = [
  'Recommended',
  'Applied',
  'Enrolled',
  'Completed',
  'Withdrawn',
];

export const SESSION_TYPES: SessionType[] = [
  'One-on-One Check-in',
  'Career Guidance',
  'Scholarship Application Support',
  'Course Progress Review',
  'Family Outreach',
];

export function deriveQualificationTier(grade: KcseGrade): QualificationTier {
  if (grade === 'Awaiting') return 'Awaiting Results';
  if (['A', 'A-', 'B+', 'B', 'B-', 'C+'].includes(grade)) {
    return 'University Eligible (C+ & Above)';
  }
  if (['C', 'C-'].includes(grade)) {
    return 'Diploma & Technical (C to C-)';
  }
  return 'Vocational & Bridging (D+ & Below)';
}

export function sanitizeText(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function sanitizeCommunityId(value: string): string {
  const cleaned = value
    .trim()
    .replace(/[^a-zA-Z0-9_\-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, VALIDATION_LIMITS.student.communityIdMax);
  return cleaned.length >= 2 ? cleaned : `KB-${Date.now().toString(36).toUpperCase()}`;
}

export function sanitizeInterests(raw: string): string[] {
  return raw
    .split(',')
    .map((s) => s.trim().slice(0, VALIDATION_LIMITS.student.interestItemMax))
    .filter((s) => s.length > 0)
    .slice(0, VALIDATION_LIMITS.student.interestsMaxCount);
}

export function sanitizeOptionalHttpUrl(raw: string, maxLen: number): string {
  const trimmed = raw.trim().slice(0, maxLen);
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`.slice(0, maxLen);
}

