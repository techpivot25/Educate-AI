import fs from 'fs';
import path from 'path';
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeadingLevel,
  Packer,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';

const NAVY = '0B1E38';
const TEAL = '00A896';
const SLATE_TEXT = '1E293B';
const MUTED_TEXT = '475569';
const LIGHT_BG = 'F4F7FB';
const BORDER_COLOR = 'CBD5E1';
const CODE_BG = '0F172A';
const CODE_TEXT = 'E2E8F0';

function sectionHeading(num: string, title: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 320, after: 140 },
    border: {
      bottom: { color: TEAL, space: 6, style: BorderStyle.SINGLE, size: 12 },
    },
    children: [
      new TextRun({
        text: `${num}. `,
        bold: true,
        color: TEAL,
        size: 28,
        font: 'Calibri',
      }),
      new TextRun({
        text: title,
        bold: true,
        color: NAVY,
        size: 28,
        font: 'Calibri',
      }),
    ],
  });
}

function subHeading(title: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 220, after: 100 },
    children: [
      new TextRun({
        text: title,
        bold: true,
        color: NAVY,
        size: 24,
        font: 'Calibri',
      }),
    ],
  });
}

function bodyPara(parts: Array<string | { text: string; bold?: boolean; italic?: boolean; code?: boolean; color?: string }>, spacingAfter = 120): Paragraph {
  return new Paragraph({
    spacing: { after: spacingAfter, line: 276 },
    children: parts.map((p) => {
      if (typeof p === 'string') {
        return new TextRun({ text: p, color: SLATE_TEXT, size: 21, font: 'Calibri' });
      }
      return new TextRun({
        text: p.text,
        bold: p.bold,
        italics: p.italic,
        color: p.color || SLATE_TEXT,
        size: p.code ? 19 : 21,
        font: p.code ? 'Consolas' : 'Calibri',
      });
    }),
  });
}

function bulletItem(
  lead: string,
  parts: Array<string | { text: string; bold?: boolean; italic?: boolean; code?: boolean }>,
  numberedPrefix?: string
): Paragraph {
  const runs: TextRun[] = [];
  if (numberedPrefix) {
    runs.push(
      new TextRun({
        text: `${numberedPrefix} `,
        bold: true,
        color: TEAL,
        size: 21,
        font: 'Calibri',
      })
    );
  }
  if (lead) {
    runs.push(
      new TextRun({
        text: lead,
        bold: true,
        color: NAVY,
        size: 21,
        font: 'Calibri',
      })
    );
  }
  for (const p of parts) {
    if (typeof p === 'string') {
      runs.push(new TextRun({ text: p, color: SLATE_TEXT, size: 21, font: 'Calibri' }));
    } else {
      runs.push(
        new TextRun({
          text: p.text,
          bold: p.bold,
          italics: p.italic,
          color: SLATE_TEXT,
          size: p.code ? 19 : 21,
          font: p.code ? 'Consolas' : 'Calibri',
        })
      );
    }
  }

  return new Paragraph({
    bullet: numberedPrefix ? undefined : { level: 0 },
    indent: numberedPrefix ? { left: 360, hanging: 240 } : undefined,
    spacing: { after: 90, line: 264 },
    children: runs,
  });
}

function subBulletItem(lead: string, text: string): Paragraph {
  return new Paragraph({
    indent: { left: 720, hanging: 240 },
    spacing: { after: 70, line: 256 },
    children: [
      new TextRun({ text: '•  ', bold: true, color: TEAL, size: 20, font: 'Calibri' }),
      new TextRun({ text: lead, bold: true, color: NAVY, size: 20, font: 'Calibri' }),
      new TextRun({ text: text, color: SLATE_TEXT, size: 20, font: 'Calibri' }),
    ],
  });
}

function buildStyledTable(
  headers: string[],
  rows: string[][],
  colWidthsPct: number[]
): Table {
  const tableBorders = {
    top: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
    bottom: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
    left: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
    right: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
    insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
    insideVertical: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
  };

  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map(
      (h, idx) =>
        new TableCell({
          width: { size: colWidthsPct[idx], type: WidthType.PERCENTAGE },
          shading: { type: ShadingType.CLEAR, color: 'auto', fill: NAVY },
          margins: { top: 110, bottom: 110, left: 130, right: 130 },
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: h,
                  bold: true,
                  color: 'FFFFFF',
                  size: 19,
                  font: 'Calibri',
                }),
              ],
            }),
          ],
        })
    ),
  });

  const dataRows = rows.map(
    (r, rIdx) =>
      new TableRow({
        children: r.map(
          (cellText, cIdx) =>
            new TableCell({
              width: { size: colWidthsPct[cIdx], type: WidthType.PERCENTAGE },
              shading:
                rIdx % 2 === 1
                  ? { type: ShadingType.CLEAR, color: 'auto', fill: LIGHT_BG }
                  : undefined,
              margins: { top: 95, bottom: 95, left: 130, right: 130 },
              children: [
                new Paragraph({
                  spacing: { line: 240 },
                  children: [
                    new TextRun({
                      text: cellText,
                      bold: cIdx === 0,
                      color: cIdx === 0 ? NAVY : SLATE_TEXT,
                      size: 19,
                      font: 'Calibri',
                    }),
                  ],
                }),
              ],
            })
        ),
      })
  );

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: tableBorders,
    rows: [headerRow, ...dataRows],
  });
}

function buildArchitectureBox(): Table {
  const lines = [
    '+-----------------------------------------------------------------------------------+',
    '|                        CLIENT LAYER (React 19 + TypeScript + Vite)                |',
    '|                                                                                   |',
    '|  +----------------------+   +----------------------+   +-----------------------+  |',
    '|  |   STUDENT PORTAL     |   |   TEACHER PORTAL     |   |     ADMIN PORTAL      |  |',
    '|  | - Multimodal AI Tutor|   | - AI Lesson Studio   |   | - AI FinOps & COGS    |  |',
    '|  | - Pomodoro & Planner |   | - AI Quiz Generator  |   | - Subscription/GST    |  |',
    '|  | - Formulas & Atomic  |   | - Cohort & Live Meet |   | - Relational Boards   |  |',
    '|  | - Offline Study Pack |   | - Community Q&A Mod  |   | - Safety/Proctoring   |  |',
    '|  | - Verifiable Certs   |   | - Gradebook & Sync   |   | - Ops Sync & Audit    |  |',
    '|  +----------+-----------+   +----------+-----------+   +-----------+-----------+  |',
    '|             |                          |                           |              |',
    '|             +--------------------------+---------------------------+              |',
    '|                                        |                                          |',
    '|   Shared Client Infrastructure:                                                   |',
    '|   * 10-Language i18next Engine (Cookie + LocalStorage + Backend Profile Sync)     |',
    '|   * Google Maps Platform (@vis.gl/react-google-maps + Places Autocomplete)        |',
    '|   * Recharts Telemetry * Motion/Lottie * Web Speech / MediaDevices / AudioContext |',
    '+----------------------------------------+------------------------------------------+',
    '                                         |  HTTPS REST + SSE Streams + WebSocket (ws)',
    '+----------------------------------------v------------------------------------------+',
    '|               UNIFIED APPLICATION SERVER (Node.js + Express + Port 3000)          |',
    '|                                                                                   |',
    '|  +-------------------------------+   +-----------------------------------------+  |',
    '|  | Real-Time Sync & Event Bus    |   | Safety & Compliance Middleware          |  |',
    '|  | - WebSocket Server (ws)       |   | - Pre-LLM Conduct & Obfuscation Filter  |  |',
    '|  | - /api/curriculum/* (Boards)  |   | - Wellness/Medical Deflection Guardrail |  |',
    '|  | - /api/meetings/* (Meet Sync) |   | - Screenshot Evidence & Guardian Alert  |  |',
    '|  | - /api/community/* & /events  |   | - Zero Financial Credential Storage     |  |',
    '|  +-------------------------------+   +-----------------------------------------+  |',
    '|                                                                                   |',
    '|  +-----------------------------------------------------------------------------+  |',
    '|  | Server-Side AI Proxy & Metering Layer (@google/genai SDK + undici 120s)     |  |',
    '|  | - gemini-4-hydrogen (ThinkingLevel.LOW)                                     |  |',
    '|  | - SSE Multimodal Doubt Streaming (/api/tutor/doubt-solve/stream)            |  |',
    '|  | - Structured JSON Pedagogical Authoring (/api/lesson-plan, /api/quiz)       |  |',
    '|  | - Deterministic Curriculum Fallback Engine (Zero-Downtime Resilience)       |  |',
    '|  +-----------------------------------------------------------------------------+  |',
    '+----------------------------------------+------------------------------------------+',
    '                                         |',
    '         +-------------------------------+-------------------------------+',
    '         v                                                               v',
    '+--------------------------+                               +--------------------------+',
    '| Google Gemini API        |                               | Google Maps Platform     |',
    '| (Server-Side API Key)    |                               | (Places New & Campus Map)|',
    '+--------------------------+                               +--------------------------+',
  ];

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 6, color: TEAL },
      bottom: { style: BorderStyle.SINGLE, size: 6, color: TEAL },
      left: { style: BorderStyle.SINGLE, size: 6, color: TEAL },
      right: { style: BorderStyle.SINGLE, size: 6, color: TEAL },
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: { type: ShadingType.CLEAR, color: 'auto', fill: CODE_BG },
            margins: { top: 140, bottom: 140, left: 140, right: 140 },
            children: lines.map(
              (line) =>
                new Paragraph({
                  spacing: { before: 0, after: 20, line: 200 },
                  children: [
                    new TextRun({
                      text: line,
                      color: CODE_TEXT,
                      size: 14,
                      font: 'Consolas',
                    }),
                  ],
                })
            ),
          }),
        ],
      }),
    ],
  });
}

async function generate() {
  const doc = new Document({
    creator: 'PivotIQ Engineering',
    title: 'PivotIQ — Technology Stack, Architecture & Investor Technical Brief',
    description: 'High-level technology stack, system architecture, AI unit economics, and roadmap for fundraising.',
    sections: [
      {
        properties: {
          page: {
            margin: { top: 900, bottom: 900, left: 900, right: 900 },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: 'PivotIQ (Educate AI Agent Platform)  |  Investor Technology & Architecture Brief',
                    color: MUTED_TEXT,
                    size: 17,
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: 'Confidential — Fundraising & Technical Due Diligence   |   Page ',
                    color: MUTED_TEXT,
                    size: 17,
                    font: 'Calibri',
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    color: NAVY,
                    bold: true,
                    size: 17,
                    font: 'Calibri',
                  }),
                  new TextRun({
                    text: ' of ',
                    color: MUTED_TEXT,
                    size: 17,
                    font: 'Calibri',
                  }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    color: NAVY,
                    bold: true,
                    size: 17,
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          // Title Banner Table
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: {
              top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
              bottom: { style: BorderStyle.SINGLE, size: 18, color: TEAL },
              left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
              right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
            },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    shading: { type: ShadingType.CLEAR, color: 'auto', fill: NAVY },
                    margins: { top: 240, bottom: 240, left: 260, right: 260 },
                    children: [
                      new Paragraph({
                        spacing: { after: 80 },
                        children: [
                          new TextRun({
                            text: 'PIVOTIQ  •  EDUCATE AI AGENT PLATFORM',
                            bold: true,
                            color: TEAL,
                            size: 20,
                            font: 'Calibri',
                          }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { after: 100 },
                        children: [
                          new TextRun({
                            text: 'Technology Stack, System Architecture & Investor Technical Brief',
                            bold: true,
                            color: 'FFFFFF',
                            size: 34,
                            font: 'Calibri',
                          }),
                        ],
                      }),
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: 'Prepared For: Fundraising & Technical Due Diligence   |   Architecture: Unified Tri-Panel AI EdTech OS (Student • Teacher • Admin)',
                            color: 'CBD5E1',
                            size: 19,
                            font: 'Calibri',
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),

          new Paragraph({ spacing: { after: 120 } }),

          // Section 1
          sectionHeading('1', 'Executive Technical Thesis'),
          bodyPara([
            'PivotIQ is engineered as a ',
            { text: 'single-codebase, real-time, tri-portal EdTech operating system', bold: true },
            ' connecting Students, Teachers, and Institutional/Platform Administrators over a shared low-latency event bus and a centralized server-side Generative AI orchestration layer.',
          ]),
          bodyPara([
            'Rather than bolting an uncalibrated chatbot onto static LMS pages, PivotIQ builds five structural technical moats directly into its application architecture:',
          ]),
          bulletItem(
            'Multi-Tier AI FinOps & Margin Protection Engine: ',
            [
              'Server-proxied Gemini orchestration paired with a 5-tier model routing & token metering system that enforces a ',
              { text: '≥60% gross margin floor', bold: true },
              ', tracks wholesale COGS down to ',
              { text: '₹5.84–₹15.30 / 100K tokens', code: true },
              ', models 90% prompt-caching discounts, and monetizes overages via high-margin rollover credit packs.',
            ],
            '1.'
          ),
          bulletItem(
            'Pre-LLM Child Safety, Conduct & Wellness Guardrail: ',
            [
              'A deterministic server- and client-enforced moderation layer intercepts profanity (including character obfuscation and Hinglish/regional slurs) and student mental-health/medical queries ',
              { text: 'before', italic: true },
              ' LLM invocation—capturing evidence snapshots and dispatching automated Guardian alerts via WhatsApp/Email.',
            ],
            '2.'
          ),
          bulletItem(
            'Real-Time Tri-Panel Synchronization: ',
            [
              'A unified Express + WebSocket (',
              { text: 'ws', code: true },
              ') synchronization plane pushes curriculum mutations, live class broadcasts, Google Meet invites, and proctoring/safety events across Student, Teacher, and Admin portals in real time.',
            ],
            '3.'
          ),
          bulletItem(
            'Relational Multi-Board Curriculum & 10-Language Vernacular Engine: ',
            [
              'Zero-hardcoding ',
              { text: 'board_id -> subject_id', code: true },
              ' schema spanning 11+ national, international, and Indian state boards alongside instant, zero-reload 10-language localization (',
              { text: 'i18next', code: true },
              ') synced to each learner’s AI Tutor medium of instruction.',
            ],
            '4.'
          ),
          bulletItem(
            'Emerging-Market & Low-Bandwidth Readiness: ',
            [
              'One-click self-contained HTML Offline Study Pack exports, voice-enabled Socratic tutoring (Web Speech API), interactive STEM formula/atomic visualizers, and verified institutional onboarding via Google Maps Places API (New).',
            ],
            '5.'
          ),

          // Section 2
          sectionHeading('2', 'High-Level System Architecture'),
          buildArchitectureBox(),
          new Paragraph({ spacing: { after: 120 } }),

          // Section 3
          sectionHeading('3', 'Core Technology Stack Summary'),
          buildStyledTable(
            ['Layer', 'Technologies & Libraries', 'Strategic & Engineering Purpose'],
            [
              [
                'Frontend Core',
                'React 19 (19.0.1), TypeScript (7.0.2), Vite (8.3.0)',
                'Strict type safety, fast modular SPA architecture, and optimized production bundling.',
              ],
              [
                'Design System & UI',
                'Tailwind CSS v4 (@tailwindcss/vite), Lucide React',
                'Dark/Light adaptive tri-portal workspace (#0B1E38 / #00A896 institutional identity) with zero runtime CSS bloat.',
              ],
              [
                'Motion & Interactive STEM',
                'Motion (12.23.24), Lottie Web (5.13.0), Canvas Confetti, Custom Interactive SVG Engines',
                'Hardware-accelerated micro-interactions, gamified mastery milestones, interactive Periodic Table/Atomic orbital charts, and vector STEM diagram models.',
              ],
              [
                'Data Visualization',
                'Recharts (3.10.1)',
                'Live Admin FinOps token-burn bar charts, cohort performance analytics, and grade distribution visuals.',
              ],
              [
                'Backend & Real-Time',
                'Node.js (tsx), Express (4.21.2), ws (8.22.0), undici (8.12.4)',
                'Single-port (3000) unified server hosting APIs, WebSocket state broadcasts, Vite dev middleware / dist static serving, and 120-second resilient HTTP timeouts.',
              ],
              [
                'Generative AI SDK',
                'Google @google/genai (3.2.0)',
                'Server-side AI proxy (gemini-4-hydrogen with ThinkingLevel.LOW), SSE multimodal streaming, and schema-constrained JSON generation.',
              ],
              [
                'Geolocation & Campus Onboarding',
                '@vis.gl/react-google-maps (1.10.1), Places API (New)',
                'Session-tokenized AutocompleteSuggestion school search, interactive campus AdvancedMarker map previews, and quota-exceeded graceful degradation.',
              ],
              [
                'Internationalization (i18n)',
                'i18next (27.1.5), react-i18next (18.0.2)',
                'Instant zero-reload UI switching across 10 languages with cookie, localStorage, and backend user-profile synchronization.',
              ],
              [
                'Browser Web APIs',
                'Web Speech API (SpeechRecognition), MediaDevices (getUserMedia), Web Audio API (AudioContext), SSE / Fetch Streams',
                'Voice-to-text doubt entry, webcam proctoring readiness, Pomodoro focus audio chimes, and token-by-token streaming UX.',
              ],
            ],
            [20, 34, 46]
          ),

          // Section 4
          sectionHeading('4', 'Generative AI Architecture & Pedagogical Engine'),
          bodyPara([
            'All AI traffic is ',
            { text: 'strictly server-proxied', bold: true },
            ' via Express (',
            { text: '/api/*', code: true },
            ') using the official ',
            { text: '@google/genai', code: true },
            ' SDK (',
            { text: 'MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API', code: true },
            '). Browser clients never receive or store model API keys.',
          ]),
          subHeading('Core AI Capabilities Implemented'),
          bulletItem(
            'Multimodal Streaming Doubt Solver (/api/tutor/doubt-solve/stream & /api/tutor/doubt-solve):',
            [],
            '1.'
          ),
          subBulletItem(
            'Real-Time SSE Streaming: ',
            'Streams step-by-step explanations via Server-Sent Events (SSE) using gemini-4-hydrogen with ThinkingLevel.LOW for sub-second perceived latency.'
          ),
          subBulletItem(
            'Multimodal Image Vision: ',
            'Accepts inline base64 images (imageBase64 / imageMimeType) alongside text so students can photograph handwritten homework, geometry figures, or textbook diagrams.'
          ),
          subBulletItem(
            'Pedagogical Calibration: ',
            'Enforces a structured output format (### Resolution + ### Further Learning) calibrated by Student Grade (6–12), Governing Board, and Medium of Instruction.'
          ),
          bulletItem(
            'Board- & Syllabus-Aware Socratic Tutor (/api/tutor/chat): ',
            [
              'Guides learners step-by-step rather than dumping raw answers, preserving academic integrity while adapting vocabulary to the student’s active board and language.',
            ],
            '2.'
          ),
          bulletItem('Teacher AI Authoring Studio (Structured JSON Output):', [], '3.'),
          subBulletItem(
            'AI Lesson Plan Generator (/api/lesson-plan/generate): ',
            'Uses responseMimeType: "application/json" to output structured teaching modules, learning objectives, classroom activities, and board alignments.'
          ),
          subBulletItem(
            'AI Quiz Creator (/api/quiz/generate): ',
            'Generates structured, multi-question assessments with answer keys and difficulty tags ready for immediate cohort deployment.'
          ),
          subBulletItem(
            'AI Study Planner (/api/study-planner/generate): ',
            'Builds personalized agile study roadmaps around exam dates and weak subjects.'
          ),
          bulletItem(
            'Deterministic Resilience Fallback: ',
            [
              'If the upstream AI key is unconfigured or a network timeout occurs (undici 120s headers/body guard), the server degrades gracefully into deterministic board-aligned curriculum scaffolding so classrooms and demos never hard-crash.',
            ],
            '4.'
          ),

          // Section 5
          sectionHeading('5', 'Proprietary AI FinOps & Unit Economics (Gross Margin Defense)'),
          bodyPara([
            'A frequent risk in AI EdTech is runaway token COGS eroding SaaS margins. PivotIQ builds ',
            { text: 'token economics and margin governance directly into the core platform', bold: true },
            ' (',
            { text: 'src/utils/tokenPricing.ts', code: true },
            ' & ',
            { text: 'AiCostMonitorDashboard.tsx', code: true },
            '):',
          ]),
          subHeading('5-Tier Model Routing Matrix (Wholesale Cost Basis @ ₹85/USD)'),
          buildStyledTable(
            ['Routing Tier', 'Workload Profile', 'Wholesale COGS / 100K Tokens', 'Input / Output Rate (per 1M USD)'],
            [
              ['flash-lite', 'High-speed lightweight text explanations', '₹5.84', '$0.25 / $1.50'],
              ['flash-lite-hybrid (Default)', '80% Flash-Lite text + 20% Hydrogen multimodal', '₹7.74', '$0.35 / $1.95'],
              ['hydrogen-standard', 'Balanced Socratic reasoning (ThinkingLevel.LOW)', '₹7.74', '$0.35 / $1.95'],
              ['hydrogen-vision', 'Diagram & homework photo vision priority', '₹7.74', '$0.40 / $2.10'],
              ['pro-reasoning', 'Deep multi-step STEM reasoning & full multimodal', '₹15.30', '$0.75 / $3.75'],
            ],
            [24, 38, 18, 20]
          ),
          subHeading('Built-In Revenue & Margin Controls'),
          bulletItem('Automated Margin Floor Guardrails: ', [
            'Every subscription plan is evaluated in real time against worst-case 100% token exhaustion—flagging any configuration that drops below a ',
            { text: '60% gross margin floor', bold: true },
            ' or ',
            { text: '₹19 / 100K tokens', code: true },
            ' retail floor (including 2% payment gateway fees and ₹10/month platform overhead in net margin math).',
          ]),
          bulletItem('Prompt Caching Optimization: ', [
            'Token cost estimator explicitly models ',
            { text: '~90% discount on cached system/curriculum input tokens', bold: true },
            '.',
          ]),
          bulletItem('Per-Student Quota Metering & Goodwill Overrides: ', [
            'Admins inspect live per-student utilization bars, edit monthly token caps, and issue bonus credit grants from a centralized FinOps dashboard.',
          ]),
          bulletItem('High-Margin Rollover Add-On Monetization: ', [
            'Students who exhaust monthly quotas can purchase instant top-up packs (Quick Booster 100K at ₹49, Exam Sprint 500K at ₹149, Scholar Mega 1.5M at ₹299) that roll over while their subscription stays active—turning heavy AI usage into high-margin expansion revenue.',
          ]),

          // Section 6
          sectionHeading('6', 'Trust, Child Safety & Compliance Moat'),
          bodyPara([
            'Built for K–12 schools and parents, PivotIQ enforces safety and financial hygiene at the architecture layer:',
          ]),
          bulletItem(
            'Zero-Tolerance Conduct & Profanity Guardrail (src/utils/safetyGuard.ts): ',
            [
              'Runs pre-LLM on both client and server across English and Hinglish/regional slurs, using regex + character obfuscation normalization (@->a, $->s, !->i, 0->o, 1->i, 3->e). Automatically blocks inappropriate AI prompts and community posts, logs safety incidents, and suspends repeat offenders.',
            ],
            '1.'
          ),
          bulletItem(
            'Youth Wellness & Medical Deflection Guardrail: ',
            [
              'Detects student distress, mental-health, anxiety, or medical-dosage queries—while cleanly whitelisting physics/mechanics terminology (e.g., shear stress, Young’s modulus, stress-strain curves). Immediately bypasses the LLM and returns a strict, supportive deflection directing the student to speak with their parent/guardian or a qualified medical practitioner.',
            ],
            '2.'
          ),
          bulletItem(
            'Automated Guardian Safety Escalation (/api/safety/report-guardian): ',
            [
              'Captures evidentiary incident snapshots (/api/safety/incidents/:id/screenshot.png) and dispatches guardian alerts via configurable WhatsApp / Email webhooks and deep links.',
            ],
            '3.'
          ),
          bulletItem(
            'Zero Financial Credential Storage: ',
            [
              'Checkout flows (Card, UPI, PayPal, Net Banking) hold payment fields strictly in transient React state, purge credentials immediately after submission, compute compliant 18% GST splits, and persist only non-sensitive billing ledger/invoice records.',
            ],
            '4.'
          ),

          // Section 7
          sectionHeading('7', 'Real-Time Tri-Panel Sync, Curriculum & Credentialing'),
          bulletItem('WebSocket Event Bus (ws): ', [
            'Every connected Student, Teacher, and Admin client maintains a live WebSocket stream receiving instant CURRICULUM_STATE_INIT, CURRICULUM_UPDATED, and NEW_MEETING_INVITE payloads, backed by /api/events operational audit logs.',
          ]),
          bulletItem('Relational Curriculum Mapping (board_id -> subject_id): ', [
            'Supports 11+ boards (CBSE, ICSE, IB, IGCSE, Punjab, Maharashtra, Karnataka, Tamil Nadu, West Bengal, Telangana, Kerala) with typed subject classifications (CORE | REGIONAL_LANGUAGE | ELECTIVE). Adding a new state board or regional language in configuration/DB propagates across Admin, Teacher, and Student views without frontend code changes.',
          ]),
          bulletItem('Live Classrooms & Targeted Google Meet Dispatch (/api/meetings/create): ', [
            'Teachers broadcast or target live Google Meet sessions to INDIVIDUAL learners, COHORT groups, or ALL students—optionally toggling camera proctoring (getUserMedia) and real-time roster notifications.',
          ]),
          bulletItem('Verifiable Digital Certificates: ', [
            'Automated and teacher/admin-approved mastery certificates include unique IDs, cryptographic-style verification hashes, shareable /verify/:certNumber?hash=... links, and downloadable HTML/PDF-ready credential records with download audit counts.',
          ]),

          // Section 8
          sectionHeading('8', 'Vernacular Scale, Institutional Onboarding & Accessibility'),
          bulletItem('10-Language Platform-Wide i18n (src/i18n/index.ts): ', [
            'Instant zero-reload translation across English, Hindi (हिन्दी), Punjabi (ਪੰਜਾਬੀ), Marathi (मराठी), Bengali (বাংলা), Tamil (தமிழ்), Telugu (తెలుగు), Gujarati (ગુજરાતી), Kannada (ಕನ್ನಡ), and Malayalam (മലയാളം). Native-script top-nav switcher syncs localStorage, browser cookie (pivot_iq_locale), backend user preferences (/api/users/:id/preferences), and the AI Tutor’s response language simultaneously.',
          ]),
          bulletItem('Offline & Low-Bandwidth Equity: ', [
            '2G / Low-Bandwidth Data Saver Mode minimizes heavy visual payloads; 1-Click Offline Study Pack Modal compiles personalized formula sheets, topic summaries, and exam checklists into a single self-contained .html bundle readable without internet access; Parent Weekly Digest Export keeps families informed even on shared household devices.',
          ]),
          bulletItem('Google Maps Platform Institutional Onboarding: ', [
            'SchoolAutocomplete uses session-tokenized Places API (New) (AutocompleteSuggestion) to validate and auto-register schools (/api/schools) with coordinates rendered in SchoolLocationMap, protected by a graceful QuotaDefenseBanner fallback.',
          ]),

          // Section 9
          sectionHeading('9', 'Production Readiness & Next-Phase Scale Roadmap'),
          bodyPara([
            'To ensure full transparency during technical due diligence, the codebase cleanly separates ',
            { text: 'capabilities live today', bold: true },
            ' from ',
            { text: 'infrastructure upgrades scoped for multi-region scale', bold: true },
            ':',
          ]),
          buildStyledTable(
            ['Domain', 'Implemented & Verified Today', 'Next-Phase Scale Architecture (Post-Raise)'],
            [
              [
                'Persistence & State',
                'Modular TypeScript repository interfaces in Express + seeded multi-tenant data stores (schoolsDB, subjectsDB, boardSubjectMappingsDB, communityPostsDB, billingLedger, etc.)',
                'Bind repository layer to managed Cloud SQL (PostgreSQL) / Firestore with row-level tenant isolation and encrypted backups.',
              ],
              [
                'Real-Time Transport',
                'Single-node ws WebSocket server + REST /api/events audit log',
                'Horizontal multi-pod scaling via Redis Pub/Sub backplane for cross-instance WebSocket fan-out.',
              ],
              [
                'AI & FinOps',
                'Server-side @google/genai (gemini-4-hydrogen), SSE streaming, 5-tier COGS calculator, quota tracking',
                'Per-tenant rate limiting in Redis, automated Vertex AI/Gemini context caching pipelines, and webhook billing reconciliation (Razorpay/Stripe).',
              ],
              [
                'Live Video & Proctoring',
                'Targeted Google Meet dispatch + browser getUserMedia camera readiness & admin proctoring audit view',
                'Native WebRTC SFU (e.g., LiveKit) + edge-side behavioral telemetry for automated exam integrity scoring.',
              ],
              [
                'Auth & Compliance',
                'Role-based Student/Teacher/Admin portals, safety incident capture, zero-card-storage checkout',
                'Institutional SSO (SAML / OIDC / Google Workspace for Education) & SOC 2 / DPDP Act automated data retention workflows.',
              ],
            ],
            [18, 41, 41]
          ),
        ],
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  const targets = [
    path.resolve('public', 'technology_pitch_overview.docx'),
    path.resolve('docs', 'technology_pitch_overview.docx'),
  ];
  for (const t of targets) {
    fs.mkdirSync(path.dirname(t), { recursive: true });
    fs.writeFileSync(t, buffer);
    console.log('Generated DOCX:', t, `(${buffer.length} bytes)`);
  }
}

generate().catch((err) => {
  console.error('Failed to generate DOCX:', err);
  process.exit(1);
});
