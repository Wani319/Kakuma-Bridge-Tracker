import type { Timestamp } from 'firebase/firestore';

export type AdminRole = 'super_admin' | 'cbo_admin' | 'mentor_coordinator';
export type AdminStatus = 'active' | 'pending' | 'suspended';

export interface AdminProfile {
  uid: string;
  email: string;
  fullName: string;
  organization: string;
  role: AdminRole;
  status: AdminStatus;
  phone: string;
  zoneFocus: string;
  bio: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type CampZone =
  | 'Kakuma 1'
  | 'Kakuma 2'
  | 'Kakuma 3'
  | 'Kakuma 4'
  | 'Kalobeyei Village 1'
  | 'Kalobeyei Village 2'
  | 'Kalobeyei Village 3'
  | 'Host Community';

export type KcseGrade =
  | 'A'
  | 'A-'
  | 'B+'
  | 'B'
  | 'B-'
  | 'C+'
  | 'C'
  | 'C-'
  | 'D+'
  | 'D'
  | 'D-'
  | 'E'
  | 'Awaiting';

export type QualificationTier =
  | 'University Eligible (C+ & Above)'
  | 'Diploma & Technical (C to C-)'
  | 'Vocational & Bridging (D+ & Below)'
  | 'Awaiting Results';

export type PathwayStatus =
  | 'Idle / Seeking Pathway'
  | 'In Mentorship'
  | 'Enrolled in Course'
  | 'Scholarship Placed'
  | 'Employed / Self-Reliant';

export type PreferredTrack =
  | 'Mentorship'
  | 'Scholarship'
  | 'TVET / Vocational Course'
  | 'Online / Bridging Course'
  | 'Undecided';

export interface Student {
  id: string;
  fullName: string;
  communityId: string;
  zone: CampZone;
  secondarySchool: string;
  kcseYear: number;
  kcseGrade: KcseGrade;
  qualificationTier: QualificationTier;
  pathwayStatus: PathwayStatus;
  interests: string[];
  preferredTrack: PreferredTrack;
  phone: string;
  guardianContact: string;
  assignedCbo: string;
  assignedMentorName: string;
  notes: string;
  createdByUid: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type OpportunityCategory =
  | 'Scholarship'
  | 'Course'
  | 'Mentorship'
  | 'BPO Internship'
  | 'Graduate Work';
export type DeliveryMode =
  | 'In-Person (Kakuma)'
  | 'In-Person (Kalobeyei)'
  | 'Hybrid Learning Hub'
  | 'Online / Self-Paced'
  | 'Regional / Nairobi';
export type OpportunityStatus = 'Open' | 'Closing Soon' | 'Closed';

export interface Opportunity {
  id: string;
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
  createdByUid: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type PathwayStage =
  | 'Recommended'
  | 'Applied'
  | 'Enrolled'
  | 'Completed'
  | 'Withdrawn';

export interface PathwayAssignment {
  id: string;
  studentId: string;
  opportunityId: string;
  opportunityTitle: string;
  category: OpportunityCategory;
  providerOrg: string;
  stage: PathwayStage;
  mentorName: string;
  actionNotes: string;
  assignedByUid: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type SessionType =
  | 'One-on-One Check-in'
  | 'Career Guidance'
  | 'Scholarship Application Support'
  | 'Course Progress Review'
  | 'Family Outreach';

export interface MentorshipSession {
  id: string;
  studentId: string;
  mentorName: string;
  sessionType: SessionType;
  sessionDate: string;
  summary: string;
  nextStep: string;
  loggedByUid: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type KnecReleaseStatus = 'Pending Release' | 'Released';

export interface KnecRelease {
  id: string;
  examYear: number;
  status: KnecReleaseStatus;
  releaseDate: string;
  portalUrl: string;
  announcementNote: string;
  updatedByUid: string;
  updatedByName: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type BpoOpportunityType =
  | 'Internship'
  | 'Entry-Level Work'
  | 'Apprenticeship'
  | 'Remote Micro-Work';

export type BpoWorkMode =
  | 'Remote (Kakuma Hub)'
  | 'Hybrid (Kakuma / Kalobeyei)'
  | 'On-Site (Nairobi / Regional)'
  | 'Fully Remote';

export type BpoPartnershipStatus =
  | 'Active Partnership'
  | 'Recruiting Cohort'
  | 'MOU Pending'
  | 'Closed';

export interface BpoPartnership {
  id: string;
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
  createdByUid: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
