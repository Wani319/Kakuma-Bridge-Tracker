export type LanguageCode = 'en' | 'sw' | 'fr' | 'ar' | 'so';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', dir: 'ltr' },
  { code: 'sw', label: 'Kiswahili', dir: 'ltr' },
  { code: 'fr', label: 'Français', dir: 'ltr' },
  { code: 'ar', label: 'العربية', dir: 'rtl' },
  { code: 'so', label: 'Soomaali', dir: 'ltr' },
];

type TranslationKeys = {
  // Navigation & Shared
  'nav.overview': string;
  'nav.mission': string;
  'nav.pathways': string;
  'nav.bpoPartners': string;
  'nav.cboAccess': string;
  'nav.signIn': string;
  'nav.signOut': string;
  'nav.backOverview': string;
  'nav.languageLabel': string;

  // Footer
  'footer.tagline': string;
  'footer.region': string;

  // Public Hero
  'hero.eyebrow': string;
  'hero.title': string;
  'hero.subtitle': string;
  'hero.ctaMission': string;
  'hero.ctaPathways': string;
  'hero.ctaBpo': string;

  // Public Pathways Explorer
  'explorer.eyebrow': string;
  'explorer.title': string;
  'explorer.subtitle': string;
  'explorer.searchPlaceholder': string;
  'explorer.allTiers': string;
  'explorer.allCategories': string;
  'explorer.visitOfficial': string;
  'explorer.noResults': string;
  'explorer.resultsCount': string;

  // Public BPO Partners Page
  'bpoPublic.eyebrow': string;
  'bpoPublic.title': string;
  'bpoPublic.subtitle': string;
  'bpoPublic.step1Title': string;
  'bpoPublic.step1Body': string;
  'bpoPublic.step2Title': string;
  'bpoPublic.step2Body': string;
  'bpoPublic.step3Title': string;
  'bpoPublic.step3Body': string;
  'bpoPublic.directoryTitle': string;
  'bpoPublic.directorySubtitle': string;
  'bpoPublic.ctaTitle': string;
  'bpoPublic.ctaBody': string;
  'bpoPublic.ctaButton': string;

  // Dashboard Sidebar & Header
  'dash.nav.overview': string;
  'dash.nav.registry': string;
  'dash.nav.opportunities': string;
  'dash.nav.bpo': string;
  'dash.nav.admin': string;
  'dash.action.registerGraduate': string;
  'dash.action.addOpportunity': string;
  'dash.action.addPartnership': string;
  'dash.action.openDashboard': string;

  // Dashboard Content
  'dash.title': string;
  'dash.subtitle': string;
  'dash.registryTitle': string;
  'dash.registrySubtitle': string;
  'dash.metric.tracked': string;
  'dash.metric.trackedSub': string;
  'dash.metric.idle': string;
  'dash.metric.idleClick': string;
  'dash.metric.bridging': string;
  'dash.metric.bridgingSub': string;
  'dash.metric.active': string;
  'dash.metric.activeSub': string;
  'dash.searchPlaceholder': string;
  'dash.allTiers': string;
  'dash.allZones': string;
  'dash.allGraduates': string;
  'dash.knecAlerts': string;
  'dash.exportCsv': string;
  'dash.openPlan': string;

  // Opportunities & BPO Hub Workspace
  'opp.title': string;
  'opp.subtitle': string;
  'opp.syncButton': string;
  'opp.syncing': string;
  'opp.officialPortal': string;
  'opp.referGraduate': string;
  'bpo.title': string;
  'bpo.subtitle': string;
  'bpo.searchPlaceholder': string;
  'bpo.allTypes': string;
  'bpo.allStatuses': string;
  'bpo.referGraduate': string;
  'bpo.newPartnership': string;
  'bpo.emptyTitle': string;
  'bpo.emptyBody': string;
};

const EN: TranslationKeys = {
  'nav.overview': 'Overview',
  'nav.mission': 'Mission',
  'nav.pathways': 'Pathways',
  'nav.bpoPartners': 'BPO Partners',
  'nav.cboAccess': 'CBO Access',
  'nav.signIn': 'Sign in',
  'nav.signOut': 'Sign out',
  'nav.backOverview': 'Back to Overview',
  'nav.languageLabel': 'Language',

  'footer.tagline': 'Form Four Pathway & BPO Coordination',
  'footer.region': 'Kakuma 1–4 · Kalobeyei Settlement · Turkana West',

  'hero.eyebrow': 'Post-Secondary Youth & BPO Coordination · Turkana West',
  'hero.title': 'Every Form Four graduate deserves a next step—not months of idleness.',
  'hero.subtitle':
    'Across Kakuma and Kalobeyei, hundreds of secondary school leavers finish KCSE each year without direct university admission. Explore verified Kenyan scholarships, NITA vocational courses, and CBO-backed BPO internships built to move every grade tier into learning or work.',
  'hero.ctaMission': 'Explore Our Mission',
  'hero.ctaPathways': 'Explore Student Opportunities',
  'hero.ctaBpo': 'CBO–BPO Partnerships',

  'explorer.eyebrow': 'Verified Opportunities Explorer',
  'explorer.title': 'Legitimate Programs Open to Form Four Graduates',
  'explorer.subtitle':
    'Filter accredited Kenyan & international pathways by your KCSE qualification tier and open official application portals directly.',
  'explorer.searchPlaceholder': 'Search scholarships, KMTC, NITA, JWL, ALX, or BPO tracks...',
  'explorer.allTiers': 'All KCSE Tiers',
  'explorer.allCategories': 'All Categories',
  'explorer.visitOfficial': 'Official Portal',
  'explorer.noResults': 'No verified programs match that filter.',
  'explorer.resultsCount': 'verified programs',

  'bpoPublic.eyebrow': 'CBO–BPO Employer Bridge',
  'bpoPublic.title': 'Connecting Local CBOs with BPO Employers Seeking Graduate Talent',
  'bpoPublic.subtitle':
    'Community-Based Organizations in Kakuma and Kalobeyei pre-screen, mentor, and provide reliable solar/internet hub seats—while impact BPO partners offer paid internships, remote micro-work, and entry-level digital careers for Form Four graduates.',
  'bpoPublic.step1Title': '01. CBO Readiness & Workspace',
  'bpoPublic.step1Body':
    'Local CBOs equip graduates with typing fluency, English work etiquette, ID verification, and supervised computer hub access.',
  'bpoPublic.step2Title': '02. BPO Cohort Demand',
  'bpoPublic.step2Body':
    'BPO employers publish internship slots, remote customer support roles, or data annotation cohorts with clear KCSE & skill thresholds.',
  'bpoPublic.step3Title': '03. Direct Graduate Referral',
  'bpoPublic.step3Body':
    'Coordinators match idle graduates directly into partner BPO tracks and track onboarding, stipends, and retention inside the workspace.',
  'bpoPublic.directoryTitle': 'Active & Model CBO–BPO Partnership Tracks',
  'bpoPublic.directorySubtitle':
    'Examples of impact sourcing and digital employment channels available through verified partner CBOs.',
  'bpoPublic.ctaTitle': 'Are you a CBO coordinator or BPO hiring partner?',
  'bpoPublic.ctaBody':
    'Sign in to publish open internship slots, coordinate MOUs with Kakuma & Kalobeyei CBOs, and receive screened graduate referrals.',
  'bpoPublic.ctaButton': 'Sign in to Partner Hub',

  'dash.nav.overview': 'Overview & Search',
  'dash.nav.registry': 'Graduate Registry',
  'dash.nav.opportunities': 'Opportunities',
  'dash.nav.bpo': 'CBO–BPO Partners',
  'dash.nav.admin': 'Admin Profile',
  'dash.action.registerGraduate': 'Register Graduate',
  'dash.action.addOpportunity': 'Add Opportunity',
  'dash.action.addPartnership': 'Add BPO Partnership',
  'dash.action.openDashboard': 'Open Dashboard',

  'dash.title': 'Form Four Graduate Pathway Tracker',
  'dash.subtitle':
    'Search tracked graduates across Kakuma and Kalobeyei, identify idle youth, and match them with mentorship, courses, scholarships, and BPO internships.',
  'dash.registryTitle': 'Graduate Registry',
  'dash.registrySubtitle':
    'Full searchable roster of Form Four secondary school leavers. Select any graduate to manage pathways and mentorship logs.',
  'dash.metric.tracked': 'Tracked Graduates',
  'dash.metric.trackedSub': 'Across all KCSE grades & zones',
  'dash.metric.idle': 'Idle / Needs Outreach',
  'dash.metric.idleClick': '% of cohort · Click to filter',
  'dash.metric.bridging': 'Non-C+ & Bridging Cohort',
  'dash.metric.bridgingSub': 'C to E grades eligible for TVET & bridging',
  'dash.metric.active': 'Active Pathways & Placed',
  'dash.metric.activeSub': 'In mentorship, courses, scholarships, or work',
  'dash.searchPlaceholder': 'Search by student name, ID, school, grade, zone, CBO, or interest...',
  'dash.allTiers': 'All Qualification Tiers',
  'dash.allZones': 'All Zones',
  'dash.allGraduates': 'All Graduates',
  'dash.knecAlerts': 'KNEC Alerts',
  'dash.exportCsv': 'Export CSV',
  'dash.openPlan': 'Open Plan',

  'opp.title': 'Verified Opportunities, Scholarships & Mentorship Directory',
  'opp.subtitle':
    'Legitimate pathways across Kakuma, Kalobeyei, and national portals—tagged for bridging, TVET, university scholarships, and BPO internships.',
  'opp.syncButton': 'Sync Verified Programs',
  'opp.syncing': 'Syncing...',
  'opp.officialPortal': 'Official Portal',
  'opp.referGraduate': 'Refer Graduate',

  'bpo.title': 'CBO–BPO Partnership Hub',
  'bpo.subtitle':
    'Coordinate agreements between local Kakuma/Kalobeyei CBOs and BPO employers offering internships, apprenticeships, and entry-level work for Form Four graduates.',
  'bpo.searchPlaceholder': 'Search by BPO employer, partner CBO, role title, or requirements...',
  'bpo.allTypes': 'All Work Types',
  'bpo.allStatuses': 'All Partnership Statuses',
  'bpo.referGraduate': 'Refer Graduate',
  'bpo.newPartnership': 'Register CBO–BPO Partnership',
  'bpo.emptyTitle': 'No CBO–BPO partnerships recorded yet',
  'bpo.emptyBody':
    'Register an internship or remote work partnership between a CBO and BPO employer, or sync our verified starter partnerships.',
};

const SW: TranslationKeys = {
  'nav.overview': 'Muhtasari',
  'nav.mission': 'Dhamira',
  'nav.pathways': 'Fursa za Elimu',
  'nav.bpoPartners': 'Washirika wa BPO',
  'nav.cboAccess': 'Ufikiaji wa CBO',
  'nav.signIn': 'Ingia',
  'nav.signOut': 'Toka',
  'nav.backOverview': 'Rudi kwa Muhtasari',
  'nav.languageLabel': 'Lugha',

  'footer.tagline': 'Uratibu wa Fursa za Kidato cha Nne na BPO',
  'footer.region': 'Kakuma 1–4 · Kalobeyei · Turkana Magharibi',

  'hero.eyebrow': 'Uratibu wa Vijana na Ajira za Kidijitali · Turkana Magharibi',
  'hero.title': 'Kila mhitimu wa Kidato cha Nne anastahili hatua inayofuata—si kukaa bila shughuli.',
  'hero.subtitle':
    'Katika Kakuma na Kalobeyei, mamia ya wahitimu wa sekondari humaliza KCSE kila mwaka bila nafasi ya moja kwa moja ya chuo kikuu. Gundua ufadhili halali wa masomo, kozi za ufundi (NITA), na mafunzo ya BPO kupitia mashirika ya CBO.',
  'hero.ctaMission': 'Soma Dhamira Yetu',
  'hero.ctaPathways': 'Tafuta Fursa Halali',
  'hero.ctaBpo': 'Ushirikiano wa CBO–BPO',

  'explorer.eyebrow': 'Fursa Halali Zilizothibitishwa',
  'explorer.title': 'Programu Halali Zinazopatikana kwa Wahitimu wa Kidato cha Nne',
  'explorer.subtitle':
    'Chuja fursa zilizothibitishwa za Kenya na kimataifa kulingana na daraja lako la KCSE na ufungue tovuti rasmi za maombi.',
  'explorer.searchPlaceholder': 'Tafuta ufadhili, KMTC, NITA, JWL, ALX, au nafasi za BPO...',
  'explorer.allTiers': 'Madaraja Yote ya KCSE',
  'explorer.allCategories': 'Aina Zote',
  'explorer.visitOfficial': 'Tovuti Rasmi',
  'explorer.noResults': 'Hakuna programu inayolingana na chaguo lako.',
  'explorer.resultsCount': 'programu zilizothibitishwa',

  'bpoPublic.eyebrow': 'Daraja la Ajira la CBO–BPO',
  'bpoPublic.title': 'Kuunganisha CBO za Mitaa na Waajiri wa BPO Wanaotafuta Wahitimu',
  'bpoPublic.subtitle':
    'Mashirika ya CBO katika Kakuma na Kalobeyei huandaa wahitimu, kutoa ushauri, na vituo vya intaneti—huku kampuni za BPO zikitoa mafunzo ya kazini, kazi za mtandaoni, na ajira za mwanzo.',
  'bpoPublic.step1Title': '01. Maandalizi ya CBO',
  'bpoPublic.step1Body':
    'CBO huwajengea wahitimu uwezo wa kuandika kwa kompyuta, Kiingereza cha kikazi, uthibitisho wa vitambulisho, na upatikanaji wa maabara za kompyuta.',
  'bpoPublic.step2Title': '02. Mahitaji ya Kampuni za BPO',
  'bpoPublic.step2Body':
    'Waajiri wa BPO hutangaza nafasi za mafunzo, huduma kwa wateja mtandaoni, au uchambuzi wa data wakiwa na vigezo wazi vya KCSE.',
  'bpoPublic.step3Title': '03. Rufaa ya Moja kwa Moja',
  'bpoPublic.step3Body':
    'Waratibu huwaunganisha wahitimu moja kwa moja na nafasi za BPO na kufuatilia malipo na maendeleo yao ndani ya mfumo.',
  'bpoPublic.directoryTitle': 'Mifano ya Ushirikiano Hai wa CBO–BPO',
  'bpoPublic.directorySubtitle':
    'Njia za ajira za kidijitali zinazopatikana kupitia ushirikiano wa mashirika ya CBO.',
  'bpoPublic.ctaTitle': 'Je, wewe ni mratibu wa CBO au mwajiri wa BPO?',
  'bpoPublic.ctaBody':
    'Ingia ili kuchapisha nafasi za mafunzo ya kazi, kuratibu mikataba na CBO za Kakuma na Kalobeyei, na kupokea wahitimu.',
  'bpoPublic.ctaButton': 'Ingia Kwenye Kituo cha Washirika',

  'dash.nav.overview': 'Muhtasari na Utafutaji',
  'dash.nav.registry': 'Orodha ya Wahitimu',
  'dash.nav.opportunities': 'Fursa za Masomo',
  'dash.nav.bpo': 'Washirika CBO–BPO',
  'dash.nav.admin': 'Wasifu wa Mratibu',
  'dash.action.registerGraduate': 'Sajili Mhitimu',
  'dash.action.addOpportunity': 'Ongeza Fursa',
  'dash.action.addPartnership': 'Ongeza Ushirikiano BPO',
  'dash.action.openDashboard': 'Fungua Dashibodi',

  'dash.title': 'Mfumo wa Kufuatilia Wahitimu wa Kidato cha Nne',
  'dash.subtitle':
    'Tafuta wahitimu katika Kakuma na Kalobeyei, tambua vijana wasio na shughuli, na uwaunganishe na ushauri, kozi, ufadhili, na mafunzo ya BPO.',
  'dash.registryTitle': 'Orodha ya Wahitimu',
  'dash.registrySubtitle':
    'Orodha kamili ya wahitimu wa sekondari. Chagua mhitimu kusimamia mpango wake na kumbukumbu za ushauri.',
  'dash.metric.tracked': 'Wahitimu Wanaofuatiliwa',
  'dash.metric.trackedSub': 'Madaraja yote ya KCSE na kanda',
  'dash.metric.idle': 'Bila Shughuli / Wanahitaji Msaada',
  'dash.metric.idleClick': '% ya kundi · Bonyeza kuchuja',
  'dash.metric.bridging': 'Kundi la C hadi E na Daraja la Chini',
  'dash.metric.bridgingSub': 'Wanastahili TVET na kozi za daraja',
  'dash.metric.active': 'Waliounganishwa na Fursa',
  'dash.metric.activeSub': 'Katika ushauri, kozi, ufadhili, au kazi',
  'dash.searchPlaceholder': 'Tafuta kwa jina, kitambulisho, shule, alama, kanda, au CBO...',
  'dash.allTiers': 'Madaraja Yote',
  'dash.allZones': 'Kanda Zote',
  'dash.allGraduates': 'Wahitimu Wote',
  'dash.knecAlerts': 'Arifa za KNEC',
  'dash.exportCsv': 'Pakua CSV',
  'dash.openPlan': 'Fungua Mpango',

  'opp.title': 'Orodha ya Fursa Halali, Ufadhili na Ushauri',
  'opp.subtitle':
    'Programu zilizothibitishwa katika Kakuma, Kalobeyei, na tovuti za kitaifa kwa vyuo, TVET, ufadhili, na mafunzo ya BPO.',
  'opp.syncButton': 'Leta Programu Zilizothibitishwa',
  'opp.syncing': 'Inaleta...',
  'opp.officialPortal': 'Tovuti Rasmi',
  'opp.referGraduate': 'Pendekeza Mhitimu',

  'bpo.title': 'Kituo cha Ushirikiano wa CBO–BPO',
  'bpo.subtitle':
    'Simamia ushirikiano kati ya mashirika ya CBO na waajiri wa BPO wanaotoa mafunzo kazini na ajira kwa wahitimu wa Kidato cha Nne.',
  'bpo.searchPlaceholder': 'Tafuta mwajiri wa BPO, CBO mshirika, nafasi, au vigezo...',
  'bpo.allTypes': 'Aina Zote za Kazi',
  'bpo.allStatuses': 'Hali Zote za Ushirikiano',
  'bpo.referGraduate': 'Pendekeza Mhitimu',
  'bpo.newPartnership': 'Sajili Ushirikiano wa CBO–BPO',
  'bpo.emptyTitle': 'Hakuna ushirikiano wa CBO–BPO uliosajiliwa bado',
  'bpo.emptyBody':
    'Sajili ushirikiano mpya wa mafunzo au kazi kati ya CBO na kampuni ya BPO, au leta mifano iliyothibitishwa.',
};

const FR: TranslationKeys = {
  'nav.overview': 'Aperçu',
  'nav.mission': 'Mission',
  'nav.pathways': 'Parcours',
  'nav.bpoPartners': 'Partenaires BPO',
  'nav.cboAccess': 'Accès OCB',
  'nav.signIn': 'Connexion',
  'nav.signOut': 'Déconnexion',
  'nav.backOverview': 'Retour à l’aperçu',
  'nav.languageLabel': 'Langue',

  'footer.tagline': 'Coordination des diplômés Form 4 et BPO',
  'footer.region': 'Kakuma 1–4 · Kalobeyei · Turkana Ouest',

  'hero.eyebrow': 'Coordination Jeunesse & BPO · Turkana Ouest',
  'hero.title': 'Chaque diplômé de terminale mérite une suite concrète—pas des mois d’inactivité.',
  'hero.subtitle':
    'À Kakuma et Kalobeyei, des centaines d’élèves terminent le KCSE chaque année sans admission universitaire directe. Découvrez des bourses fiables, des formations NITA et des stages BPO soutenus par les OCB.',
  'hero.ctaMission': 'Découvrir notre mission',
  'hero.ctaPathways': 'Explorer les opportunités',
  'hero.ctaBpo': 'Partenariats OCB–BPO',

  'explorer.eyebrow': 'Explorateur d’opportunités vérifiées',
  'explorer.title': 'Programmes légitimes ouverts aux diplômés du secondaire',
  'explorer.subtitle':
    'Filtrez les programmes accrédités selon votre niveau KCSE et accédez directement aux portails officiels.',
  'explorer.searchPlaceholder': 'Rechercher bourses, KMTC, NITA, JWL, ALX ou BPO...',
  'explorer.allTiers': 'Tous les niveaux KCSE',
  'explorer.allCategories': 'Toutes les catégories',
  'explorer.visitOfficial': 'Portail officiel',
  'explorer.noResults': 'Aucun programme vérifié ne correspond à ce filtre.',
  'explorer.resultsCount': 'programmes vérifiés',

  'bpoPublic.eyebrow': 'Passerelle Employeurs OCB–BPO',
  'bpoPublic.title': 'Relier les OCB locales aux entreprises BPO qui recrutent des diplômés',
  'bpoPublic.subtitle':
    'Les OCB de Kakuma et Kalobeyei pré-sélectionnent les jeunes et offrent des salles connectées, tandis que les partenaires BPO proposent stages rémunérés, micro-travail à distance et emplois numériques.',
  'bpoPublic.step1Title': '01. Préparation par l’OCB',
  'bpoPublic.step1Body':
    'Les OCB forment à la dactylographie, à l’anglais professionnel et fournissent un accès encadré aux postes informatiques.',
  'bpoPublic.step2Title': '02. Offres des entreprises BPO',
  'bpoPublic.step2Body':
    'Les employeurs BPO publient leurs postes de stage, support client à distance ou annotation de données avec des critères clairs.',
  'bpoPublic.step3Title': '03. Orientation directe',
  'bpoPublic.step3Body':
    'Les coordinateurs orientent les jeunes inactifs vers les cohortes BPO et suivent leur intégration.',
  'bpoPublic.directoryTitle': 'Pistes actives de partenariat OCB–BPO',
  'bpoPublic.directorySubtitle':
    'Exemples de passerelles numériques accessibles via nos organisations partenaires.',
  'bpoPublic.ctaTitle': 'Vous êtes coordinateur OCB ou recruteur BPO ?',
  'bpoPublic.ctaBody':
    'Connectez-vous pour publier des offres de stage, nouer des accords avec les OCB et recevoir des candidatures qualifiées.',
  'bpoPublic.ctaButton': 'Accéder au portail partenaires',

  'dash.nav.overview': 'Aperçu & Recherche',
  'dash.nav.registry': 'Registre des diplômés',
  'dash.nav.opportunities': 'Opportunités',
  'dash.nav.bpo': 'Partenaires OCB–BPO',
  'dash.nav.admin': 'Profil Admin',
  'dash.action.registerGraduate': 'Inscrire un diplômé',
  'dash.action.addOpportunity': 'Ajouter une opportunité',
  'dash.action.addPartnership': 'Nouveau partenariat BPO',
  'dash.action.openDashboard': 'Ouvrir le tableau',

  'dash.title': 'Suivi des diplômés Form Four',
  'dash.subtitle':
    'Recherchez les jeunes suivis à Kakuma et Kalobeyei, identifiez ceux sans activité et orientez-les vers mentorat, formations, bourses ou stages BPO.',
  'dash.registryTitle': 'Registre des diplômés',
  'dash.registrySubtitle':
    'Liste complète des sortants du secondaire. Sélectionnez un profil pour gérer son parcours.',
  'dash.metric.tracked': 'Diplômés suivis',
  'dash.metric.trackedSub': 'Toutes notes KCSE et zones',
  'dash.metric.idle': 'Inactifs / À orienter',
  'dash.metric.idleClick': '% de la cohorte · Cliquer pour filtrer',
  'dash.metric.bridging': 'Cohorte C à E & Passerelles',
  'dash.metric.bridgingSub': 'Éligibles TVET et cours passerelles',
  'dash.metric.active': 'Parcours actifs & Placés',
  'dash.metric.activeSub': 'Mentorat, cours, bourses ou emploi',
  'dash.searchPlaceholder': 'Rechercher par nom, ID, école, note, zone ou OCB...',
  'dash.allTiers': 'Tous les niveaux',
  'dash.allZones': 'Toutes les zones',
  'dash.allGraduates': 'Tous les diplômés',
  'dash.knecAlerts': 'Alertes KNEC',
  'dash.exportCsv': 'Exporter CSV',
  'dash.openPlan': 'Ouvrir le plan',

  'opp.title': 'Répertoire des opportunités, bourses et mentorat',
  'opp.subtitle':
    'Programmes vérifiés à Kakuma, Kalobeyei et au niveau national pour passerelles, TVET, bourses et stages BPO.',
  'opp.syncButton': 'Synchroniser les programmes vérifiés',
  'opp.syncing': 'Synchronisation...',
  'opp.officialPortal': 'Portail officiel',
  'opp.referGraduate': 'Orienter un diplômé',

  'bpo.title': 'Pôle Partenariats OCB–BPO',
  'bpo.subtitle':
    'Gérez les partenariats entre OCB locales et employeurs BPO proposant stages, apprentissages et emplois d’entrée.',
  'bpo.searchPlaceholder': 'Rechercher entreprise BPO, OCB partenaire ou poste...',
  'bpo.allTypes': 'Tous les types',
  'bpo.allStatuses': 'Tous les statuts',
  'bpo.referGraduate': 'Orienter un diplômé',
  'bpo.newPartnership': 'Ajouter un partenariat OCB–BPO',
  'bpo.emptyTitle': 'Aucun partenariat OCB–BPO enregistré',
  'bpo.emptyBody':
    'Créez un partenariat de stage ou de travail à distance, ou synchronisez nos partenaires vérifiés.',
};

const AR: TranslationKeys = {
  'nav.overview': 'نظرة عامة',
  'nav.mission': 'رسالتنا',
  'nav.pathways': 'المسارات',
  'nav.bpoPartners': 'شركاء BPO',
  'nav.cboAccess': 'دخول المنظمات',
  'nav.signIn': 'تسجيل الدخول',
  'nav.signOut': 'تسجيل الخروج',
  'nav.backOverview': 'العودة إلى النظرة العامة',
  'nav.languageLabel': 'اللغة',

  'footer.tagline': 'تنسيق مسارات خريجي الثانوية وشركات BPO',
  'footer.region': 'كاكوما 1–4 · مستوطنة كالوبيي · غرب توركانا',

  'hero.eyebrow': 'تنسيق مسارات الشباب والتوظيف الرقمي · غرب توركانا',
  'hero.title': 'كل خريج من الصف الرابع الثانوي يستحق خطوة تالية—لا أشهرًا من الفراغ.',
  'hero.subtitle':
    'في كاكوما وكالوبيي، ينهي مئات الطلاب امتحان KCSE سنويًا دون قبول جامعي مباشر. استكشف المنح الدراسية المعتمدة ودورات التدريب المهني NITA وبرامج التدريب لدى شركات BPO بالتعاون مع المنظمات المحلية.',
  'hero.ctaMission': 'اكتشف رسالتنا',
  'hero.ctaPathways': 'استكشف الفرص الموثوقة',
  'hero.ctaBpo': 'شراكات CBO–BPO',

  'explorer.eyebrow': 'مستكشف الفرص الموثوقة',
  'explorer.title': 'برامج معتمدة ومتاحة لخريجي الثانوية',
  'explorer.subtitle':
    'صفِّ المسارات المعتمدة في كينيا والعالم حسب تقدير KCSE وافتح بوابات التقديم الرسمية مباشرة.',
  'explorer.searchPlaceholder': 'ابحث عن المنح، KMTC، NITA، JWL، ALX، أو وظائف BPO...',
  'explorer.allTiers': 'جميع مستويات KCSE',
  'explorer.allCategories': 'جميع الفئات',
  'explorer.visitOfficial': 'البوابة الرسمية',
  'explorer.noResults': 'لا توجد برامج مطابقة لبحثك.',
  'explorer.resultsCount': 'برامج موثوقة',

  'bpoPublic.eyebrow': 'جسر التوظيف بين CBO و BPO',
  'bpoPublic.title': 'ربط المنظمات المحلية بشركات BPO الباحثة عن خريجين للتدريب والعمل',
  'bpoPublic.subtitle':
    'تتولى المنظمات المجتمعية في كاكوما وكالوبيي تأهيل الخريجين وتوفير مراكز الإنترنت، بينما تقدم شركات BPO فرص تدريب مدفوعة وعمل عن بُعد ووظائف رقمية للمبتدئين.',
  'bpoPublic.step1Title': '01. الجاهزية عبر المنظمة المحلية',
  'bpoPublic.step1Body':
    'تدرب المنظمات الخريجين على مهارات الكتابة الرقمية واللغة الإنجليزية العملية وتتيح معامل الحاسوب.',
  'bpoPublic.step2Title': '02. احتياجات شركات BPO',
  'bpoPublic.step2Body':
    'تنشر شركات BPO مقاعد التدريب أو دعم العملاء أو معالجة البيانات مع متطلبات واضحة.',
  'bpoPublic.step3Title': '03. الإحالة والمتابعة المباشرة',
  'bpoPublic.step3Body':
    'يحيل المنسقون الخريجين الباحثين عن عمل مباشرة إلى برامج BPO ويتابعون توظيفهم ومكافآتهم.',
  'bpoPublic.directoryTitle': 'مسارات شراكة CBO–BPO النشطة',
  'bpoPublic.directorySubtitle':
    'نماذج للتوظيف الرقمي والتدريب المتاح عبر المنظمات الشريكة المعتمدة.',
  'bpoPublic.ctaTitle': 'هل أنت منسق منظمة مجتمعية أو شريك توظيف BPO؟',
  'bpoPublic.ctaBody':
    'سجل الدخول لنشر فرص التدريب والعمل، وتنسيق الشراكات في كاكوما وكالوبيي، واستقبال ترشيحات الخريجين.',
  'bpoPublic.ctaButton': 'الدخول إلى مركز الشركاء',

  'dash.nav.overview': 'نظرة عامة وبحث',
  'dash.nav.registry': 'سجل الخريجين',
  'dash.nav.opportunities': 'الفرص',
  'dash.nav.bpo': 'شراكات CBO–BPO',
  'dash.nav.admin': 'ملف المسؤول',
  'dash.action.registerGraduate': 'تسجيل خريج',
  'dash.action.addOpportunity': 'إضافة فرصة',
  'dash.action.addPartnership': 'إضافة شراكة BPO',
  'dash.action.openDashboard': 'فتح لوحة التحكم',

  'dash.title': 'متابعة مسارات خريجي الثانوية',
  'dash.subtitle':
    'ابحث عن الخريجين في كاكوما وكالوبيي، وحدد الشباب غير المنخرطين، واربطهم بالإرشاد والدورات والمنح وتدريب BPO.',
  'dash.registryTitle': 'سجل الخريجين',
  'dash.registrySubtitle': 'القائمة الكاملة لخريجي الثانوية. اختر أي خريج لإدارة مساره.',
  'dash.metric.tracked': 'الخريجون المتابعون',
  'dash.metric.trackedSub': 'عبر جميع تقديرات KCSE والمناطق',
  'dash.metric.idle': 'بلا مسار / بحاجة لمتابعة',
  'dash.metric.idleClick': '% من الدفعة · انقر للتصفية',
  'dash.metric.bridging': 'دفعة C إلى E والمسار المهني',
  'dash.metric.bridgingSub': 'مؤهلون للتدريب المهني والبرامج الجسرية',
  'dash.metric.active': 'مسارات نشطة ومقبولون',
  'dash.metric.activeSub': 'في الإرشاد أو الدورات أو المنح أو العمل',
  'dash.searchPlaceholder': 'ابحث بالاسم أو الرقم أو المدرسة أو التقدير أو المنطقة...',
  'dash.allTiers': 'جميع المستويات',
  'dash.allZones': 'جميع المناطق',
  'dash.allGraduates': 'جميع الخريجين',
  'dash.knecAlerts': 'تنبيهات KNEC',
  'dash.exportCsv': 'تصدير CSV',
  'dash.openPlan': 'فتح الخطة',

  'opp.title': 'دليل الفرص الموثوقة والمنح والإرشاد',
  'opp.subtitle':
    'برامج معتمدة في كاكوما وكالوبيي والبوابات الوطنية للمنح والتدريب المهني وتدريب BPO.',
  'opp.syncButton': 'مزامنة البرامج الموثوقة',
  'opp.syncing': 'جارٍ المزامنة...',
  'opp.officialPortal': 'البوابة الرسمية',
  'opp.referGraduate': 'ترشيح خريج',

  'bpo.title': 'مركز شراكات CBO–BPO',
  'bpo.subtitle':
    'إدارة الاتفاقيات بين المنظمات المحلية وشركات BPO لتوفير التدريب المهني والوظائف لخريجي الثانوية.',
  'bpo.searchPlaceholder': 'ابحث باسم شركة BPO أو المنظمة الشريكة أو الوظيفة...',
  'bpo.allTypes': 'جميع أنواع العمل',
  'bpo.allStatuses': 'جميع حالات الشراكة',
  'bpo.referGraduate': 'ترشيح خريج',
  'bpo.newPartnership': 'تسجيل شراكة CBO–BPO',
  'bpo.emptyTitle': 'لا توجد شراكات CBO–BPO مسجلة بعد',
  'bpo.emptyBody':
    'سجل شراكة تدريب أو عمل عن بُعد جديدة، أو قم بمزامنة الشراكات المبدئية الموثوقة.',
};

const SO: TranslationKeys = {
  'nav.overview': 'Guudmar',
  'nav.mission': 'Ujeeddo',
  'nav.pathways': 'Fursadaha',
  'nav.bpoPartners': 'Wada-shaqeynta BPO',
  'nav.cboAccess': 'Gelitaanka CBO',
  'nav.signIn': 'Soo gal',
  'nav.signOut': 'Ka bax',
  'nav.backOverview': 'Ku noqo Guudmarka',
  'nav.languageLabel': 'Luqadda',

  'footer.tagline': 'Isku-dubbaridka Ardayda Form Four iyo BPO',
  'footer.region': 'Kakuma 1–4 · Kalobeyei · Galbeedka Turkana',

  'hero.eyebrow': 'Isku-xirka Dhalinyarada & Shaqooyinka Dijitaalka · Galbeedka Turkana',
  'hero.title': 'Arday kasta oo dhameeya Form Four wuxuu mudan yahay tallaabo xigta—ma aha bilo shaqo la’aan ah.',
  'hero.subtitle':
    'Kakuma iyo Kalobeyei, boqolaal arday ayaa sanad kasta dhameeya KCSE iyagoo aan helin jaamacad toos ah. Sahmi deeqo waxbarasho oo la hubiyay, xirfadaha NITA, iyo tababarro BPO ah oo ay taageeraan CBO-yada.',
  'hero.ctaMission': 'Akhri Ujeeddadeenna',
  'hero.ctaPathways': 'Sahmi Fursadaha La Hubiyay',
  'hero.ctaBpo': 'Iskaashiga CBO–BPO',

  'explorer.eyebrow': 'Sahamiyaha Fursadaha La Hubiyay',
  'explorer.title': 'Barnaamijyo Sax ah oo u Furan Ardayda Form Four',
  'explorer.subtitle':
    'Kala shaandhee fursadaha Kenya iyo kuwa caalamiga ah adigoo eegaya darajadaada KCSE oo booqo bogagga rasmiga ah.',
  'explorer.searchPlaceholder': 'Raadi deeqo waxbarasho, KMTC, NITA, JWL, ALX, ama BPO...',
  'explorer.allTiers': 'Dhammaan Darajooyinka KCSE',
  'explorer.allCategories': 'Dhammaan Qaybaha',
  'explorer.visitOfficial': 'Bogga Rasmiga ah',
  'explorer.noResults': 'Ma jiraan barnaamijyo la mid ah raadintaada.',
  'explorer.resultsCount': 'barnaamijyo la hubiyay',

  'bpoPublic.eyebrow': 'Buundada Shaqada ee CBO–BPO',
  'bpoPublic.title': 'Isku-xirka Ururrada CBO iyo Shirkadaha BPO ee Doonaya Ardayda Qalin-jabisay',
  'bpoPublic.subtitle':
    'Ururrada CBO ee Kakuma iyo Kalobeyei waxay diyaariyaan ardayda iyagoo siinaya tababar iyo internet—halka shirkadaha BPO ay bixiyaan layliyo mushahar leh iyo shaqooyin dijitaal ah.',
  'bpoPublic.step1Title': '01. Diyaarinta CBO',
  'bpoPublic.step1Body':
    'CBO-yadu waxay baraan qoraalka kombiyuutarka, xirfadaha shaqada, iyo gelitaanka xarumaha kombiyuutarka.',
  'bpoPublic.step2Title': '02. Baahida Shirkadaha BPO',
  'bpoPublic.step2Body':
    'Shirkadaha BPO waxay soo bandhigaan boosaska tababarka, adeegga macaamiisha, iyo shaqada xogta.',
  'bpoPublic.step3Title': '03. U Gudbinta Tooska ah',
  'bpoPublic.step3Body':
    'Isku-duwayaashu waxay si toos ah ugu xiraan dhalinyarada shaqo la’aanta ah shirkadaha BPO.',
  'bpoPublic.directoryTitle': 'Wadooyinka Iskaashiga CBO–BPO ee Shaqeeya',
  'bpoPublic.directorySubtitle':
    'Tusaalooyinka shaqooyinka dijitaalka ah ee laga heli karo CBO-yada la shaqeeya.',
  'bpoPublic.ctaTitle': 'Ma tahay isku-duwe CBO ama shirkad BPO ah?',
  'bpoPublic.ctaBody':
    'Soo gal si aad u daabacdo boosaska layliga, ula heshiiso CBO-yada Kakuma & Kalobeyei, una hesho arday diyaarsan.',
  'bpoPublic.ctaButton': 'Gal Xarunta Wada-shaqeynta',

  'dash.nav.overview': 'Guudmar & Raadin',
  'dash.nav.registry': 'Diiwaanka Ardayda',
  'dash.nav.opportunities': 'Fursadaha',
  'dash.nav.bpo': 'Wada-shaqeynta CBO–BPO',
  'dash.nav.admin': 'Xogta Maamulka',
  'dash.action.registerGraduate': 'Diiwaangeli Arday',
  'dash.action.addOpportunity': 'Ku dar Fursad',
  'dash.action.addPartnership': 'Ku dar Iskaashi BPO',
  'dash.action.openDashboard': 'Fur Dashboard',

  'dash.title': 'Raadraaca Wadooyinka Ardayda Form Four',
  'dash.subtitle':
    'Raadi ardayda Kakuma iyo Kalobeyei, aqoonso dhalinyarada fadhida, kuna xir latalin, koorsooyin, deeqo, iyo tababarro BPO.',
  'dash.registryTitle': 'Diiwaanka Ardayda',
  'dash.registrySubtitle': 'Liiska buuxa ee ardayda dhameysay dugsiga sare.',
  'dash.metric.tracked': 'Ardayda la Raadraaco',
  'dash.metric.trackedSub': 'Dhammaan darajooyinka KCSE',
  'dash.metric.idle': 'Fadhiya / U baahan Caawimo',
  'dash.metric.idleClick': '% kooxda · Riix si aad u shaandheyso',
  'dash.metric.bridging': 'Kooxda C ilaa E & Xirfadaha',
  'dash.metric.bridgingSub': 'U qalma TVET iyo koorsooyinka buundada',
  'dash.metric.active': 'Wadooyin Firfircoon',
  'dash.metric.activeSub': 'Ku jira latalin, koorso, deeq, ama shaqo',
  'dash.searchPlaceholder': 'Ku raadi magac, aqoonsi, dugsi, darajo, aag, ama CBO...',
  'dash.allTiers': 'Dhammaan Darajooyinka',
  'dash.allZones': 'Dhammaan Aagagga',
  'dash.allGraduates': 'Dhammaan Ardayda',
  'dash.knecAlerts': 'Ogeysiisyada KNEC',
  'dash.exportCsv': 'Soo deji CSV',
  'dash.openPlan': 'Fur Qorshaha',

  'opp.title': 'Buugga Fursadaha, Deeqaha & Latalinta',
  'opp.subtitle':
    'Barnaamijyo la hubiyay oo Kakuma, Kalobeyei, iyo heer qaran ah oo loogu talagalay TVET, jaamacadaha, iyo BPO.',
  'opp.syncButton': 'Soo deji Barnaamijyada La Hubiyay',
  'opp.syncing': 'Waa la soo dejinayaa...',
  'opp.officialPortal': 'Bogga Rasmiga ah',
  'opp.referGraduate': 'U gudbi Arday',

  'bpo.title': 'Xarunta Iskaashiga CBO–BPO',
  'bpo.subtitle':
    'Maamul heshiisyada u dhexeeya CBO-yada iyo shirkadaha BPO ee bixiya tababarka iyo shaqada ardayda Form Four.',
  'bpo.searchPlaceholder': 'Raadi shirkadda BPO, CBO, ama shaqada...',
  'bpo.allTypes': 'Dhammaan Noocyada Shaqada',
  'bpo.allStatuses': 'Dhammaan Xaaladaha',
  'bpo.referGraduate': 'U gudbi Arday',
  'bpo.newPartnership': 'Diiwaangeli Iskaashi CBO–BPO',
  'bpo.emptyTitle': 'Weli lama diiwaangelin iskaashi CBO–BPO',
  'bpo.emptyBody':
    'Diiwaangeli iskaashi cusub oo u dhexeeya CBO iyo shirkad BPO, ama soo deji tusaalooyinka la hubiyay.',
};

export type TranslationKey = keyof TranslationKeys;

export const TRANSLATIONS: Record<LanguageCode, TranslationKeys> = {
  en: EN,
  sw: SW,
  fr: FR,
  ar: AR,
  so: SO,
};
