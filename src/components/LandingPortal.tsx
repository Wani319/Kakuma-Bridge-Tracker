import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  ExternalLink,
  Lock,
  Menu,
  Search,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { OPPORTUNITY_CATEGORIES, QUALIFICATION_TIERS } from '../lib/validation';
import {
  VERIFIED_BPO_PARTNERSHIPS,
  VERIFIED_OPPORTUNITIES,
} from '../lib/verifiedCatalog';
import type { OpportunityCategory, QualificationTier } from '../types';
import { AppFooter, type PublicPage } from './AppFooter';
import { BrandLogo } from './BrandLogo';
import { LanguageSelector } from './LanguageSelector';

function parseHashToPage(hash: string): PublicPage {
  const cleaned = hash.replace(/^#/, '').toLowerCase();
  if (cleaned === 'mission') return 'mission';
  if (cleaned === 'pathways') return 'pathways';
  if (cleaned === 'bpo-partners' || cleaned === 'bpo') return 'bpo-partners';
  if (cleaned === 'cbo-access' || cleaned === 'governance') return 'cbo-access';
  return 'home';
}

export function LandingPortal() {
  const { signInWithGoogle, authError } = useAuth();
  const { t } = useLanguage();
  const [page, setPage] = useState<PublicPage>(() =>
    typeof window !== 'undefined' ? parseHashToPage(window.location.hash) : 'home',
  );
  const [imgFailed, setImgFailed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Public student opportunity explorer filters
  const [oppSearch, setOppSearch] = useState('');
  const [oppTierFilter, setOppTierFilter] = useState<'All' | QualificationTier>('All');
  const [oppCategoryFilter, setOppCategoryFilter] = useState<'All' | OpportunityCategory>('All');

  useEffect(() => {
    const onHashChange = () => {
      setPage(parseHashToPage(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = (nextPage: PublicPage) => {
    setPage(nextPage);
    setMobileNavOpen(false);
    const nextHash = nextPage === 'home' ? '#overview' : `#${nextPage}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredVerifiedOpps = useMemo(() => {
    const q = oppSearch.trim().toLowerCase();
    return VERIFIED_OPPORTUNITIES.filter((opp) => {
      if (oppTierFilter !== 'All' && !opp.eligibleTiers.includes(oppTierFilter)) return false;
      if (oppCategoryFilter !== 'All' && opp.category !== oppCategoryFilter) return false;
      if (!q) return true;
      return (
        opp.title.toLowerCase().includes(q) ||
        opp.providerOrg.toLowerCase().includes(q) ||
        opp.description.toLowerCase().includes(q) ||
        opp.minGradeLabel.toLowerCase().includes(q)
      );
    });
  }, [oppSearch, oppTierFilter, oppCategoryFilter]);

  const navLinks: Array<{ id: PublicPage; label: string }> = [
    { id: 'home', label: t('nav.overview') },
    { id: 'mission', label: t('nav.mission') },
    { id: 'pathways', label: t('nav.pathways') },
    { id: 'bpo-partners', label: t('nav.bpoPartners') },
    { id: 'cbo-access', label: t('nav.cboAccess') },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col overflow-x-hidden">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 w-full bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 sm:py-3 flex items-center justify-between gap-2 sm:gap-4 md:gap-8">
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileNavOpen}
              className="md:hidden p-1.5 -ms-1 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 min-h-[44px] min-w-[44px] inline-flex items-center justify-center shrink-0"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('home')}
              aria-label="Go to overview"
              className="shrink-0 flex items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 rounded-lg"
            >
              <BrandLogo />
            </button>
          </div>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm font-medium">
            {navLinks.map((item) => {
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`transition-colors whitespace-nowrap shrink-0 underline-offset-8 ${
                    active
                      ? 'text-teal-800 font-semibold underline decoration-2'
                      : 'text-slate-600 hover:text-slate-900 hover:underline'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <LanguageSelector compact />
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="px-2.5 sm:px-4 py-2 min-h-[40px] sm:min-h-[38px] rounded-lg bg-teal-700 text-white text-xs sm:text-sm font-medium hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 transition-colors whitespace-nowrap shrink-0"
            >
              {t('nav.signIn')}
            </button>
          </div>
        </div>

        {/* Always-Visible Smartphone Horizontal Page Strip */}
        <nav
          aria-label="Mobile quick navigation"
          className="md:hidden border-t border-slate-100 bg-slate-50/90 px-3 py-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar"
        >
          {navLinks.map((item) => {
            const active = page === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`px-3 py-1.5 min-h-[36px] rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-white text-teal-800 font-semibold border border-slate-200 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Mobile Navigation Drawer */}
        {mobileNavOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-slate-200 bg-slate-50 px-4 py-2 flex flex-col gap-1"
          >
            {navLinks.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`px-3 py-2.5 min-h-[44px] flex items-center text-start text-sm font-medium rounded-lg ${
                  page === item.id
                    ? 'bg-white text-teal-800 font-semibold border border-slate-200'
                    : 'text-slate-700 hover:bg-white'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 pb-1 px-1 border-t border-slate-200 mt-1">
              <LanguageSelector />
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">
        {page === 'home' && (
          <>
            {/* Editorial Hero */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-10 sm:pt-12 sm:pb-14 lg:pt-16 lg:pb-16">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                <div className="lg:col-span-6 flex flex-col justify-center">
                  <p className="text-xs font-medium text-teal-700 tracking-wide mb-3">
                    {t('hero.eyebrow')}
                  </p>
                  <h1 className="font-display text-2xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-slate-900 leading-[1.15] text-balance mb-4 sm:mb-5">
                    {t('hero.title')}
                  </h1>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl mb-6 sm:mb-8">
                    {t('hero.subtitle')}
                  </p>

                  <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-5">
                    <button
                      type="button"
                      onClick={() => navigateTo('pathways')}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-4 sm:px-5 py-3 min-h-[44px] rounded-lg bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 transition-colors sm:whitespace-nowrap text-center shrink-0"
                    >
                      <span>{t('hero.ctaPathways')}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo('bpo-partners')}
                      className="inline-flex items-center justify-center sm:justify-start gap-1.5 text-sm font-medium text-teal-800 hover:underline py-2 min-h-[44px] transition-colors sm:whitespace-nowrap text-center"
                    >
                      <span>{t('hero.ctaBpo')}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo('mission')}
                      className="inline-flex items-center justify-center sm:justify-start gap-1.5 text-sm font-medium text-slate-600 hover:text-teal-800 py-2 min-h-[44px] transition-colors sm:whitespace-nowrap text-center"
                    >
                      <span>{t('hero.ctaMission')}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  </div>

                  {authError && (
                    <div
                      role="alert"
                      className="mt-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800"
                    >
                      {authError}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-6">
                  <div className="h-full min-h-[220px] sm:min-h-[300px] lg:min-h-[380px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                    {!imgFailed ? (
                      <img
                        src="/src/assets/images/kakuma_community_learning_1795804514026.jpg"
                        alt="Community mentor guiding Form Four secondary school graduates over notebooks and a laptop in a Kakuma learning center"
                        referrerPolicy="no-referrer"
                        onError={() => setImgFailed(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 sm:p-8 text-center bg-gradient-to-br from-slate-100 to-teal-50">
                        <BookOpen className="w-10 h-10 text-teal-700 mb-3" />
                        <p className="font-display text-base font-semibold text-slate-900">
                          Community Learning &amp; Mentorship Hubs
                        </p>
                        <p className="text-sm text-slate-600 mt-1 max-w-xs">
                          Supporting school leavers from exam day through verified enrollment.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Interactive Directory Strip to Detailed Pages */}
            <section className="border-t border-slate-200 bg-white">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => navigateTo('mission')}
                    className="bg-white p-5 sm:p-6 text-start hover:bg-slate-50 transition-colors flex flex-col justify-between gap-4"
                  >
                    <div>
                      <p className="font-mono text-xs text-teal-700 mb-2">01. Why It Matters</p>
                      <h2 className="font-display text-base font-semibold text-slate-900 mb-2">
                        Prevent Post-School Idleness
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        See how shared cohort tracking stops C through E graduates from dropping off the radar after Form Four.
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700">
                      Read Mission <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateTo('pathways')}
                    className="bg-white p-5 sm:p-6 text-start hover:bg-slate-50 transition-colors flex flex-col justify-between gap-4"
                  >
                    <div>
                      <p className="font-mono text-xs text-teal-700 mb-2">02. Verified Opportunities</p>
                      <h2 className="font-display text-base font-semibold text-slate-900 mb-2">
                        Scholarships, TVET &amp; Diplomas
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        Browse legitimate programs including DAFI, KUCCPS, KMTC, NITA Solar PV, JWL, ALX Africa, and Ajira Digital by KCSE grade.
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700">
                      Explore Programs <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateTo('bpo-partners')}
                    className="bg-white p-5 sm:p-6 text-start hover:bg-slate-50 transition-colors flex flex-col justify-between gap-4"
                  >
                    <div>
                      <p className="font-mono text-xs text-teal-700 mb-2">03. Graduate Employment</p>
                      <h2 className="font-display text-base font-semibold text-slate-900 mb-2">
                        CBO–BPO Partnership Hub
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        Connect local CBO hubs with BPO employers offering paid internships, remote micro-work, and digital careers for Form Four graduates.
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700">
                      Explore BPO Partners <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateTo('cbo-access')}
                    className="bg-white p-5 sm:p-6 text-start hover:bg-slate-50 transition-colors flex flex-col justify-between gap-4"
                  >
                    <div>
                      <p className="font-mono text-xs text-teal-700 mb-2">04. Data Governance</p>
                      <h2 className="font-display text-base font-semibold text-slate-900 mb-2">
                        Verified CBO Access
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        Role-gated profiles ensure sensitive student phone numbers and KCSE grades stay strictly with approved partners.
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700">
                      Review Access Rules <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                </div>
              </div>
            </section>
          </>
        )}

        {page === 'mission' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10 sm:space-y-12">
            {/* Breadcrumb & Page Title */}
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-teal-800 transition-colors py-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Overview
              </button>

              <div className="max-w-3xl">
                <p className="text-xs font-medium text-teal-700 tracking-wide mb-2">
                  Our Mission
                </p>
                <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance leading-[1.15]">
                  Closing the transition gap between secondary school and sustainable livelihoods.
                </h1>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed mt-4">
                  In Kenya, direct university admission requires a KCSE mean grade of C+ or higher. Yet across secondary schools in Kakuma Refugee Camp, Kalobeyei Integrated Settlement, and Turkana West, the vast majority of Form Four leavers score between C and E—or wait months for examination verification. Without active guidance, capable young adults face prolonged idleness, isolation, and missed training intakes.
                </p>
              </div>
            </div>

            {/* Before vs With Kakuma Bridge Comparison */}
            <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 sm:px-6 py-4 border-b border-slate-200">
                <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900">
                  Why Fragmented Spreadsheets Fail Graduates—And What Changes Here
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-slate-200">
                <div className="bg-white p-5 sm:p-6 space-y-3">
                  <p className="font-mono text-xs text-teal-700">01. Cohort Visibility</p>
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    From Paper Registers to Shared Search
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    <span className="font-semibold text-slate-700">Before:</span> Paper sign-in sheets stayed inside individual school offices or CBO binders, making it impossible to spot who was still unplaced across zones.
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed pt-2 border-t border-slate-100">
                    <span className="font-semibold text-teal-800">With Kakuma Bridge:</span> Coordinators search one live roster by secondary school, camp zone, KCSE grade, or career interest in seconds.
                  </p>
                </div>

                <div className="bg-white p-5 sm:p-6 space-y-3">
                  <p className="font-mono text-xs text-teal-700">02. Inclusive Prioritization</p>
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    From Cut-Off Bias to Full-Cohort Outreach
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    <span className="font-semibold text-slate-700">Before:</span> Follow-up energy centered heavily on top scholarship finalists while D+ and below youth were left to navigate scarce local jobs alone.
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed pt-2 border-t border-slate-100">
                    <span className="font-semibold text-teal-800">With Kakuma Bridge:</span> One-click idle filters surface every disengaged youth and automatically display TVET, artisan, and bridging options eligible for their exact grade.
                  </p>
                </div>

                <div className="bg-white p-5 sm:p-6 space-y-3">
                  <p className="font-mono text-xs text-teal-700">03. Mentorship Continuity</p>
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    From One-Off Advice to Documented Plans
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    <span className="font-semibold text-slate-700">Before:</span> When a mentor rotated or changed roles, guidance history vanished and students repeated intake interviews from scratch.
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed pt-2 border-t border-slate-100">
                    <span className="font-semibold text-teal-800">With Kakuma Bridge:</span> Every 1-on-1 check-in, workshop attendance, and next action step stays attached to the student&apos;s longitudinal pathway plan.
                  </p>
                </div>
              </div>
            </section>

            {/* 4 Field Principles */}
            <section className="space-y-4">
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                Core Field Commitments
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
                  <h3 className="font-display text-base font-semibold text-slate-900 mb-2">
                    01. Sixty-Day Idle Prevention Window
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Research with local youth groups shows disengagement spikes within the first two months after Form Four finishes. Coordinators mark incoming leavers as &ldquo;Idle / Seeking Pathway&rdquo; immediately and track time-to-first-mentorship-session until placed.
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
                  <h3 className="font-display text-base font-semibold text-slate-900 mb-2">
                    02. Camp &amp; Host Community Integration
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Graduates from Kakuma Zones 1–4, Kalobeyei Villages 1–3, and Turkana West Host Community schools are tracked side by side, enabling partner NGOs and CBOs to coordinate shared classrooms, transport stipends, and cross-community apprenticeships.
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
                  <h3 className="font-display text-base font-semibold text-slate-900 mb-2">
                    03. Rapid KNEC Results Mobilization
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Instead of waiting for students to walk back into CBO offices weeks after national results drop, the built-in KNEC alert banner highlights every candidate still marked &ldquo;Awaiting&rdquo; so outreach teams verify grades promptly and lock in intake seats.
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
                  <h3 className="font-display text-base font-semibold text-slate-900 mb-2">
                    04. Measurable CBO Accountability
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Coordinators can export filtered CSV cohort reports at any time for donor reviews, partner referrals, or county education meetings—without exposing sensitive personal phone numbers outside authorized teams.
                  </p>
                </div>
              </div>
            </section>

            {/* Next Page CTA */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Next: How grades map to real opportunities
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  Review the four KCSE qualification tiers and our five-stage placement pipeline.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('pathways')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Explore Pathways</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {page === 'pathways' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10 sm:space-y-12">
            {/* Breadcrumb & Title */}
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-teal-800 transition-colors py-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Overview
              </button>

              <div className="max-w-3xl">
                <p className="text-xs font-medium text-teal-700 tracking-wide mb-2">
                  Structured Pathways
                </p>
                <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance leading-[1.15]">
                  Every KCSE result maps to a credible post-secondary track.
                </h1>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed mt-4">
                  When a student&apos;s KCSE grade is entered, Kakuma Bridge automatically classifies their qualification tier and filters eligible scholarships, diplomas, vocational artisan courses, and mentorship cohorts—ensuring non-C+ graduates receive just as many structured referrals as university qualifiers.
                </p>
              </div>
            </div>

            {/* 4 Qualification Tier Tracks */}
            <section className="space-y-4">
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                Qualification Tier Matching Matrix
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <article className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-teal-700">
                      Tier 01 · Mean Grade C+ &amp; Above
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      University &amp; Degree Track
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    Direct University &amp; Full-Ride Scholarships
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Designed for university-eligible leavers navigating competitive national placements and refugee tertiary scholarship cycles.
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-700 pt-2 border-t border-slate-100">
                    <li>• <span className="font-semibold">Programs:</span> DAFI Scholarships, Mastercard Foundation Scholars, Jesuit Worldwide Learning (JWL) BA tracks, KUCCPS degree placement.</li>
                    <li>• <span className="font-semibold">Mentorship Focus:</span> Document verification, essay coaching, deadline alerts, and bridge housing guidance.</li>
                  </ul>
                </article>

                <article className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-teal-700">
                      Tier 02 · Mean Grade C to C-
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      Diploma &amp; Technical Track
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    Middle-Level Diplomas &amp; Professional Certificates
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Bridges capable students just below the C+ university cut-off into accredited health, teaching, and technical diplomas with strong regional employment demand.
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-700 pt-2 border-t border-slate-100">
                    <li>• <span className="font-semibold">Programs:</span> KMTC community health &amp; nursing diplomas, ECDE teacher training, ICT &amp; CISCO networking, Lodwar/Turkana West TTI diplomas.</li>
                    <li>• <span className="font-semibold">Mentorship Focus:</span> Tuition sponsorship matching, KNEC subject cluster checks, and credit-transfer pathways.</li>
                  </ul>
                </article>

                <article className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-amber-800">
                      Tier 03 · Mean Grade D+ to E
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      Vocational &amp; Bridging Track
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    NITA Artisan Trades, Digital Skills &amp; Bridging
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Prevents discouragement and long-term idleness among non-direct-entry graduates by placing them into practical, income-generating trades and foundational bridging cohorts.
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-700 pt-2 border-t border-slate-100">
                    <li>• <span className="font-semibold">Programs:</span> Solar PV installation &amp; maintenance, electrical wiring, plumbing, tailoring &amp; agribusiness, digital literacy, community health aid, secondary bridging.</li>
                    <li>• <span className="font-semibold">Mentorship Focus:</span> Confidence rebuilding, bi-weekly attendance check-ins, startup toolkit grants, and local apprenticeship placement.</li>
                  </ul>
                </article>

                <article className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-teal-700">
                      Tier 04 · Awaiting KNEC Release
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      Pre-Release Readiness
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    KNEC Exam Cohort &amp; Immediate Release Alerts
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Captures fresh Form Four candidates immediately after November/December exams so mentors stay connected before results are announced.
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-700 pt-2 border-t border-slate-100">
                    <li>• <span className="font-semibold">KNEC Workflow:</span> Once KNEC publishes KCSE results on <span className="font-mono">results.knec.ac.ke</span> or SMS <span className="font-mono">20076</span>, coordinators trigger the release banner and update awaiting grades in one click.</li>
                    <li>• <span className="font-semibold">Mentorship Focus:</span> Career exploration, digital literacy prep, and rapid transition into Tier 1–3 intakes.</li>
                  </ul>
                </article>
              </div>
            </section>

            {/* Interactive Verified Student Opportunities Explorer */}
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-teal-700 tracking-wide mb-1">
                    {t('explorer.eyebrow')}
                  </p>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                    {t('explorer.title')}
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">{t('explorer.subtitle')}</p>
                </div>
                <span className="text-xs font-mono text-slate-500 tabular-nums shrink-0">
                  {filteredVerifiedOpps.length} {t('explorer.resultsCount')}
                </span>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4 space-y-3">
                <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
                  <div className="relative flex-1 min-w-0">
                    <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={oppSearch}
                      onChange={(e) => setOppSearch(e.target.value)}
                      placeholder={t('explorer.searchPlaceholder')}
                      className="w-full ps-9 pe-3 py-2.5 sm:py-2 min-h-[44px] sm:min-h-[38px] rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
                    />
                  </div>
                  <select
                    aria-label={t('explorer.allTiers')}
                    value={oppTierFilter}
                    onChange={(e) =>
                      setOppTierFilter(e.target.value as 'All' | QualificationTier)
                    }
                    className="w-full lg:w-auto px-3 py-2.5 sm:py-2 min-h-[44px] sm:min-h-[38px] rounded-lg border border-slate-200 text-xs font-medium bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-700"
                  >
                    <option value="All">{t('explorer.allTiers')}</option>
                    {QUALIFICATION_TIERS.map((tierOpt) => (
                      <option key={tierOpt} value={tierOpt}>
                        {tierOpt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto no-scrollbar">
                  {(['All', ...OPPORTUNITY_CATEGORIES] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setOppCategoryFilter(cat)}
                      className={`px-3 py-2 sm:py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        oppCategoryFilter === cat
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {cat === 'All' ? t('explorer.allCategories') : cat}
                    </button>
                  ))}
                </div>
              </div>

              {filteredVerifiedOpps.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
                  {t('explorer.noResults')}
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {filteredVerifiedOpps.map((opp) => (
                    <article
                      key={opp.id}
                      className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                          <span className="font-semibold text-teal-700">
                            {opp.category} · {opp.deliveryMode}
                          </span>
                          <span className="font-mono text-slate-500 shrink-0">{opp.duration}</span>
                        </div>
                        <h3 className="font-display text-base font-semibold text-slate-900">
                          {opp.title}
                        </h3>
                        <p className="text-xs text-slate-600 mt-0.5">{opp.providerOrg}</p>
                        <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                          {opp.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <span className="text-xs text-slate-500">
                          <span className="font-medium text-slate-700">Entry:</span>{' '}
                          {opp.minGradeLabel}
                        </span>
                        <a
                          href={opp.applicationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-1.5 min-h-[44px] sm:min-h-0 rounded-lg bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 transition-colors whitespace-nowrap"
                        >
                          <span>{t('explorer.visitOfficial')}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* 5-Stage Pipeline */}
            <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 sm:px-6 py-4 border-b border-slate-200">
                <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900">
                  Five-Stage Placement Pipeline Inside the Tracker
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-px bg-slate-200">
                {[
                  {
                    step: '01. Recommended',
                    detail: 'Matched automatically from the student’s KCSE tier and career interests.',
                  },
                  {
                    step: '02. Applied',
                    detail: 'Mentor confirms forms, transcripts, or CBO nomination letters are submitted.',
                  },
                  {
                    step: '03. Shortlisted',
                    detail: 'Graduate invited for interview, entrance assessment, or cohort orientation.',
                  },
                  {
                    step: '04. Enrolled',
                    detail: 'Status shifts out of idleness into active course, scholarship, or apprenticeship.',
                  },
                  {
                    step: '05. Completed',
                    detail: 'Program finished; graduate transitions into employment or self-reliance.',
                  },
                ].map((stage) => (
                  <div key={stage.step} className="bg-white p-4 sm:p-5 space-y-1.5">
                    <p className="font-mono text-xs font-semibold text-teal-700">{stage.step}</p>
                    <p className="text-xs text-slate-600 leading-relaxed">{stage.detail}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Next Page CTA */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Next: Explore BPO internships &amp; CBO employer partnerships
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  See how local CBOs partner with impact BPO employers seeking Form Four graduates.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('bpo-partners')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t('nav.bpoPartners')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {page === 'bpo-partners' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10 sm:space-y-12">
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-teal-800 transition-colors py-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {t('nav.backOverview')}
              </button>

              <div className="max-w-3xl">
                <p className="text-xs font-medium text-teal-700 tracking-wide mb-2">
                  {t('bpoPublic.eyebrow')}
                </p>
                <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance leading-[1.15]">
                  {t('bpoPublic.title')}
                </h1>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed mt-4">
                  {t('bpoPublic.subtitle')}
                </p>
              </div>
            </div>

            {/* 3-Step CBO-BPO Partnership Model */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-px bg-slate-200 border border-slate-200 rounded-xl overflow-hidden">
              <div className="bg-white p-5 sm:p-6 space-y-2">
                <p className="font-mono text-xs text-teal-700">{t('bpoPublic.step1Title')}</p>
                <p className="text-sm text-slate-600 leading-relaxed">{t('bpoPublic.step1Body')}</p>
              </div>
              <div className="bg-white p-5 sm:p-6 space-y-2">
                <p className="font-mono text-xs text-teal-700">{t('bpoPublic.step2Title')}</p>
                <p className="text-sm text-slate-600 leading-relaxed">{t('bpoPublic.step2Body')}</p>
              </div>
              <div className="bg-white p-5 sm:p-6 space-y-2">
                <p className="font-mono text-xs text-teal-700">{t('bpoPublic.step3Title')}</p>
                <p className="text-sm text-slate-600 leading-relaxed">{t('bpoPublic.step3Body')}</p>
              </div>
            </section>

            {/* Verified CBO-BPO Tracks */}
            <section className="space-y-4">
              <div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                  {t('bpoPublic.directoryTitle')}
                </h2>
                <p className="text-sm text-slate-600 mt-1">{t('bpoPublic.directorySubtitle')}</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {VERIFIED_BPO_PARTNERSHIPS.map((bpo) => (
                  <article
                    key={bpo.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                        <span className="font-semibold text-teal-700">
                          {bpo.opportunityType} · {bpo.workMode}
                        </span>
                        <span className="font-medium text-emerald-700">
                          {bpo.partnershipStatus}
                        </span>
                      </div>
                      <h3 className="font-display text-base font-semibold text-slate-900">
                        {bpo.roleTitle}
                      </h3>
                      <p className="text-xs text-slate-700 mt-1 flex flex-wrap items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-semibold">{bpo.bpoName}</span>
                        <span className="text-slate-400">×</span>
                        <span>{bpo.partnerCbo}</span>
                      </p>
                      <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                        {bpo.requirements}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <span className="text-slate-600">
                        {bpo.stipendOrPay} ·{' '}
                        <span className="font-mono tabular-nums">{bpo.slotsAvailable} slots</span>
                      </span>
                      <a
                        href={bpo.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:p-0 min-h-[44px] sm:min-h-0 rounded-lg sm:rounded-none border border-teal-200 bg-teal-50 sm:border-0 sm:bg-transparent font-medium text-teal-800 sm:text-teal-700 hover:text-teal-900 sm:hover:underline"
                      >
                        <span>{t('explorer.visitOfficial')}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Partner Hub CTA */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Briefcase className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    {t('bpoPublic.ctaTitle')}
                  </h2>
                  <p className="text-sm text-slate-600 mt-0.5">{t('bpoPublic.ctaBody')}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t('bpoPublic.ctaButton')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {page === 'cbo-access' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10 sm:space-y-12">
            {/* Breadcrumb & Title */}
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-teal-800 transition-colors py-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Overview
              </button>

              <div className="max-w-3xl">
                <p className="text-xs font-medium text-teal-700 tracking-wide mb-2">
                  CBO Access &amp; Security Governance
                </p>
                <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance leading-[1.15]">
                  Role-gated profiles built to protect youth privacy across partner organizations.
                </h1>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed mt-4">
                  Because Kakuma Bridge stores student phone numbers, guardian block contacts, and official KCSE examination grades, no unverified visitor can view graduate records. Every coordinator signs in with Google and is verified by a Lead Super Admin before accessing the registry.
                </p>
              </div>
            </div>

            {/* 3 Role Tiers */}
            <section className="space-y-4">
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                Administrator Roles &amp; Permissions
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                <div className="bg-white p-5 sm:p-6 space-y-2.5">
                  <p className="font-mono text-xs text-teal-700">Role 01 · CBO Administrator</p>
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Field &amp; School Coordinators
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Register Form Four leavers, update KCSE results once KNEC releases grades, refer graduates to scholarships or TVET courses, and export filtered CSV lists for partner intake.
                  </p>
                </div>

                <div className="bg-white p-5 sm:p-6 space-y-2.5">
                  <p className="font-mono text-xs text-teal-700">Role 02 · Mentor Coordinator</p>
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Guidance &amp; Follow-Up Mentors
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Log dated 1-on-1 check-ins, workshop attendance, and next action steps inside each graduate&apos;s pathway plan while updating stage progress from Recommended to Enrolled.
                  </p>
                </div>

                <div className="bg-white p-5 sm:p-6 space-y-2.5">
                  <p className="font-mono text-xs text-teal-700">Role 03 · Lead Super Admin</p>
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Network Secretariat Governance
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Verify incoming coordinator requests from partner organizations, assign zone responsibilities, suspend departed staff accounts, and oversee completed pathway records.
                  </p>
                </div>
              </div>
            </section>

            {/* 3-Step Onboarding */}
            <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-8 space-y-6">
              <div className="flex items-start gap-3">
                <Lock className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    How Partner Organizations Onboard in Three Steps
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Each step is enforced automatically by database security rules—no manual password sharing or insecure spreadsheet links.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2 border-t border-slate-200">
                <div className="space-y-1.5">
                  <p className="font-mono text-xs font-semibold text-teal-700">Step 01</p>
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    Sign In with Your Google Account
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Click &ldquo;Sign in with Google&rdquo; below to create your secure coordinator session without managing separate credentials.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className="font-mono text-xs font-semibold text-teal-700">Step 02</p>
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    Submit Your CBO &amp; Zone Profile
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Enter your organization name, coordination phone, and coverage area (Kakuma 1–4, Kalobeyei, or Host Community) while awaiting approval.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className="font-mono text-xs font-semibold text-teal-700">Step 03</p>
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    Activation &amp; Immediate Workspace Access
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Once the Lead Super Admin activates your profile, you immediately unlock the searchable cohort dashboard, KNEC alert monitor, and referral directory.
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" />
                  <span>Protected by server-enforced Firestore role verification</span>
                </div>

                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Sign in with Google</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {authError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800"
                >
                  {authError}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      <AppFooter onNavigate={navigateTo} activePage={page} />
    </div>
  );
}
