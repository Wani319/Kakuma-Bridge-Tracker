import { useState } from 'react';
import { ArrowRight, BookOpen, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function LandingPortal() {
  const { signInWithGoogle, authError } = useAuth();
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="w-full bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Kakuma Bridge
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#mission"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Mission
            </a>
            <a
              href="#pathways"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Pathways
            </a>
            <a
              href="#governance"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              CBO Access
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="px-4 py-2 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 transition-colors whitespace-nowrap shrink-0"
            >
              Sign in
            </button>
          </div>
        </div>
      </header>

      {/* Main Editorial Hero */}
      <main id="top" className="flex-1">
        <section
          id="mission"
          className="max-w-7xl mx-auto px-6 pt-12 pb-14 lg:pt-16 lg:pb-16"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-teal-700 tracking-wide mb-3">
                Kakuma &amp; Kalobeyei Community Organizations
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-slate-900 leading-[1.15] text-balance mb-5">
                Track every Form Four graduate beyond the exam cut-off.
              </h1>
              <p className="text-base text-slate-600 leading-relaxed max-w-xl mb-8">
                Kakuma Bridge equips local CBOs, educators, and mentors to follow Form Four secondary school leavers across all KCSE grades—connecting both university-eligible youth and non-direct-entry graduates to personalized mentorship, vocational courses, bridging programs, and scholarships.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="inline-flex items-center gap-2.5 px-5 py-3 rounded-lg bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Sign in with Google</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <span className="text-xs text-slate-500">
                  Verified administrator access required for student records
                </span>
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
              <div className="h-full min-h-[300px] lg:min-h-[380px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                {!imgFailed ? (
                  <img
                    src="/src/assets/images/kakuma_community_learning_1795804514026.jpg"
                    alt="Community mentor guiding Form Four secondary school graduates over notebooks and a laptop in a Kakuma learning center"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-100 to-teal-50">
                    <BookOpen className="w-10 h-10 text-teal-700 mb-3" />
                    <p className="font-display text-base font-semibold text-slate-900">
                      Kakuma Bridge Learning Network
                    </p>
                    <p className="text-sm text-slate-600 mt-1 max-w-xs">
                      Coordinating Form Four pathways across Kakuma 1–4, Kalobeyei, and the host community.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 4-Column Pathway Strip */}
        <section
          id="pathways"
          className="border-t border-slate-200 bg-white"
        >
          <div className="max-w-7xl mx-auto px-6 py-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
              <div className="py-4 sm:py-0 sm:pr-6">
                <p className="font-mono text-xs text-teal-700 mb-2">01. Inclusive Cohort</p>
                <h2 className="font-display text-base font-semibold text-slate-900 mb-2">
                  All KCSE Qualification Tiers
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Track C+ university candidates alongside C, C-, D+, and D graduates so no young person is left idle.
                </p>
              </div>

              <div className="py-4 sm:py-0 sm:px-6">
                <p className="font-mono text-xs text-teal-700 mb-2">02. Active Mentorship</p>
                <h2 className="font-display text-base font-semibold text-slate-900 mb-2">
                  Structured Check-In Logs
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Assign community mentors, log 1-on-1 guidance sessions, and track follow-up steps across camp zones.
                </p>
              </div>

              <div className="py-4 sm:py-0 sm:px-6">
                <p className="font-mono text-xs text-teal-700 mb-2">03. Matched Pathways</p>
                <h2 className="font-display text-base font-semibold text-slate-900 mb-2">
                  Scholarships &amp; TVET Courses
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Surface bridging diplomas, solar and health artisan certificates, and scholarships matched to each student&apos;s grade.
                </p>
              </div>

              <div id="governance" className="py-4 sm:py-0 sm:pl-6">
                <p className="font-mono text-xs text-teal-700 mb-2">04. Role Governance</p>
                <h2 className="font-display text-base font-semibold text-slate-900 mb-2">
                  Secure Admin Profiles
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Verified Google Sign-In, isolated administrator profiles, and CBO coordinator approval controls protect student privacy.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0" />
            <span>Kakuma Bridge · Post-Secondary Pathway Coordination</span>
          </div>
          <span>Kakuma 1–4 · Kalobeyei Settlement · Turkana West Host Community</span>
        </div>
      </footer>
    </div>
  );
}
