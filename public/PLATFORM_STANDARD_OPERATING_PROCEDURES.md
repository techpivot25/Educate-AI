# PivotIQ (Educate AI Agent Platform) — Standard Operating Procedures (SOP) Manual

**Document Version:** 2.0  
**Audience:** Platform Administrators • Educators / Teachers • Academic Support & Mentors • Safety & Proctoring Operators  
**Purpose:** Standardized, repeatable operational workflows for running daily academics, live assessments, safety compliance, curriculum governance, and subscriber lifecycle operations across PivotIQ.

---

## Quick Reference Index

| SOP ID | Operational Process | Primary Owner | Cadence / Trigger |
| :--- | :--- | :--- | :--- |
| **SOP-01** | User Onboarding, School Verification & Role Provisioning | Platform Admin | On signup / bulk school onboarding |
| **SOP-02** | Governing Board, Subject & Regional Language Mapping | Curriculum Admin | New board/term setup or syllabus change |
| **SOP-03** | Teacher Lesson Authoring, Live Quiz Broadcast & Meet Dispatch | Teacher / Educator | Daily / per scheduled class |
| **SOP-04** | Student Task Grading, Custom Milestone Review & Doubt Triage | Admin / Faculty Mentor | Continuous / daily SLA |
| **SOP-05** | Exam Proctoring Monitoring, Anomaly Resolution & Calibration | Proctor Operator / Admin | During live proctored assessments |
| **SOP-06** | Child Safety Incident Triage & Guardian Alert Escalation | Safety Officer / Admin | Immediate (real-time alert) |
| **SOP-07** | Community Q&A Moderation & Faculty Solution Verification | Teacher / Moderator | Daily / on flagged post |
| **SOP-08** | Subscription Plans, Active Subscribers CRM & Access Control | Billing / Operations Admin | On plan update, signup, or payment lapse |
| **SOP-09** | Digital Certificate Issuance, Approval & Revocation | Admin / Teacher | Post-quiz (`>=80%`) or manual milestone |
| **SOP-10** | Multilingual Medium Sync, Offline Packs & Parent Weekly Digest | Student / Support Ops | Onboarding & weekly Sunday digest |

---

## SOP-01: User Onboarding, School Verification & Role Provisioning

* **Owner:** Platform Administrator (`Admin Command Hub > Users & Roles`)
* **Trigger:** New student registration, teacher faculty onboarding, or institutional account audit.
* **Preconditions:** Valid institutional email, assigned role (`student` | `teacher` | `admin`), and academic context (grade, board, school).

### Procedure
1. **Self-Service Student Signup Verification:**
   - Students register via `UnifiedLogin` providing personal identity, Grade (`6`–`12`), Stream, Governing Board, Language Medium, Guardian contact details (`Name`, `Phone`, `Email`), and School selection (`SchoolAutocomplete`).
   - Verify the student's school record resolves cleanly in `GET /api/schools` (or registers automatically via `POST /api/schools`).
   - Confirm the automated **7-Day Free Trial** activates upon account creation.
2. **Admin-Assisted Account Provisioning:**
   - Navigate to **Admin Hub > User Management (`users`)** and click **`Add User`**.
   - Select the target role (`Student`, `Teacher`, or `Admin`) and populate role-specific metadata (e.g., Grade & Enrolled Courses for students; Department, Assigned Subjects & Cohorts for teachers; Permission Tier for admins).
   - Confirm account status is set to **`Active`**.
3. **Account Maintenance & Security Actions:**
   - To reset a locked/forgotten credential, click **`Reset Credentials`** on the user row to log an audit entry and trigger a reset notice.
   - If identity discrepancy or policy concern arises, click **`Flag Account`**, enter a clear reason, and review history in **Profile Audit Logs**.
   - To suspend access immediately, toggle status to **`Inactive`** / **`Suspended`**.

* **Verification:** Confirm the user appears in the filtered role directory and can sign in (or is blocked if `Inactive`/`Suspended`).

---

## SOP-02: Governing Board, Subject & Regional Language Curriculum Governance

* **Owner:** Curriculum Administrator (`Admin Command Hub > Curriculum`)
* **Trigger:** Onboarding a new state/national education board, adding regional language subjects, or updating Grade 6–12 syllabus topics.
* **Preconditions:** Board configuration exists in `boardsConfig`; subject catalog is loaded.

### Procedure
1. **Select Governing Board Context:**
   - Open **Admin Hub > Curriculum (`curriculum`)** and select the target **Governing Board** dropdown (e.g., `CBSE`, `ICSE`, `Punjab Board / PSEB`, `Maharashtra State Board / MSBSHSE`, `Karnataka / KSEEB`, `Tamil Nadu State Board`, `West Bengal / WBBSE`).
   - Verify the subject list dynamically displays mapped `CORE`, `ELECTIVE`, and `REGIONAL_LANGUAGE` subjects for that board.
   - *Board-Switch Guardrail:* When switching boards after selecting subjects, confirm any incompatible regional selections are cleared and review the reset notice before saving.
2. **Create or Update a Subject:**
   - Click **`+ Add Subject`**, enter Subject Name, Subject Code, Grade Level (`6`–`12`), Governing Board mapping, Subject Type (`CORE` | `REGIONAL_LANGUAGE` | `ELECTIVE`), Category (`STEM` | `Language Arts` | `Humanities` | `Arts & Electives`), and Description.
   - Submit to persist via `POST /api/curriculum/subjects` and map via `POST /api/curriculum/mappings`.
3. **Manage Syllabus Topics:**
   - Select any subject in the left pane to view its unit/topic hierarchy.
   - Add, edit, toggle (`ACTIVE` / `INACTIVE`), or remove topics (`POST`/`PUT`/`DELETE /api/curriculum/topics`).
4. **Verify Cross-Portal Propagation:**
   - Confirm WebSocket event `CURRICULUM_UPDATED` pushes immediately to connected **Teacher's Desktop** context selectors and **Student Hub** Skills Passport / Syllabus Explorer without requiring page reloads.

* **Verification:** Open Teacher's Desktop and Student Skills Passport under the updated board/grade and confirm the new subject/topic appears immediately.

---

## SOP-03: Teacher Lesson Authoring, Live Quiz Broadcast & Google Meet Dispatch

* **Owner:** Educator / Teacher (`Teacher's Desktop`)
* **Trigger:** Class preparation, formative knowledge check, or live interactive intervention session.
* **Preconditions:** Teacher has selected the active Board/Grade/Subject context synced from Admin Curriculum.

### Procedure
1. **Set Teaching Context:**
   - On **Teacher's Desktop > Workspace**, choose the target Grade & Subject from the context dropdown (synced to the active Governing Board).
2. **Draft Structured Lesson Plan:**
   - Navigate to **AI Lesson Studio**, verify Subject, Grade, Topic, and Learning Objectives, and submit to generate a structured plan (`POST /api/lesson-plan/generate`).
   - Open the generated plan modal to review hook, guided instruction, classroom activity, and assessment alignment before class.
3. **Create & Broadcast Live Quiz:**
   - Open **AI Quiz Creator**, enter topic prompt and difficulty, and generate MCQ questions (`POST /api/quiz/generate`).
   - Click **`Broadcast Live Quiz`** in the top bar, choose Target Cohort (e.g., `Class 8A - Physics` or `All Enrolled Classes`), select the Quiz, set Duration (`10–30 Mins` or `Unlimited`), toggle **AI Proctoring On/Off**, and click **`Broadcast Now`**.
4. **Dispatch Live Google Meet Session:**
   - Initiate a live session specifying Session Title, Target Scope (`INDIVIDUAL` student, `COHORT`, or `ALL`), Duration, and Agenda (`POST /api/meetings/create`).
   - Confirm WebSocket `NEW_MEETING_INVITE` pushes the **`LIVE SESSION — Join Meeting`** alert banner to targeted Student Hubs.
   - Once the session concludes, update meeting status via `PUT /api/meetings/:id/status`.

* **Verification:** Student Hub displays the active Quiz Broadcast banner or Live Meeting banner with working **`Start Assessment`** / **`Join Meeting`** actions.

---

## SOP-04: Student Task Grading, Custom Milestone Review & Doubt Triage

* **Owner:** Operations Admin / Assigned Faculty Mentor (`Admin Hub > Tasks & Sync` and `Doubts & Interactions`)
* **Trigger:** Student submits a study deliverable, proposes a custom study milestone, or logs a high-priority academic doubt.

### Procedure
1. **Review & Grade Submitted Deliverables (`tasks-sync`):**
   - Filter tasks by Submission Status (`Submitted` / `Under Review`).
   - Click **`Grade Deliverable`**, enter numeric Score & Max Score, select Status (`Graded`, `Revision Required`, or `Under Review`), add constructive written feedback, and save.
2. **Approve or Modify Custom Student Milestones (`tasks-sync`):**
   - Review pending items under **Custom Track Approvals**.
   - Either **`Approve`** directly, **`Modify`** (adjust topic name, XP points `5–100`, and mentor note), or **`Reject`** with explanation.
3. **Triage & Resolve Student Doubts (`interactions`):**
   - Filter **Real-Time Doubts** by `Open` or `Assigned`.
   - Assign unassigned doubts to the appropriate subject mentor (`Dr. David Vance`, `Ms. Elena Rostova`, `Dr. Priya Nair`, `Prof. Marcus Sterling`).
   - Once answered, enter resolution feedback and mark status **`Resolved`** or **`Closed`**.

* **Verification:** Student's Agile Study Roadmap and Quick Doubts card immediately reflect updated grades, XP points, and mentor feedback.

---

## SOP-05: Exam Proctoring Monitoring, Anomaly Resolution & Calibration

* **Owner:** Proctor Manager / Platform Admin (`Admin Hub > Proctoring Overview` & `System Config`)
* **Trigger:** Live proctored quiz/exam window or automated anomaly flag (`Head Rotation`, `Multiple Faces Detected`).

### Procedure
1. **Monitor Live Feeds (`dashboard`):**
   - Observe the 6-feed live monitoring grid (`30 FPS / 720p`) and verify feed statuses (`Clear`, `Head Rotation`, `Multiple Faces Detected`).
   - For local/operator verification on Feed 1, toggle local camera stream (`getUserMedia`) if conducting live operator checks.
2. **Triage & Resolve Anomalies:**
   - Open flagged incidents in the **Anomaly Audit Log**.
   - Inspect feed snapshot/review modal (`selectedFeedForReview`), confirm whether the alert is benign (lighting/posture shift) or an academic integrity breach, and click **`Resolve`** with operational notes.
   - For confirmed repeated violations during an exam, flag the student account in **User Management** and notify faculty.
3. **Calibrate Vision Thresholds (`config`):**
   - Navigate to **System Configuration (`config`)** and tune **Gaze Tracking Tolerance (`40%–95%`)** and **Head Rotation Angle Tolerance (`15°–60°`)** based on cohort false-positive rate before major board mock exams.

* **Verification:** All active anomalies are triaged before exam window closure; Teacher Roster reflects up-to-date `activeProctorStatus`.

---

## SOP-06: Child Safety Incident Triage & Guardian Alert Escalation

* **Owner:** Child Safety Officer / Platform Admin
* **Trigger:** Automatic interception of profanity/obfuscated abuse OR student mental-health/medical distress query in AI Tutor or Community Q&A.
* **SLA:** Immediate review (< 15 minutes for wellness/distress alerts).

### Procedure
1. **Automated Pre-LLM Interception:**
   - Verify `safetyGuard` blocked the submission before reaching the AI model or publishing to Community Q&A.
   - For **wellness/stress/medical queries**, confirm the system displayed the supportive parent/doctor deflection message (and did not misclassify legitimate physics terms such as *shear stress*).
2. **Inspect Incident Evidence:**
   - Retrieve incident screenshot/capture via `/api/safety/incidents/:id/screenshot.png` and review student context (Grade, Board, Timestamp, Trigger Type).
3. **Dispatch Guardian Safety Notification:**
   - Trigger or confirm dispatch via `POST /api/safety/report-guardian` using the student's registered `guardian_phone` (WhatsApp alert/link) and `guardian_email`.
4. **Follow-Up & Account Action:**
   - For severe or repeated conduct violations, keep the student account `Suspended` until guardian acknowledgment is logged.
   - For wellness alerts, coordinate with school counselor/guardian while keeping the student's workspace supportive and non-punitive.

* **Verification:** Guardian alert delivery status (`Sent` / `Confirmed`) is recorded in the incident audit trail.

---

## SOP-07: Community Q&A Moderation & Faculty Solution Verification

* **Owner:** Teacher / Community Moderator
* **Trigger:** New student question or peer reply posted in `Community Q&A`.

### Procedure
1. **Verify Academic Quality (`TeacherView > Community Q&A`):**
   - Review open peer questions lacking an accepted answer (`openCount` badge in sidebar).
   - Post an authoritative explanation or review existing student answers.
   - Click **`Mark Accepted / Verify Solution`** (`POST /api/community/posts/:id/verify` / `.../accept`) so future learners see the highlighted **Teacher-Verified Solution**.
2. **Handle Policy Violations or Off-Topic Content:**
   - Automated moderation (`TOXIC_PATTERNS`) blocks overt profanity with HTTP `403` and triggers immediate suspension + Admin security alert.
   - For subtle spam, bullying, or off-topic posts bypassing regex, click **`Flag Post`** (`POST /api/community/posts/:id/flag`) to escalate to Admin review.

* **Verification:** Verified solutions surface prominently in Student Community Q&A; flagged/abusive content is removed from public feeds.

---

## SOP-08: Subscription Plans, Active Subscribers CRM & Access Control

* **Owner:** Billing & Operations Admin (`Admin Hub > Subscription Plans` & `Billing Sync`)
* **Trigger:** Launching/retiring pricing tiers, onboarding paid subscribers, filtering regional cohorts, or resolving payment lapses.

### Procedure
1. **Manage Subscription Plans (`subscription-plans > Plans`):**
   - Click **`Create Plan`** or **`Edit`** on an existing plan; configure Plan Name, Cadence (`Monthly`, `Quarterly`, `Annually`), Currency (`INR`/`USD`), Base Price, Fair-Use Tier, and included features.
   - Use **`Discontinue`** or **`Reactivate`** to control catalog availability; review all changes in the **Plan Audit Log**.
2. **Operate the Active Subscribers CRM (`subscription-plans > Active Subscribers`):**
   - Filter subscribers using **Date Range (From–To)**, **State**, **City**, **Subscription Plan**, **Year**, **Status** (`Active`, `Trial`, `Expired`, `Cancelled`, `Suspended`), and keyword search.
   - Click **`+ Add Subscriber`** (or **`Edit`** on a row) to manually provision or update a subscriber's contact info, Grade, Board, State/City, Plan, Start/Expiry Dates, Payment Method (`UPI`/`Card`/`NetBanking`/`PayPal`), Auto-Renew status, and Billing Amount.
   - Export filtered views to CSV for finance reconciliation.
3. **Enforce Module Access & Fair-Use Overrides (`billing` & `ai-cost-monitor`):**
   - In **Billing Sync**, verify 18% GST ledger records and toggle module access locks if a subscription lapses (`simulatePaymentLapse` / `toggleStudentModuleAccess`).
   - Confirm checkout flows never store raw card/UPI credentials post-transaction.

* **Verification:** Student Hub immediately reflects unlocked/locked module access and updated plan/invoice status.

---

## SOP-09: Digital Certificate Issuance, Approval & Revocation

* **Owner:** Admin / Credential Studio Operator (`Admin Hub > Certificates`)
* **Trigger:** Student scores `>= 80%` on a Practice/Broadcast Quiz OR completes a manual faculty-approved milestone.

### Procedure
1. **Configure Automated Issuance Threshold:**
   - In **Credential Vault & Certificate Studio**, verify `certAutoTriggerConfig` matches institutional policy (default: `>= 80%` assessment score).
2. **Manual Certificate Issuance:**
   - Select the Student, enter Course/Milestone Title and Score Achieved (`0–100`), and click **`Issue Certificate`**.
3. **Approve or Revoke Credentials:**
   - Review pending credentials and click **`Approve`** to mark status **`Verified`** and enable student download.
   - If issued in error or invalidated by a proctoring investigation, click **`Revoke`** immediately.
4. **Public Verification Audit:**
   - Use **`Copy Verification Link`** (`/verify/{certificateNumber}?hash={verificationHash}`) when employers, schools, or parents request authenticity confirmation; monitor `downloadCount` telemetry.

* **Verification:** Student Hub **`Certificates`** tab shows `Verified` status, valid 40-character hash, and active download button (or `Revoked` lockout).

---

## SOP-10: Multilingual Medium Sync, Offline Packs & Weekly Parent Digest Operations

* **Owner:** Student / Academic Support Team
* **Trigger:** Student onboarding, language-medium switch, low-connectivity exam prep, or weekly Sunday parent reporting cycle.

### Procedure
1. **Language Medium Synchronization:**
   - Students or Teachers select any of the **10 supported languages** from the top-right **Language Switcher** or inside **User Profile (`Preferred Medium of Instruction`)**.
   - Verify the UI translates immediately without page reload and updates both browser persistence (`pivot_iq_locale`) and backend profile (`PUT /api/users/:id/preferences`) so AI Tutor responses match the chosen medium.
2. **Low-Bandwidth & Offline Study Pack Distribution:**
   - For learners in low-connectivity zones, instruct them to open **Offline Study Pack** in the Student Hub header, enable **2G Low-Bandwidth Data Saver Mode**, and click **`Download Offline Study Pack`** to save the self-contained `.html` revision bundle (tasks + STEM formulas + checklist).
3. **Parent Weekly Digest Dispatch:**
   - Verify guardian email/name in **Parent Weekly Digest > Settings**, ensure **Automated Sunday 7:00 PM IST Dispatch** is enabled, and use **`Send Test Digest Now`** or **`Print / Save 1-Page PDF`** during parent-teacher check-ins.

* **Verification:** Confirm `document.documentElement.lang` matches the active ISO code, downloaded offline HTML opens cleanly without network access, and Parent Digest displays accurate sprint hours and subject mastery.
