# PivotIQ (Educate AI Agent Platform) — Complete Platform Functional Specification Document (FSD)

**Document Version:** 2.0 (Platform-Wide)  
**Scope:** Student Hub • Teacher's Desktop • Admin Command Hub • Cross-Portal Sync & Safety  
**Supported Boards:** 11 National, International & State Boards | **Supported Languages:** 10 Languages  

---

## 1. Purpose & Platform Overview

This Functional Specification Document (FSD) defines the end-to-end functional behavior, user roles, modules, business rules, safety policies, and cross-portal real-time synchronization workflows of the **PivotIQ (Educate AI Agent Platform)**.

PivotIQ operates as a **unified tri-portal EdTech ecosystem**:
1. **Student Hub (`StudentView`):** Personalized learning workspace featuring an Agile Study Roadmap, Pomodoro Focus Timer, STEM Formulas & Interactive Periodic Table, Skills Passport, Continuous Evaluation & Grades, Practice Quizzes, 24/7 Socratic AI Tutor, Community Q&A Forum, Digital Certificates, Offline Study Packs, Parent Weekly Digest, and Subscription Checkout.
2. **Teacher's Desktop (`TeacherView`):** Educator studio featuring dynamic board/subject context switching, AI Lesson Plan Studio, AI Quiz Generator, Class Performance Analytics, Live Student Roster with proctoring status, Real-Time Quiz Broadcasts, Targeted Live Google Meet Session Dispatch, and Community Q&A Verification.
3. **Admin Command Hub (`AdminView`):** Institutional governance portal featuring a 6-Feed Live Proctoring Grid & Anomaly Audit, User & Role Management, Relational Board-to-Subject Curriculum Manager, Operations Sync Console (Grading, Custom Milestones, Doubt Assignment, Access Locks), Subscription Plans & Active Subscribers CRM, Digital Certificate Studio, and Fair-Use Plan Oversight.

---

## 2. User Roles & Permissions Matrix

| Role | Primary Workspace | Core Functional Capabilities |
| :--- | :--- | :--- |
| **Student** (`student`) | Student Hub | Manage daily Agile study tasks, study with Pomodoro & Formulas/Atomic labs, take practice/broadcast quizzes, ask Socratic & Homework doubts, join live Google Meet sessions, post/answer in Community Q&A, download Offline Packs & Parent Digests, view/verify certificates, manage subscription plans. |
| **Teacher** (`teacher`) | Teacher's Desktop | Switch active grade/subject context synced to Admin curriculum, generate/inspect lesson plans & quizzes, broadcast timed assessments (with optional proctoring), dispatch live Google Meet invites (`Individual` / `Cohort` / `All`), verify & accept Community Q&A solutions, monitor student mastery & proctoring alerts. |
| **Administrator** (`admin`) | Admin Command Hub | Provision/suspend/flag users and reset credentials, configure governing boards & relational subjects/topics, grade deliverables & approve custom student milestones, assign/resolve escalated doubts, monitor 6-feed proctoring & calibrate CV thresholds, manage subscription plans & active subscribers, approve/revoke certificates, and oversee guardian safety alerts. |
| **Guardian** *(External Recipient)* | Email / WhatsApp / Digest | Receives automated Weekly Parent Progress Digests and immediate Safety Escalation alerts (conduct/wellness incidents) dispatched by the platform. |

---

## 3. Authentication, Onboarding & Global Profile Sync

### 3.1 Unified Login & Registration (`UnifiedLogin.tsx`)
* **Login Modes:** Email & Password validation, Social SSO shortcuts (Google, Outlook, Apple), and role-specific Quick Demo logins. Suspended accounts (`status === 'Suspended'`) are blocked from signing in.
* **Student Onboarding Form:** Collects Name, Email, Mobile Number, Password, Grade (`6`–`12`), Stream, Governing Board (`11` options), Preferred Language Medium (`10` options), Guardian Contact (`Name`, `Phone`, `Email`), and Institutional School.
* **Institutional School Picker (`SchoolAutocomplete` + `SchoolLocationMap`):**
  - Searches verified schools via Google Maps Places Autocomplete and previews campus coordinates on an interactive map.
  - Registers new schools automatically via `POST /api/schools`; if map API quota is exceeded, displays a non-blocking banner and falls back seamlessly to cached institutional records (`GET /api/schools`).
* **Trial Activation:** Newly registered students automatically receive a **7-Day Free Trial** (`subscriptionState`) tracked live in the Student Hub sidebar and Settings view.

### 3.2 User Profile & Top-Nav Language Switcher
* **Profile Management (`UserProfileModal.tsx`):** Users can edit Name, Phone, Grade, Stream, Board, Preferred Language, School, Guardian details, and choose from **26 preset avatars**, custom seed avatars, or uploaded images.
* **Global Top-Right Language Switcher (`LanguageSwitcher.tsx`):**
  - Displays all **10 languages** in native script alongside English names (`English`, `हिन्दी (Hindi)`, `ਪੰਜਾਬੀ (Punjabi)`, `मराठी (Marathi)`, `বাংলা (Bengali)`, `தமிழ் (Tamil)`, `తెలుగు (Telugu)`, `ગુજરાતી (Gujarati)`, `ಕನ್ನಡ (Kannada)`, `മലയാളം (Malayalam)`).
  - Switching languages updates the entire UI **instantly with zero reload**, persists via browser cookie (`pivot_iq_locale`), `localStorage`, and backend profile preferences (`PUT /api/users/:id/preferences`), and stays bidirectionally synced with the user's **Preferred Medium of Instruction** and AI Tutor response language.

---

## 4. Student Portal Functional Specification (`StudentView`)

### 4.1 Dashboard (`dashboard`)
* **Course Progress Tracker (`CourseProgressTracker.tsx`):** Switches between an interactive bar chart and course cards; shows 4 KPIs (Overall Completion %, Agile Tasks Done/Planned, >90% Mastery Milestones, Active Courses) and drills into individual courses with a **`Practice AI Drill`** shortcut.
* **Agile Study Roadmap (`AgileStudyRoadmap.tsx`):**
  - **3 Views:** Month Calendar, 7-Day Week Strip, and 5-Column Sprint Kanban (`To Do`, `In Progress`, `On Hold`, `Revision`, `Completed`).
  - **Interactions:** Drag-and-drop date/column rescheduling, inline quick transitions (`Done`, `In Prog`, `Revise`), Sprint Story Points XP meter, **`Recalculate AI Sprints`** optimizer, CSV spreadsheet export, and task edit/create modals with direct **`Ask AI Tutor`** handoff.
* **Academic Context & Momentum Rail:** Grade preview filter (`6`–`12`), Board switcher, Language selector, **`View Syllabus`** modal launcher, inline Quick Doubts submission card, and Study Streak/Hours momentum tracker.

### 4.2 Pomodoro Focus Timer (`pomodoro`)
* **Modes:** Focus (`25m`), Short Break (`5m`), Long Break (`15m`), with subject tagging, session cycle tracking, and Web Audio API completion chimes.

### 4.3 Formulas, Graphs & Interactive Chemistry (`formulas-graphs`)
* **Master Formula & Diagram Library (`FormulasAndGraphsTab.tsx`):** Filterable across Mathematics, Physics, Chemistry, History & Civics, and Biology (`All` | `Formulas` | `Diagrams`), featuring **16 curriculum formulas** with SI units, worked examples, 1-click copy, and **5 interactive SVG diagrams** with fullscreen inspection.
* **Interactive Periodic Table & Bohr Orbit Simulator (`ChemistryAtomicChart.tsx`):** Covers elements `$Z=1$` through `$Z=82$` across 8 chemical families, rendering live concentric electron shells (`p+` / `n0` counts, core vs. valence electrons), Pauling electronegativity, oxidation states, and periodic trend cards.

### 4.4 Skills Passport (`my-courses`) & Grades (`grades`)
* **Skills Passport:** Lists grade- & board-filtered subjects/topics synced from Admin Curriculum; students can mark units complete (`+30 XP`), launch matching Practice Quizzes, or trigger targeted AI drills.
* **Grades & Mastery:** Displays cumulative GPA, Board Compliance, subject mastery breakdown, a **Continuous Evaluation Ledger**, **`Request Faculty Review`** notification dispatch, and an **AI Targeted Remedial Opportunity** prompt for the lowest-scoring subject.

### 4.5 Practice Quizzes (`practice`) & Digital Certificates (`certificates`)
* **Interactive Quiz Runner:** Supports seeded assessments and live Teacher-broadcast quizzes, showing question-by-question progress, instant grading, explanations, and GPA/mastery updates.
* **Automated Certification Rule:** Scoring **`>= 80%`** automatically generates a verified `DigitalCertificate` (`EDU-AI-{YEAR}-{NNNNN}`) with a 40-character verification hash, downloadable HTML/PDF-ready credential, and shareable `/verify/:certNumber?hash=...` link.

### 4.6 Socratic 24/7 AI Tutor (`ai-tutor`) & Floating Quick Doubts Widget
* **Capabilities:** Step-by-step Socratic guidance aligned to active Grade, Board, and Language; **`Summary`** quick recap; **Homework Photo Upload** (image vision analysis); **Voice-to-Text** input via Web Speech API; and a persistent bottom-right **Quick Doubts** drawer across all tabs.

### 4.7 Community Q&A Forum (`community`)
* **Collaborative Learning:** Students browse, filter, upvote, post questions, and submit answers; Teacher-accepted answers display a **Verified Solution** highlight. Protected by automated pre-submission profanity/conduct moderation.

### 4.8 Engagement, Offline Equity & Subscription Checkout
* **Gamification Hub (`StudentGamificationHub.tsx`):** 7-day streak tracker, Streak Freeze safeguard, Daily `+25 XP` claim, Daily Quests, and achievement badges.
* **Offline Study Pack (`OfflineStudyPackModal.tsx`):** Toggles **2G Low-Bandwidth Data Saver Mode** and exports a self-contained offline `.html` bundle containing up to 15 Agile tasks, STEM summaries, and an exam checklist.
* **Parent Weekly Digest (`ParentWeeklyDigestModal.tsx`):** Generates a 1-page printable progress summary and supports configurable weekly Sunday 7:00 PM IST dispatch or immediate test digest delivery.
* **Subscription & Payment Page (`SubscriptionPaymentPage.tsx`):** Browse Monthly/Quarterly/Annual plans, view itemized **18% GST** calculation, pay via transient-only Card/UPI/PayPal/Net Banking fields (**zero card/credential persistence**), and download/print invoices.

---

## 5. Teacher Portal Functional Specification (`TeacherView`)

### 5.1 Educator Desktop & Dynamic Curriculum Context
* **Context Selector:** Syncs in real time with Admin's `boardsConfig`, `subjectsDB`, and `boardSubjectMappings`—filtering active subjects (including mapped regional languages) for the active Governing Board. Selecting a subject automatically updates topic and quiz prompt defaults.

### 5.2 AI Lesson Plan Studio & AI Quiz Generator
* **AI Lesson Plan Generator (`lesson-plans`):** Accepts Subject, Grade, Topic, and Learning Objectives to generate structured lesson plans (objectives, hook, guided instruction, classroom activity, formative assessment) viewable in full-detail modal (`activePlanModal`).
* **AI Quiz Creator (`quizzes`):** Accepts natural-language prompt and difficulty/question count to produce ready-to-broadcast MCQ quizzes with explanations and answer keys.

### 5.3 Live Quiz Broadcast & Targeted Google Meet Dispatch
* **Broadcast Live Quiz Modal (`isBroadcastModalOpen`):**
  - Target Cohort selector (`Class 7B - Science`, `Class 8A - Physics`, `Class 8C - Adv Biology`, or `All Enrolled Classes`).
  - Assessment picker, Duration selector (`10`–`30 Minutes` or `Unlimited`), and **AI Proctoring On/Off** toggle.
  - Dispatches an instant alert banner to Student Hub (`activeBroadcastQuiz`) allowing students to click **`Start Assessment`** immediately.
* **Live Google Meet Class Dispatch (`POST /api/meetings/create`):**
  - Generates a unique Google Meet session URL (`meet.google.com/xxx-yyyy-zzz`), sets agenda/duration, and targets `INDIVIDUAL` student(s), `COHORT`, or `ALL` learners.
  - Broadcasts `NEW_MEETING_INVITE` over WebSocket so students immediately receive a dismissible **`LIVE SESSION — Join Meeting`** banner.

### 5.4 Class Analytics, Live Student Roster & Community Verification
* **Classes & Analytics (`classes`):** Visualizes cohort mastery trends, attendance health, and AI remedial suggestions (with one-click resolution).
* **Live Student Roster (`roster`):** Displays enrolled students, attendance %, subject progress bar, real-time **Proctor State** (`Clear`, `Head Rotation`, `Multiple Faces`), and direct **`Send Practice Quiz`** action.
* **Community Moderation (`community`):** Educators answer peer doubts, mark replies as **Accepted/Verified Solution**, and flag policy violations.

---

## 6. Admin Command Hub Functional Specification (`AdminView`)

### 6.1 Proctoring & System Overview (`dashboard`)
* **6-Feed Live Monitoring Grid:** Displays 6 active camera feeds (`FPS: 30`, `720p`) with live local webcam toggle (`getUserMedia` on Feed 1) and real-time classification badges (`Clear`, `Head Rotation`, `Multiple Faces Detected`).
* **Anomaly Simulation & Incident Audit Log:** Allows admins to inspect feeds, review timestamps/snapshots, and resolve flagged exam integrity anomalies.
* **System Configuration (`config`):** Interactive sliders to calibrate **Gaze Tracking Tolerance (`40–95%`)** and **Head Rotation Angle Tolerance (`15°–60°`)**.

### 6.2 User & Role Management (`users`, `students`, `teachers`)
* **Directory & Filtering:** Filter by Role (`All`, `Student`, `Teacher`, `Admin`), Status (`Active`, `Inactive`), and live search.
* **Lifecycle Controls:** Create, edit, activate/deactivate, delete accounts, trigger credential reset notifications, **Flag User Account** with audit reason, and inspect complete **Profile Audit Logs**.

### 6.3 Relational Curriculum & Regional Language Manager (`curriculum`)
* **Dynamic Board-to-Subject Mapping (`CurriculumTopicManager.tsx`):**
  - Uses relational `board_id → subject_id` mappings (`CORE` | `REGIONAL_LANGUAGE` | `ELECTIVE`) across all 11+ boards—zero hardcoded UI rules.
  - Selecting a state board (e.g., Punjab Board → Punjabi, Maharashtra → Marathi, Karnataka → Kannada, Tamil Nadu → Tamil, West Bengal → Bengali) dynamically resolves and badges corresponding regional languages alongside national core subjects.
  - **Board-Change Safety Reset:** Switching boards automatically prunes incompatible regional/exclusive subjects from active selection and surfaces a clear reset notice.
  - **Real-Time Propagation:** Creating, editing, toggling (`ACTIVE`/`INACTIVE`), or deleting subjects and topics persists via REST APIs and broadcasts `CURRICULUM_UPDATED` via WebSocket to Teacher and Student portals immediately.

### 6.4 Operations Sync Console (`tasks-sync`, `interactions`, `billing`)
* **Tasks & Submissions (`tasks-sync`):**
  - Track overdue tasks, pending reviews, and graded deliverables.
  - **Grade Deliverables:** Assign score, max score, evaluation status (`Graded` | `Revision Required` | `Under Review`), and written faculty feedback.
  - **Custom Milestone Approvals:** Approve, modify (topic, XP points, note), or reject student-proposed custom study tasks.
* **Real-Time Doubts & Assessments (`interactions`):** View live student doubts, assign doubts to named faculty mentors, post resolution feedback, close resolved tickets, and review live quiz attempt logs.
* **Billing & Access Provisioning (`billing`):** Inspect student subscription state & ledger, manually toggle module access locks/unlocks, and test payment-lapse lock enforcement.

### 6.5 Subscription Plans & Active Subscribers CRM (`subscription-plans`)
* **Plan Catalog (`Plans` Tab):** Create, edit, discontinue, and reactivate subscription tiers across Monthly, Quarterly, and Annual cadences in `INR`/`USD`, with Card/Table view toggles, status filters, and an immutable Plan Audit Log.
* **Active Subscribers Workspace (`Active Subscribers` Tab):**
  - Full subscriber directory with multi-dimensional filtering: **Search**, **Date Range (From – To)**, **State**, **City**, **Subscription Plan**, **Year**, and **Status** (`Active`, `Trial`, `Expired`, `Cancelled`, `Suspended`).
  - **Add / Edit Subscriber Drawer:** Provision or edit subscriber records (contact, grade, board, state, city, plan, billing dates, payment method, auto-renew toggle, amount, notes) and export CSV reports.
* **Plan Fair-Use Oversight (`ai-cost-monitor`):** View active student fair-use quotas, adjust monthly limits, or grant goodwill bonus credits when students run low ahead of exams.

### 6.6 Credential Vault & Certificate Studio (`certificates`) & Analytics (`analytics`)
* **Certificate Studio:** Configure auto-issuance threshold rules (e.g., `score >= 80%`), manually issue custom milestone certificates, **Approve** pending credentials, **Revoke** invalid credentials, copy public verification links, and track student download telemetry.

---

## 7. Cross-Portal Safety, Moderation & Real-Time Rules

1. **Zero-Tolerance Conduct & Profanity Guardrail (`safetyGuard.ts`):**
   - Evaluates prompts and community posts client-side and server-side against English and Hinglish/regional slurs including character-obfuscation normalization (`@→a`, `$→s`, `!→i`, `0→o`, `1→i`, `3→e`).
   - Blocks offensive submissions before AI/DB write, logs a security incident with evidentiary screenshot URL (`/api/safety/incidents/:id/screenshot.png`), suspends repeat offenders, and triggers Guardian notifications (`POST /api/safety/report-guardian` via WhatsApp/Email webhooks or deep links).
2. **Youth Wellness & Medical Deflection Guardrail:**
   - Intercepts stress, anxiety, mental-health, or medical-dosage queries—while whitelisting physics/engineering terms (e.g., *shear stress*, *Young's modulus*)—and returns a supportive directive advising the student to consult their **parent/guardian or a qualified medical practitioner**.
3. **WebSocket Real-Time Event Bus (`ws`):**
   - Broadcasts `CURRICULUM_STATE_INIT`, `CURRICULUM_UPDATED`, and `NEW_MEETING_INVITE` across all open portals alongside `/api/events` operational logging.
4. **Zero Financial Credential Storage:**
   - Payment inputs exist strictly in transient session memory, purge immediately upon checkout completion, calculate compliant **18% GST** totals, and store only invoice metadata.
