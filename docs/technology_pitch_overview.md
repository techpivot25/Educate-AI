# PivotIQ (Educate AI Agent Platform) — Technology Stack, Architecture & Investor Technical Brief

**Prepared For:** Fundraising & Technical Due Diligence  
**Platform Identity:** PivotIQ (`Educate AI Agent Platform`)  
**Architecture Type:** Unified Full-Stack Tri-Panel AI EdTech Operating System (Student • Teacher • Admin)

---

## 1. Executive Technical Thesis

PivotIQ is engineered as a **single-codebase, real-time, tri-portal EdTech operating system** connecting Students, Teachers, and Institutional/Platform Administrators over a shared low-latency event bus and a centralized server-side Generative AI orchestration layer.

Rather than bolting an uncalibrated chatbot onto static LMS pages, PivotIQ builds five structural technical moats directly into its application architecture:

1. **Multi-Tier AI FinOps & Margin Protection Engine:** Server-proxied Gemini orchestration paired with a 5-tier model routing & token metering system that enforces a **≥60% gross margin floor**, tracks wholesale COGS down to `₹5.84–₹15.30 / 100K tokens`, models 90% prompt-caching discounts, and monetizes overages via high-margin rollover credit packs.
2. **Pre-LLM Child Safety, Conduct & Wellness Guardrail:** A deterministic server- and client-enforced moderation layer intercepts profanity (including character obfuscation and Hinglish/regional slurs) and student mental-health/medical queries *before* LLM invocation—capturing evidence snapshots and dispatching automated Guardian alerts via WhatsApp/Email.
3. **Real-Time Tri-Panel Synchronization:** A unified Express + WebSocket (`ws`) synchronization plane pushes curriculum mutations, live class broadcasts, Google Meet invites, and proctoring/safety events across Student, Teacher, and Admin portals in real time.
4. **Relational Multi-Board Curriculum & 10-Language Vernacular Engine:** Zero-hardcoding `board_id → subject_id` schema spanning 11+ national, international, and Indian state boards alongside instant, zero-reload 10-language localization (`i18next`) synced to each learner's AI Tutor medium of instruction.
5. **Emerging-Market & Low-Bandwidth Readiness:** One-click self-contained HTML Offline Study Pack exports, voice-enabled Socratic tutoring (Web Speech API), interactive STEM formula/atomic visualizers, and verified institutional onboarding via Google Maps Places API (New).

---

## 2. High-Level System Architecture

```text
+-----------------------------------------------------------------------------------+
|                        CLIENT LAYER (React 19 + TypeScript + Vite)                |
|                                                                                   |
|  +----------------------+   +----------------------+   +-----------------------+  |
|  |   STUDENT PORTAL     |   |   TEACHER PORTAL     |   |     ADMIN PORTAL      |  |
|  | - Multimodal AI Tutor|   | - AI Lesson Studio   |   | - AI FinOps & COGS    |  |
|  | - Pomodoro & Planner |   | - AI Quiz Generator  |   | - Subscription/GST    |  |
|  | - Formulas & Atomic  |   | - Cohort & Live Meet |   | - Relational Boards   |  |
|  | - Offline Study Pack |   | - Community Q&A Mod  |   | - Safety/Proctoring   |  |
|  | - Verifiable Certs   |   | - Gradebook & Sync   |   | - Ops Sync & Audit    |  |
|  +----------+-----------+   +----------+-----------+   +-----------+-----------+  |
|             |                          |                           |              |
|             +--------------------------+---------------------------+              |
|                                        |                                          |
|   Shared Client Infrastructure:                                                   |
|   • 10-Language i18next Engine (Cookie + LocalStorage + Backend Profile Sync)     |
|   • Google Maps Platform (@vis.gl/react-google-maps + Places Autocomplete)        |
|   • Recharts Telemetry • Motion/Lottie • Web Speech / MediaDevices / AudioContext |
+----------------------------------------+------------------------------------------+
                                         |  HTTPS REST + SSE Streams + WebSocket (ws)
+----------------------------------------v------------------------------------------+
|               UNIFIED APPLICATION SERVER (Node.js + Express + Port 3000)          |
|                                                                                   |
|  +-------------------------------+   +-----------------------------------------+  |
|  | Real-Time Sync & Event Bus    |   | Safety & Compliance Middleware          |  |
|  | - WebSocket Server (ws)       |   | - Pre-LLM Conduct & Obfuscation Filter  |  |
|  | - /api/curriculum/* (Boards)  |   | - Wellness/Medical Deflection Guardrail |  |
|  | - /api/meetings/* (Meet Sync) |   | - Screenshot Evidence & Guardian Alert  |  |
|  | - /api/community/* & /events  |   | - Zero Financial Credential Storage     |  |
|  +-------------------------------+   +-----------------------------------------+  |
|                                                                                   |
|  +-----------------------------------------------------------------------------+  |
|  | Server-Side AI Proxy & Metering Layer (@google/genai SDK + undici 120s)     |  |
|  | - gemini-4-hydrogen (ThinkingLevel.LOW)                                     |  |
|  | - SSE Multimodal Doubt Streaming (/api/tutor/doubt-solve/stream)            |  |
|  | - Structured JSON Pedagogical Authoring (/api/lesson-plan, /api/quiz)       |  |
|  | - Deterministic Curriculum Fallback Engine (Zero-Downtime Resilience)       |  |
|  +-----------------------------------------------------------------------------+  |
+----------------------------------------+------------------------------------------+
                                         |
         +-------------------------------+-------------------------------+
         v                                                               v
+--------------------------+                               +--------------------------+
| Google Gemini API        |                               | Google Maps Platform     |
| (Server-Side API Key)    |                               | (Places New & Campus Map)|
+--------------------------+                               +--------------------------+
```

---

## 3. Core Technology Stack Summary

| Layer | Technologies & Libraries | Strategic & Engineering Purpose |
| :--- | :--- | :--- |
| **Frontend Core** | **React 19** (`19.0.1`), **TypeScript** (`7.0.2`), **Vite** (`8.3.0`) | Strict type safety, fast modular SPA architecture, and optimized production bundling. |
| **Design System & UI** | **Tailwind CSS v4** (`@tailwindcss/vite`), **Lucide React** | Dark/Light adaptive tri-portal workspace (`#0B1E38` / `#00A896` institutional identity) with zero runtime CSS bloat. |
| **Motion & Interactive STEM** | **Motion** (`12.23.24`), **Lottie Web** (`5.13.0`), **Canvas Confetti**, Custom Interactive SVG Engines | Hardware-accelerated micro-interactions, gamified mastery milestones, interactive Periodic Table/Atomic orbital charts, and vector STEM diagram models. |
| **Data Visualization** | **Recharts** (`3.10.1`) | Live Admin FinOps token-burn bar charts, cohort performance analytics, and grade distribution visuals. |
| **Backend & Real-Time** | **Node.js (`tsx`)**, **Express** (`4.21.2`), **ws** (`8.22.0`), **undici** (`8.12.4`) | Single-port (`3000`) unified server hosting APIs, WebSocket state broadcasts, Vite dev middleware / `dist` static serving, and 120-second resilient HTTP timeouts. |
| **Generative AI SDK** | **Google `@google/genai`** (`3.2.0`) | Server-side AI proxy (`gemini-4-hydrogen` with `ThinkingLevel.LOW`), SSE multimodal streaming, and schema-constrained JSON generation. |
| **Geolocation & Campus Onboarding** | **`@vis.gl/react-google-maps`** (`1.10.1`), **Places API (New)** | Session-tokenized `AutocompleteSuggestion` school search, interactive campus `AdvancedMarker` map previews, and quota-exceeded graceful degradation. |
| **Internationalization (i18n)** | **`i18next`** (`27.1.5`), **`react-i18next`** (`18.0.2`) | Instant zero-reload UI switching across 10 languages with cookie, `localStorage`, and backend user-profile synchronization. |
| **Browser Web APIs** | **Web Speech API** (`SpeechRecognition`), **MediaDevices** (`getUserMedia`), **Web Audio API** (`AudioContext`), **SSE / Fetch Streams** | Voice-to-text doubt entry, webcam proctoring readiness, Pomodoro focus audio chimes, and token-by-token streaming UX. |

---

## 4. Generative AI Architecture & Pedagogical Engine

All AI traffic is **strictly server-proxied** via Express (`/api/*`) using the official `@google/genai` SDK (`MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API`). Browser clients never receive or store model API keys.

### Core AI Capabilities Implemented
1. **Multimodal Streaming Doubt Solver (`/api/tutor/doubt-solve/stream` & `/api/tutor/doubt-solve`):**
   - Streams step-by-step explanations via **Server-Sent Events (SSE)** using `gemini-4-hydrogen` with `ThinkingLevel.LOW` for sub-second perceived latency.
   - Accepts **inline base64 images** (`imageBase64` / `imageMimeType`) alongside text so students can photograph handwritten homework, geometry figures, or textbook diagrams.
   - Enforces a structured pedagogical output format (`### Resolution` + `### Further Learning`) calibrated by **Student Grade (6–12)**, **Governing Board**, and **Medium of Instruction**.
2. **Board- & Syllabus-Aware Socratic Tutor (`/api/tutor/chat`):**
   - Guides learners step-by-step rather than dumping raw answers, preserving academic integrity while adapting vocabulary to the student's active board and language.
3. **Teacher AI Authoring Studio (Structured JSON Output):**
   - **AI Lesson Plan Generator (`/api/lesson-plan/generate`):** Uses `responseMimeType: 'application/json'` to output structured teaching modules, learning objectives, classroom activities, and board alignments.
   - **AI Quiz Creator (`/api/quiz/generate`):** Generates structured, multi-question assessments with answer keys and difficulty tags ready for immediate cohort deployment.
   - **AI Study Planner (`/api/study-planner/generate`):** Builds personalized agile study roadmaps around exam dates and weak subjects.
4. **Deterministic Resilience Fallback:**
   - If the upstream AI key is unconfigured or a network timeout occurs (`undici` 120s headers/body guard), the server degrades gracefully into deterministic board-aligned curriculum scaffolding so classrooms and demos never hard-crash.

---

## 5. Proprietary AI FinOps & Unit Economics (Gross Margin Defense)

A frequent risk in AI EdTech is runaway token COGS eroding SaaS margins. PivotIQ builds **token economics and margin governance directly into the core platform** (`src/utils/tokenPricing.ts` & `AiCostMonitorDashboard.tsx`):

### 5-Tier Model Routing Matrix (Wholesale Cost Basis @ ₹85/USD)
| Routing Tier | Workload Profile | Wholesale COGS / 100K Tokens | Input / Output Rate (per 1M USD) |
| :--- | :--- | :---: | :---: |
| **`flash-lite`** | High-speed lightweight text explanations | **₹5.84** | $0.25 / $1.50 |
| **`flash-lite-hybrid`** *(Default)* | **80% Flash-Lite text + 20% Hydrogen multimodal** | **₹7.74** | $0.35 / $1.95 |
| **`hydrogen-standard`** | Balanced Socratic reasoning (`ThinkingLevel.LOW`) | **₹7.74** | $0.35 / $1.95 |
| **`hydrogen-vision`** | Diagram & homework photo vision priority | **₹7.74** | $0.40 / $2.10 |
| **`pro-reasoning`** | Deep multi-step STEM reasoning & full multimodal | **₹15.30** | $0.75 / $3.75 |

### Built-In Revenue & Margin Controls
* **Automated Margin Floor Guardrails:** Every subscription plan is evaluated in real time against worst-case 100% token exhaustion—flagging any configuration that drops below a **60% gross margin floor** or **`₹19 / 100K tokens`** retail floor (including 2% payment gateway fees and ₹10/month platform overhead in net margin math).
* **Prompt Caching Optimization:** Token cost estimator explicitly models **~90% discount on cached system/curriculum input tokens**.
* **Per-Student Quota Metering & Goodwill Overrides:** Admins inspect live per-student utilization bars, edit monthly token caps, and issue bonus credit grants from a centralized FinOps dashboard.
* **High-Margin Rollover Add-On Monetization:** Students who exhaust monthly quotas can purchase instant top-up packs (`Quick Booster 100K` at ₹49, `Exam Sprint 500K` at ₹149, `Scholar Mega 1.5M` at ₹299) that roll over while their subscription stays active—turning heavy AI usage into high-margin expansion revenue.

---

## 6. Trust, Child Safety & Compliance Moat

Built for K–12 schools and parents, PivotIQ enforces safety and financial hygiene at the architecture layer:

1. **Zero-Tolerance Conduct & Profanity Guardrail (`src/utils/safetyGuard.ts`):**
   - Runs **pre-LLM** on both client and server across English and Hinglish/regional slurs, using regex + character obfuscation normalization (`@→a`, `$→s`, `!→i`, `0→o`, `1→i`, `3→e`).
   - Automatically blocks inappropriate AI prompts and community posts, logs safety incidents, and suspends repeat offenders.
2. **Youth Wellness & Medical Deflection Guardrail:**
   - Detects student distress, mental-health, anxiety, or medical-dosage queries—while cleanly whitelisting physics/mechanics terminology (e.g., *shear stress*, *Young's modulus*, *stress-strain curves*).
   - Immediately bypasses the LLM and returns a strict, supportive deflection directing the student to speak with their **parent/guardian or a qualified medical practitioner**.
3. **Automated Guardian Safety Escalation (`/api/safety/report-guardian`):**
   - Captures evidentiary incident snapshots (`/api/safety/incidents/:id/screenshot.png`) and dispatches guardian alerts via configurable WhatsApp / Email webhooks and deep links.
4. **Zero Financial Credential Storage:**
   - Checkout flows (Card, UPI, PayPal, Net Banking) hold payment fields strictly in transient React state, purge credentials immediately after submission, compute compliant **18% GST** splits, and persist only non-sensitive billing ledger/invoice records.

---

## 7. Real-Time Tri-Panel Sync, Curriculum & Credentialing

* **WebSocket Event Bus (`ws`):** Every connected Student, Teacher, and Admin client maintains a live WebSocket stream receiving instant `CURRICULUM_STATE_INIT`, `CURRICULUM_UPDATED`, and `NEW_MEETING_INVITE` payloads, backed by `/api/events` operational audit logs.
* **Relational Curriculum Mapping (`board_id → subject_id`):** Supports 11+ boards (CBSE, ICSE, IB, IGCSE, Punjab, Maharashtra, Karnataka, Tamil Nadu, West Bengal, Telangana, Kerala) with typed subject classifications (`CORE` | `REGIONAL_LANGUAGE` | `ELECTIVE`). Adding a new state board or regional language in configuration/DB propagates across Admin, Teacher, and Student views without frontend code changes.
* **Live Classrooms & Targeted Google Meet Dispatch (`/api/meetings/create`):** Teachers broadcast or target live Google Meet sessions to `INDIVIDUAL` learners, `COHORT` groups, or `ALL` students—optionally toggling camera proctoring (`getUserMedia`) and real-time roster notifications.
* **Verifiable Digital Certificates:** Automated and teacher/admin-approved mastery certificates include unique IDs, cryptographic-style verification hashes, shareable `/verify/:certNumber?hash=...` links, and downloadable HTML/PDF-ready credential records with download audit counts.

---

## 8. Vernacular Scale, Institutional Onboarding & Accessibility

* **10-Language Platform-Wide i18n (`src/i18n/index.ts`):** Instant zero-reload translation across **English, Hindi (हिन्दी), Punjabi (ਪੰਜਾਬੀ), Marathi (मराठी), Bengali (বাংলা), Tamil (தமிழ்), Telugu (తెలుగు), Gujarati (ગુજરાતી), Kannada (ಕನ್ನಡ), and Malayalam (മലയാളം)**. Native-script top-nav switcher syncs `localStorage`, browser cookie (`pivot_iq_locale`), backend user preferences (`/api/users/:id/preferences`), and the AI Tutor's response language simultaneously.
* **Offline & Low-Bandwidth Equity:**
  - **2G / Low-Bandwidth Data Saver Mode** minimizes heavy visual payloads.
  - **1-Click Offline Study Pack Modal** compiles personalized formula sheets, topic summaries, and exam checklists into a single self-contained `.html` bundle readable without internet access.
  - **Parent Weekly Digest Export** keeps families informed even on shared household devices.
* **Google Maps Platform Institutional Onboarding:**
  - `SchoolAutocomplete` uses session-tokenized **Places API (New)** (`AutocompleteSuggestion`) to validate and auto-register schools (`/api/schools`) with coordinates rendered in `SchoolLocationMap`, protected by a graceful `QuotaDefenseBanner` fallback.

---

## 9. Production Readiness & Next-Phase Scale Roadmap

To ensure full transparency during technical due diligence, the codebase cleanly separates **capabilities live today** from **infrastructure upgrades scoped for multi-region scale**:

| Domain | Implemented & Verified Today | Next-Phase Scale Architecture (Post-Raise) |
| :--- | :--- | :--- |
| **Persistence & State** | Modular TypeScript repository interfaces in Express + seeded multi-tenant data stores (`schoolsDB`, `subjectsDB`, `boardSubjectMappingsDB`, `communityPostsDB`, `billingLedger`, etc.) | Bind repository layer to managed **Cloud SQL (PostgreSQL) / Firestore** with row-level tenant isolation and encrypted backups. |
| **Real-Time Transport** | Single-node `ws` WebSocket server + REST `/api/events` audit log | Horizontal multi-pod scaling via **Redis Pub/Sub** backplane for cross-instance WebSocket fan-out. |
| **AI & FinOps** | Server-side `@google/genai` (`gemini-4-hydrogen`), SSE streaming, 5-tier COGS calculator, quota tracking | Per-tenant rate limiting in Redis, automated Vertex AI/Gemini context caching pipelines, and webhook billing reconciliation (Razorpay/Stripe). |
| **Live Video & Proctoring** | Targeted Google Meet dispatch + browser `getUserMedia` camera readiness & admin proctoring audit view | Native WebRTC SFU (e.g., LiveKit) + edge-side behavioral telemetry for automated exam integrity scoring. |
| **Auth & Compliance** | Role-based Student/Teacher/Admin portals, safety incident capture, zero-card-storage checkout | Institutional SSO (SAML / OIDC / Google Workspace for Education) & SOC 2 / DPDP Act automated data retention workflows. |
