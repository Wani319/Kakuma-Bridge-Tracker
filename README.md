# Kakuma Bridge

**Post-Secondary Transition, Mentorship & Opportunity Tracker for Form Four Graduates in Kakuma and Kalobeyei**

Kakuma Bridge is a full-stack web application built to help Community-Based Organizations (CBOs), NGOs, and educational coordinators track Form Four (KCSE) secondary school graduates—not just top university qualifiers, but across all academic tiers—connecting them with personalized mentorship, verified scholarships, TVET/bridging courses, and entry-level digital work to reduce post-secondary idleness in the community.

---

## Key Features

### 1. Multi-Tier Graduate Pathway Tracking
* **Inclusive Cohort Management:** Tracks graduates across four qualification tracks—University-Eligible, Diploma & Technical (TVET), Artisan & Vocational, and Bridging / Foundation programs.
* **Searchable Coordinator Dashboard:** Filter and search graduates by name, KCSE grade, exam year, camp/settlement zone (Kakuma & Kalobeyei), qualification tier, or placement status.
* **Individual Student Profiles & Mentorship Logs:** Slide-over student drawer for recording mentorship check-ins, assigning tailored pathways, and tracking milestone progress.
* **CSV Reporting:** Export cohort records and placement data for donor reporting and partner coordination.

### 2. KNEC Form Four Results Alert Monitor
* **Cohort Release Tracking:** Monitor KCSE exam years (`Pending Release` vs. `Results Released`) with quick references to the official KNEC portal (`results.knec.ac.ke`) and SMS verification code (`20076`).
* **Automated Dashboard Alerts:** Displays a high-visibility banner across the coordinator workspace whenever KNEC results are marked as released for a cohort with students still listed as *Awaiting Grade*, allowing one-click filtering to update their grades.

### 3. Verified Opportunities Directory
* Curated directory of legitimate scholarships, higher-education access programs, digital skills bootcamps, and foundation courses mapped to different KCSE grade tiers.
* Sync verified catalog items directly into the organization's live Firestore database or add custom local opportunities.

### 4. CBO–BPO Partnership Hub
* Dedicated workspace for CBOs to manage partnerships with Business Process Outsourcing (BPO) providers and digital employers seeking Form Four graduates for internships, data annotation, customer support, and entry-level remote roles.

### 5. Multi-Language Support & Mobile-First Design
* **5 Languages:** Built-in translation dropdown supporting **English**, **Kiswahili**, **Français**, **العربية (Arabic with RTL layout support)**, and **Soomaali**.
* **Smartphone-Ready UI:** Responsive layouts, visible mobile navigation, stacked graduate cards on small viewports, and 44px touch targets designed for low-bandwidth and mobile-first environments.

### 6. Role-Based Administrator Security
* **Google Authentication & Approval Workflow:** New sign-ups enter a pending verification state (`PendingAccessView`) until approved by a lead administrator in the **Admin Profiles** panel.
* **Granular Firestore Security Rules:** Enforces role-based read/write access across `students`, `opportunities`, `bpoPartnerships`, `knecReleases`, and `users` collections.

---

## Tech Stack

* **Frontend:** React, TypeScript, Vite, Tailwind CSS
* **Backend & Database:** Firebase Authentication (Google Sign-In), Cloud Firestore
* **Internationalization:** Custom lightweight context-based i18n provider with RTL support
* **Icons & UI:** Lucide React

---

## Project Structure

```text
├── firestore.rules              # Production Firestore security rules
├── firestore.rules.test.ts      # Security rule unit tests
├── firebase-blueprint.json      # Firestore schema & collection blueprint
├── index.html                   # App entry point & favicon metadata
└── src/
    ├── components/
    │   ├── AdminProfilesView.tsx    # CBO coordinator role & access management
    │   ├── AppFooter.tsx            # Branded responsive footer
    │   ├── BpoPartnershipModal.tsx  # Add/edit BPO employer partnerships
    │   ├── BpoPartnershipsView.tsx  # CBO–BPO internship & work directory
    │   ├── BrandLogo.tsx            # Custom Kakuma Bridge logo component
    │   ├── DashboardWorkspace.tsx   # Main searchable graduate tracker & analytics
    │   ├── ErrorBoundary.tsx        # Graceful UI error handling
    │   ├── KnecMonitorModal.tsx     # KNEC KCSE results alert manager
    │   ├── LandingPortal.tsx        # Public Overview, Mission, Pathways & CBO Access
    │   ├── LanguageSelector.tsx     # Multi-language switcher dropdown
    │   ├── OpportunitiesView.tsx    # Verified scholarships & courses directory
    │   ├── OpportunityModal.tsx     # Create/edit opportunity records
    │   ├── PendingAccessView.tsx    # Unverified coordinator holding screen
    │   ├── StudentDrawer.tsx        # Graduate detail, pathway & mentorship log drawer
    │   └── StudentModal.tsx         # Register/edit Form Four graduate modal
    ├── context/
    │   ├── AuthContext.tsx          # Firebase Auth & admin profile state
    │   └── LanguageContext.tsx      # Active locale & RTL direction state
    ├── lib/
    │   ├── firebase.ts              # Firebase SDK initialization
    │   ├── firestoreService.ts      # CRUD operations & starter cohort seeding
    │   ├── i18n.ts                  # Translations (EN, SW, FR, AR, SO)
    │   ├── validation.ts            # Input validation helpers
    │   └── verifiedCatalog.ts       # Pre-vetted scholarships & BPO partners
    ├── types.ts                     # TypeScript interfaces
    └── App.tsx                      # Root router & view controller
