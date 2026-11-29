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

function parseInlineRuns(text: string, baseSize = 21, baseColor = SLATE_TEXT): TextRun[] {
  const runs: TextRun[] = [];
  // Match **bold**, *italic*, or `code`
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      runs.push(
        new TextRun({
          text: text.slice(lastIdx, match.index),
          color: baseColor,
          size: baseSize,
          font: 'Calibri',
        })
      );
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      runs.push(
        new TextRun({
          text: token.slice(2, -2),
          bold: true,
          color: NAVY,
          size: baseSize,
          font: 'Calibri',
        })
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      runs.push(
        new TextRun({
          text: token.slice(1, -1),
          italics: true,
          color: baseColor,
          size: baseSize,
          font: 'Calibri',
        })
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      runs.push(
        new TextRun({
          text: token.slice(1, -1),
          color: NAVY,
          size: baseSize - 2,
          font: 'Consolas',
        })
      );
    }
    lastIdx = match.index + token.length;
  }

  if (lastIdx < text.length) {
    runs.push(
      new TextRun({
        text: text.slice(lastIdx),
        color: baseColor,
        size: baseSize,
        font: 'Calibri',
      })
    );
  }

  return runs.length > 0
    ? runs
    : [new TextRun({ text, color: baseColor, size: baseSize, font: 'Calibri' })];
}

function buildTable(tableLines: string[]): Table {
  const parsedRows = tableLines
    .map((line) =>
      line
        .trim()
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((c) => c.trim())
    )
    .filter((cells) => !cells.every((c) => /^:?-{2,}:?$/.test(c)));

  const headers = parsedRows[0] || [];
  const bodyRows = parsedRows.slice(1);
  const colCount = Math.max(1, headers.length);
  const colWidthPct = Math.floor(100 / colCount);

  const borders = {
    top: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
    bottom: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
    left: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
    right: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
    insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
    insideVertical: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
  };

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders,
    rows: [
      new TableRow({
        tableHeader: true,
        children: headers.map(
          (h) =>
            new TableCell({
              width: { size: colWidthPct, type: WidthType.PERCENTAGE },
              shading: { type: ShadingType.CLEAR, color: 'auto', fill: NAVY },
              margins: { top: 100, bottom: 100, left: 120, right: 120 },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: h.replace(/\*\*/g, ''),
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
      }),
      ...bodyRows.map(
        (r, rIdx) =>
          new TableRow({
            children: headers.map((_, cIdx) => {
              const cellRaw = r[cIdx] ?? '';
              return new TableCell({
                width: { size: colWidthPct, type: WidthType.PERCENTAGE },
                shading:
                  rIdx % 2 === 1
                    ? { type: ShadingType.CLEAR, color: 'auto', fill: LIGHT_BG }
                    : undefined,
                margins: { top: 85, bottom: 85, left: 120, right: 120 },
                children: [
                  new Paragraph({
                    spacing: { line: 240 },
                    children: parseInlineRuns(cellRaw, 19, cIdx === 0 ? NAVY : SLATE_TEXT),
                  }),
                ],
              });
            }),
          })
      ),
    ],
  });
}

async function convertMarkdownToDocx(params: {
  mdPath: string;
  outPaths: string[];
  bannerTitle: string;
  bannerSubtitle: string;
  headerText: string;
}) {
  const raw = fs.readFileSync(params.mdPath, 'utf-8');
  const lines = raw.split(/\r?\n/);

  const children: Array<Paragraph | Table> = [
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
              margins: { top: 220, bottom: 220, left: 240, right: 240 },
              children: [
                new Paragraph({
                  spacing: { after: 70 },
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
                  spacing: { after: 80 },
                  children: [
                    new TextRun({
                      text: params.bannerTitle,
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
                      text: params.bannerSubtitle,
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
  ];

  let i = 0;
  // Skip the top H1 title line since we rendered the banner
  if (lines[0]?.startsWith('# ')) {
    i = 1;
  }

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed || trimmed === '---') {
      i++;
      continue;
    }

    // Markdown table block
    if (trimmed.startsWith('|')) {
      const tableBlock: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableBlock.push(lines[i]);
        i++;
      }
      children.push(buildTable(tableBlock));
      children.push(new Paragraph({ spacing: { after: 100 } }));
      continue;
    }

    // Headings
    if (trimmed.startsWith('## ')) {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 300, after: 120 },
          border: {
            bottom: { color: TEAL, space: 6, style: BorderStyle.SINGLE, size: 10 },
          },
          children: [
            new TextRun({
              text: trimmed.slice(3),
              bold: true,
              color: NAVY,
              size: 27,
              font: 'Calibri',
            }),
          ],
        })
      );
      i++;
      continue;
    }

    if (trimmed.startsWith('### ')) {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 80 },
          children: [
            new TextRun({
              text: trimmed.slice(4),
              bold: true,
              color: TEAL,
              size: 23,
              font: 'Calibri',
            }),
          ],
        })
      );
      i++;
      continue;
    }

    // Sub-bullet (indented '- ')
    if (/^\s{2,}-\s+/.test(line)) {
      const content = line.replace(/^\s+-\s+/, '');
      children.push(
        new Paragraph({
          indent: { left: 720, hanging: 240 },
          spacing: { after: 70, line: 256 },
          children: [
            new TextRun({ text: '•  ', bold: true, color: TEAL, size: 20, font: 'Calibri' }),
            ...parseInlineRuns(content, 20),
          ],
        })
      );
      i++;
      continue;
    }

    // Top-level bullet ('* ' or '- ')
    if (/^[-*]\s+/.test(trimmed)) {
      const content = trimmed.replace(/^[-*]\s+/, '');
      children.push(
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 85, line: 264 },
          children: parseInlineRuns(content, 21),
        })
      );
      i++;
      continue;
    }

    // Numbered list ('1. ')
    const numMatch = trimmed.match(/^(\d+\.)\s+(.*)$/);
    if (numMatch) {
      children.push(
        new Paragraph({
          indent: { left: 360, hanging: 240 },
          spacing: { after: 85, line: 264 },
          children: [
            new TextRun({
              text: `${numMatch[1]} `,
              bold: true,
              color: TEAL,
              size: 21,
              font: 'Calibri',
            }),
            ...parseInlineRuns(numMatch[2], 21),
          ],
        })
      );
      i++;
      continue;
    }

    // Standard paragraph
    children.push(
      new Paragraph({
        spacing: { after: 100, line: 270 },
        children: parseInlineRuns(trimmed, 21),
      })
    );
    i++;
  }

  const doc = new Document({
    creator: 'PivotIQ Product & Operations',
    title: params.bannerTitle,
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
                    text: params.headerText,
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
                    text: 'PivotIQ Platform Documentation   |   Page ',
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
        children,
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  for (const outPath of params.outPaths) {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, buffer);
    console.log('Generated DOCX:', outPath, `(${buffer.length} bytes)`);
  }
}

async function run() {
  await convertMarkdownToDocx({
    mdPath: path.resolve('docs', 'PLATFORM_FUNCTIONAL_SPECIFICATION.md'),
    outPaths: [
      path.resolve('public', 'PLATFORM_FUNCTIONAL_SPECIFICATION.docx'),
      path.resolve('docs', 'PLATFORM_FUNCTIONAL_SPECIFICATION.docx'),
    ],
    bannerTitle: 'Platform Functional Specification Document (FSD)',
    bannerSubtitle: 'Student Hub • Teacher’s Desktop • Admin Command Hub • Real-Time Sync & Safety Rules',
    headerText: 'PivotIQ (Educate AI Agent Platform)  |  Platform Functional Specification (v2.0)',
  });

  await convertMarkdownToDocx({
    mdPath: path.resolve('docs', 'PLATFORM_STANDARD_OPERATING_PROCEDURES.md'),
    outPaths: [
      path.resolve('public', 'PLATFORM_STANDARD_OPERATING_PROCEDURES.docx'),
      path.resolve('docs', 'PLATFORM_STANDARD_OPERATING_PROCEDURES.docx'),
    ],
    bannerTitle: 'Standard Operating Procedures (SOP) Manual',
    bannerSubtitle: 'Operational Playbooks for Administrators, Educators, Mentors & Safety Operators',
    headerText: 'PivotIQ (Educate AI Agent Platform)  |  Standard Operating Procedures Manual (v2.0)',
  });
}

run().catch((err) => {
  console.error('Failed to generate SOP/FSD DOCX:', err);
  process.exit(1);
});
