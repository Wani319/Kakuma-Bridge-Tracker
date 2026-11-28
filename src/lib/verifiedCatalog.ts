import type {
  BpoOpportunityType,
  BpoPartnershipStatus,
  BpoWorkMode,
  DeliveryMode,
  OpportunityCategory,
  OpportunityStatus,
  QualificationTier,
} from '../types';

export interface VerifiedOpportunitySeed {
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
  applicationUrl: string;
}

export interface VerifiedBpoPartnershipSeed {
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
  officialUrl: string;
}

export const VERIFIED_OPPORTUNITIES: VerifiedOpportunitySeed[] = [
  {
    id: 'opp_dafi_scholarship',
    title: 'DAFI Refugee Undergraduate Scholarship',
    category: 'Scholarship',
    providerOrg: 'UNHCR & Windle International Kenya',
    eligibleTiers: ['University Eligible (C+ & Above)'],
    minGradeLabel: 'KCSE C+ and above',
    deliveryMode: 'Regional / Nairobi',
    duration: '4 Years Full Tuition',
    deadline: 'Annual Cycle (Check Portal)',
    seatsAvailable: 25,
    status: 'Open',
    description:
      'Accredited UNHCR tertiary scholarship administered in Kenya by Windle International, covering university tuition, study materials, and monthly subsistence for refugee youth.',
    applicationUrl:
      'https://www.unhcr.org/what-we-do/build-better-futures/education/higher-education/dafi-tertiary-scholarship',
  },
  {
    id: 'opp_kuccps_placement',
    title: 'KUCCPS National University & TVET Placement + HELB/HEF',
    category: 'Scholarship',
    providerOrg: 'Kenya Universities & Colleges Placement Service (KUCCPS)',
    eligibleTiers: [
      'University Eligible (C+ & Above)',
      'Diploma & Technical (C to C-)',
      'Vocational & Bridging (D+ & Below)',
    ],
    minGradeLabel: 'C+ Degree · C- Diploma · D Artisan',
    deliveryMode: 'Regional / Nairobi',
    duration: '1–4 Years Accredited',
    deadline: 'KUCCPS Portal Window',
    seatsAvailable: 120,
    status: 'Open',
    description:
      'Official Government of Kenya placement portal for degrees, KMTC health diplomas, national polytechnics, and artisan certificates with Higher Education Financing (HEF) scholarships.',
    applicationUrl: 'https://students.kuccps.net',
  },
  {
    id: 'opp_mastercard_scholars',
    title: 'Mastercard Foundation Scholars Program (Kenya & Regional)',
    category: 'Scholarship',
    providerOrg: 'Mastercard Foundation & Partner Universities',
    eligibleTiers: ['University Eligible (C+ & Above)'],
    minGradeLabel: 'KCSE B- / C+ & Leadership',
    deliveryMode: 'Regional / Nairobi',
    duration: '4 Years Comprehensive',
    deadline: 'Annual Partner Deadlines',
    seatsAvailable: 15,
    status: 'Open',
    description:
      'Comprehensive undergraduate funding, leadership coaching, and career transition support at partner African universities for refugee and host-community youth.',
    applicationUrl: 'https://mastercardfdn.org/all/scholars-program/',
  },
  {
    id: 'opp_kmtc_diploma',
    title: 'KMTC Nursing, Clinical & Community Health Diplomas',
    category: 'Course',
    providerOrg: 'Kenya Medical Training College (KMTC)',
    eligibleTiers: ['Diploma & Technical (C to C-)', 'University Eligible (C+ & Above)'],
    minGradeLabel: 'KCSE C / C- (Science Cluster)',
    deliveryMode: 'Regional / Nairobi',
    duration: '2–3 Years Accredited',
    deadline: 'March & September Intakes',
    seatsAvailable: 35,
    status: 'Open',
    description:
      'Nationally accredited diploma and certificate programs in Community Health, Nursing, Nutrition, and Health Records with high regional demand across Turkana clinics.',
    applicationUrl: 'https://www.kmtc.ac.ke',
  },
  {
    id: 'opp_jwl_diploma',
    title: 'JWL Higher Education Bridging & Liberal Studies',
    category: 'Course',
    providerOrg: 'Jesuit Worldwide Learning (Kakuma Hub)',
    eligibleTiers: [
      'Diploma & Technical (C to C-)',
      'Vocational & Bridging (D+ & Below)',
      'University Eligible (C+ & Above)',
    ],
    minGradeLabel: 'D+ and above (Bridging Open)',
    deliveryMode: 'Hybrid Learning Hub',
    duration: '6 Months Bridging + Diploma',
    deadline: 'Rolling Cohort Intakes',
    seatsAvailable: 45,
    status: 'Open',
    description:
      'Accredited blended learning at the Kakuma hub covering Global English Language, Liberal Studies, and professional certificates backed by Regis University and partner institutions.',
    applicationUrl: 'https://www.jwl.org',
  },
  {
    id: 'opp_nita_solar_tvet',
    title: 'NITA Artisan Trades & Solar PV Installation Certificate',
    category: 'Course',
    providerOrg: 'NITA Kenya, DRC & Kakuma TVET Centers',
    eligibleTiers: [
      'Vocational & Bridging (D+ & Below)',
      'Diploma & Technical (C to C-)',
    ],
    minGradeLabel: 'Open to D- through C',
    deliveryMode: 'In-Person (Kakuma)',
    duration: '4–6 Months Hands-On',
    deadline: 'Quarterly Craft Intakes',
    seatsAvailable: 40,
    status: 'Open',
    description:
      'National Industrial Training Authority (NITA) Grade III–I trade tests in solar PV installation, electrical wireman, plumbing, tailoring, and welding for immediate self-reliance.',
    applicationUrl: 'https://www.nita.go.ke',
  },
  {
    id: 'opp_alx_tech_pathway',
    title: 'ALX Africa AI Career Essentials, Data & Software Foundations',
    category: 'Course',
    providerOrg: 'ALX Africa & Mastercard Foundation',
    eligibleTiers: [
      'University Eligible (C+ & Above)',
      'Diploma & Technical (C to C-)',
      'Vocational & Bridging (D+ & Below)',
    ],
    minGradeLabel: 'KCSE Graduate · English Fluency',
    deliveryMode: 'Online / Self-Paced',
    duration: '8 Weeks to 6 Months',
    deadline: 'Monthly Cohort Intakes',
    seatsAvailable: 60,
    status: 'Open',
    description:
      'Sponsored digital career accelerators in virtual assistance, data analytics, and cloud skills connecting Kenyan youth to remote and BPO work readiness.',
    applicationUrl: 'https://www.alxafrica.com',
  },
  {
    id: 'opp_ajira_digital',
    title: 'Ajira Digital Training & Online Work Readiness',
    category: 'Graduate Work',
    providerOrg: 'Ministry of ICT & Ajira Digital Kenya',
    eligibleTiers: [
      'Diploma & Technical (C to C-)',
      'Vocational & Bridging (D+ & Below)',
      'University Eligible (C+ & Above)',
    ],
    minGradeLabel: 'KCSE Certificate + Basic ICT',
    deliveryMode: 'Hybrid Learning Hub',
    duration: '4 Weeks + Mentorship',
    deadline: 'Rolling Registration',
    seatsAvailable: 50,
    status: 'Open',
    description:
      'Free government-backed digital work preparation training youth in transcription, digital marketing, e-commerce support, and verified remote freelancing.',
    applicationUrl: 'https://www.ajiradigital.go.ke',
  },
  {
    id: 'opp_sama_bpo_internship',
    title: 'Data Annotation & AI Quality Assurance Internship Track',
    category: 'BPO Internship',
    providerOrg: 'Sama & Kakuma Digital CBO Partners',
    eligibleTiers: [
      'Diploma & Technical (C to C-)',
      'University Eligible (C+ & Above)',
      'Vocational & Bridging (D+ & Below)',
    ],
    minGradeLabel: 'KCSE D+ & Typing Assessment',
    deliveryMode: 'Hybrid Learning Hub',
    duration: '3 Months Paid Internship',
    deadline: 'Cohort Screening Open',
    seatsAvailable: 30,
    status: 'Open',
    description:
      'Structured BPO readiness internship teaching image/text labeling, QA guidelines, and workplace digital etiquette with pathways to full-time impact sourcing roles.',
    applicationUrl: 'https://www.sama.com',
  },
  {
    id: 'opp_youth_mentorship_circle',
    title: 'Post-Form Four Transition & Career Mentorship Cohort',
    category: 'Mentorship',
    providerOrg: 'Windle International & Kakuma CBO Network',
    eligibleTiers: [
      'Vocational & Bridging (D+ & Below)',
      'Diploma & Technical (C to C-)',
      'University Eligible (C+ & Above)',
      'Awaiting Results',
    ],
    minGradeLabel: 'All Form 4 Leavers',
    deliveryMode: 'In-Person (Kakuma)',
    duration: '12 Weeks Bi-Weekly',
    deadline: 'Rolling Intake',
    seatsAvailable: 60,
    status: 'Open',
    description:
      'Structured mentorship pairing awaiting and recently graduated Form Four youth with local CBO mentors, scholarship alumni, and NITA artisans for weekly goal check-ins.',
    applicationUrl: 'https://www.windle.org',
  },
];

export const VERIFIED_BPO_PARTNERSHIPS: VerifiedBpoPartnershipSeed[] = [
  {
    id: 'bpo_sama_kakuma_cbo',
    bpoName: 'Sama Impact Sourcing',
    partnerCbo: 'Kakuma Youth Bridge CBO',
    opportunityType: 'Internship',
    roleTitle: 'Junior AI Data Annotator & QA Intern',
    workMode: 'Remote (Kakuma Hub)',
    eligibleTiers: [
      'University Eligible (C+ & Above)',
      'Diploma & Technical (C to C-)',
      'Vocational & Bridging (D+ & Below)',
    ],
    slotsAvailable: 25,
    stipendOrPay: 'KES 14,000 / mo training stipend',
    partnershipStatus: 'Recruiting Cohort',
    contactEmail: 'partnerships@kakumabridge.org',
    requirements:
      'KCSE certificate (any grade D+ or higher), 30+ WPM typing speed, reliable attendance at Kakuma 1 or Kalobeyei learning hub, and completion of 2-week CBO digital orientation.',
    officialUrl: 'https://www.sama.com',
  },
  {
    id: 'bpo_ddd_kalobeyei_cbo',
    bpoName: 'Digital Divide Data (DDD)',
    partnerCbo: 'Kalobeyei Digital Youth CBO',
    opportunityType: 'Entry-Level Work',
    roleTitle: 'Document Digitization & Data Operations Associate',
    workMode: 'Hybrid (Kakuma / Kalobeyei)',
    eligibleTiers: [
      'University Eligible (C+ & Above)',
      'Diploma & Technical (C to C-)',
    ],
    slotsAvailable: 20,
    stipendOrPay: 'KES 18,000 – 24,000 / mo + Study Track',
    partnershipStatus: 'Active Partnership',
    contactEmail: 'talent@digitaldividedata.com',
    requirements:
      'KCSE C- or higher, strong English reading comprehension, spreadsheet accuracy, and CBO recommendation letter confirming community residency.',
    officialUrl: 'https://www.digitaldividedata.com',
  },
  {
    id: 'bpo_cloudfactory_turkana_cbo',
    bpoName: 'CloudFactory Kenya',
    partnerCbo: 'Turkana Innovation & Ajira CBO',
    opportunityType: 'Remote Micro-Work',
    roleTitle: 'Cloud Data Specialist (Flexible Shift)',
    workMode: 'Fully Remote',
    eligibleTiers: [
      'University Eligible (C+ & Above)',
      'Diploma & Technical (C to C-)',
      'Vocational & Bridging (D+ & Below)',
    ],
    slotsAvailable: 35,
    stipendOrPay: 'Hourly Paid Micro-Shifts (KES 12,000+ avg)',
    partnershipStatus: 'Active Partnership',
    contactEmail: 'kenya-recruitment@cloudfactory.com',
    requirements:
      'Completed Form Four with Kenyan National ID or Refugee Alien/Manifest ID, English proficiency, and access to partner CBO computer lab or personal laptop.',
    officialUrl: 'https://www.cloudfactory.com',
  },
  {
    id: 'bpo_turkana_cx_apprenticeship',
    bpoName: 'Konexis East Africa BPO',
    partnerCbo: 'Kakuma Women & Youth CBO',
    opportunityType: 'Apprenticeship',
    roleTitle: 'Multilingual Customer Support & Transcription Apprentice',
    workMode: 'On-Site (Nairobi / Regional)',
    eligibleTiers: [
      'University Eligible (C+ & Above)',
      'Diploma & Technical (C to C-)',
    ],
    slotsAvailable: 12,
    stipendOrPay: 'KES 16,500 / mo + Relocation Support',
    partnershipStatus: 'MOU Pending',
    contactEmail: 'careers@kakumabridge.org',
    requirements:
      'Fluency in English plus Kiswahili, Somali, French, or Arabic; KCSE C- and above; strong communication assessment via partner CBO.',
    officialUrl: 'https://www.ajiradigital.go.ke',
  },
];
