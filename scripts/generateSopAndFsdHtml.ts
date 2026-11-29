import fs from 'fs';
import path from 'path';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatInline(text: string): string {
  let out = escapeHtml(text);
  // Inline code
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  // Bold
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // Italic
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return out;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function renderMarkdownBody(md: string): { html: string; toc: Array<{ id: string; title: string }> } {
  const lines = md.split(/\r?\n/);
  const parts: string[] = [];
  const toc: Array<{ id: string; title: string }> = [];

  let i = 0;
  if (lines[0]?.startsWith('# ')) {
    i = 1; // Skip H1 (rendered in hero banner)
  }

  let inUl = false;
  let inOl = false;

  const closeLists = () => {
    if (inUl) {
      parts.push('</ul>');
      inUl = false;
    }
    if (inOl) {
      parts.push('</ol>');
      inOl = false;
    }
  };

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      closeLists();
      i++;
      continue;
    }

    if (trimmed === '---') {
      closeLists();
      parts.push('<hr class="section-divider" />');
      i++;
      continue;
    }

    // Markdown table
    if (trimmed.startsWith('|')) {
      closeLists();
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i]);
        i++;
      }
      const parsed = tableLines
        .map((l) =>
          l
            .trim()
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map((c) => c.trim())
        )
        .filter((cells) => !cells.every((c) => /^:?-{2,}:?$/.test(c)));

      const headers = parsed[0] || [];
      const rows = parsed.slice(1);
      parts.push('<div class="table-wrap"><table><thead><tr>');
      for (const h of headers) {
        parts.push(`<th>${formatInline(h.replace(/\*\*/g, ''))}</th>`);
      }
      parts.push('</tr></thead><tbody>');
      for (const r of rows) {
        parts.push('<tr>');
        for (let c = 0; c < headers.length; c++) {
          parts.push(`<td>${formatInline(r[c] ?? '')}</td>`);
        }
        parts.push('</tr>');
      }
      parts.push('</tbody></table></div>');
      continue;
    }

    // H2
    if (trimmed.startsWith('## ')) {
      closeLists();
      const title = trimmed.slice(3);
      const id = slugify(title);
      toc.push({ id, title });
      parts.push(`<h2 id="${id}">${formatInline(title)}</h2>`);
      i++;
      continue;
    }

    // H3
    if (trimmed.startsWith('### ')) {
      closeLists();
      const title = trimmed.slice(4);
      const id = slugify(title);
      parts.push(`<h3 id="${id}">${formatInline(title)}</h3>`);
      i++;
      continue;
    }

    // Nested sub-bullet ('  - ...')
    if (/^\s{2,}-\s+/.test(line)) {
      if (!inUl && !inOl) {
        parts.push('<ul>');
        inUl = true;
      }
      const content = line.replace(/^\s+-\s+/, '');
      parts.push(`<li class="sub-bullet">${formatInline(content)}</li>`);
      i++;
      continue;
    }

    // Top-level bullet ('* ' or '- ')
    if (/^[-*]\s+/.test(trimmed)) {
      if (inOl) {
        parts.push('</ol>');
        inOl = false;
      }
      if (!inUl) {
        parts.push('<ul>');
        inUl = true;
      }
      const content = trimmed.replace(/^[-*]\s+/, '');
      parts.push(`<li>${formatInline(content)}</li>`);
      i++;
      continue;
    }

    // Ordered list ('1. ')
    const numMatch = trimmed.match(/^\d+\.\s+(.*)$/);
    if (numMatch) {
      if (inUl) {
        parts.push('</ul>');
        inUl = false;
      }
      if (!inOl) {
        parts.push('<ol>');
        inOl = true;
      }
      parts.push(`<li>${formatInline(numMatch[1])}</li>`);
      i++;
      continue;
    }

    closeLists();
    parts.push(`<p>${formatInline(trimmed)}</p>`);
    i++;
  }

  closeLists();
  return { html: parts.join('\n'), toc };
}

function buildHtmlDocument(params: {
  mdPath: string;
  outPaths: string[];
  docTitle: string;
  docSubtitle: string;
  docBadge: string;
}) {
  const md = fs.readFileSync(params.mdPath, 'utf-8');
  const { html: bodyHtml, toc } = renderMarkdownBody(md);

  const tocHtml = toc
    .map(
      (item) =>
        `<a class="toc-link" href="#${item.id}">${escapeHtml(item.title)}</a>`
    )
    .join('\n');

  const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(params.docTitle)} — PivotIQ</title>
  <style>
    :root {
      --navy: #0B1E38;
      --navy-deep: #071324;
      --teal: #00A896;
      --teal-soft: rgba(0, 168, 150, 0.12);
      --bg: #F4F7FB;
      --card: #FFFFFF;
      --text: #1E293B;
      --muted: #64748B;
      --border: #E2E8F0;
    }
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.65;
    }
    .hero {
      background: linear-gradient(135deg, var(--navy-deep) 0%, var(--navy) 65%, #12365c 100%);
      color: #FFFFFF;
      padding: 40px 24px 34px;
      border-bottom: 4px solid var(--teal);
    }
    .hero-inner {
      max-width: 1120px;
      margin: 0 auto;
    }
    .badge {
      display: inline-block;
      font-size: 11px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      font-weight: 600;
      color: var(--teal);
      background: rgba(0, 168, 150, 0.14);
      border: 1px solid rgba(0, 168, 150, 0.4);
      padding: 4px 12px;
      border-radius: 999px;
      margin-bottom: 14px;
    }
    .hero h1 {
      margin: 0 0 10px;
      font-size: clamp(24px, 3vw, 34px);
      font-weight: 600;
      letter-spacing: -0.02em;
    }
    .hero p {
      margin: 0;
      color: #CBD5E1;
      font-size: 15px;
      max-width: 820px;
    }
    .hero-actions {
      margin-top: 18px;
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    .btn-print {
      background: var(--teal);
      color: #FFFFFF;
      border: none;
      padding: 8px 16px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
    }
    .btn-print:hover { opacity: 0.92; }
    .layout {
      max-width: 1120px;
      margin: 28px auto 60px;
      padding: 0 20px;
      display: grid;
      grid-template-columns: 260px 1fr;
      gap: 24px;
      align-items: start;
    }
    .sidebar {
      position: sticky;
      top: 20px;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 16px;
      box-shadow: 0 4px 18px rgba(11, 30, 56, 0.04);
      max-height: calc(100vh - 40px);
      overflow-y: auto;
    }
    .sidebar-title {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--teal);
      margin-bottom: 10px;
    }
    .toc-link {
      display: block;
      font-size: 12.5px;
      color: var(--text);
      text-decoration: none;
      padding: 6px 8px;
      border-radius: 8px;
      margin-bottom: 2px;
      transition: background 0.15s, color 0.15s;
    }
    .toc-link:hover {
      background: var(--teal-soft);
      color: var(--navy);
    }
    .content {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 34px 38px;
      box-shadow: 0 8px 30px rgba(11, 30, 56, 0.05);
      min-width: 0;
    }
    h2 {
      margin: 34px 0 14px;
      padding-bottom: 8px;
      border-bottom: 2px solid var(--teal);
      color: var(--navy);
      font-size: 21px;
      font-weight: 600;
    }
    h2:first-child { margin-top: 0; }
    h3 {
      margin: 22px 0 10px;
      color: #0F766E;
      font-size: 16.5px;
      font-weight: 600;
    }
    p { margin: 0 0 12px; font-size: 14.5px; }
    ul, ol {
      margin: 6px 0 14px;
      padding-left: 22px;
      font-size: 14.5px;
    }
    li { margin-bottom: 6px; }
    li.sub-bullet {
      margin-left: 18px;
      list-style-type: circle;
      font-size: 14px;
      color: #334155;
    }
    code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.88em;
      background: #F1F5F9;
      color: var(--navy);
      padding: 1px 6px;
      border-radius: 6px;
      border: 1px solid #E2E8F0;
    }
    .section-divider {
      border: none;
      border-top: 1px solid var(--border);
      margin: 24px 0;
    }
    .table-wrap {
      overflow-x: auto;
      margin: 14px 0 22px;
      border-radius: 12px;
      border: 1px solid var(--border);
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13.5px;
      text-align: left;
    }
    thead th {
      background: var(--navy);
      color: #FFFFFF;
      font-weight: 600;
      padding: 11px 14px;
      white-space: nowrap;
    }
    tbody td {
      padding: 10px 14px;
      border-top: 1px solid var(--border);
      vertical-align: top;
    }
    tbody tr:nth-child(even) {
      background: #F8FAFC;
    }
    tbody td:first-child {
      font-weight: 600;
      color: var(--navy);
    }
    footer {
      max-width: 1120px;
      margin: 0 auto 40px;
      padding: 0 20px;
      text-align: center;
      font-size: 12px;
      color: var(--muted);
    }
    @media (max-width: 900px) {
      .layout { grid-template-columns: 1fr; }
      .sidebar { position: static; max-height: none; }
      .content { padding: 22px 18px; }
    }
    @media print {
      body { background: #FFFFFF; }
      .sidebar, .hero-actions { display: none !important; }
      .layout { display: block; margin: 12px 0; padding: 0; }
      .content { border: none; box-shadow: none; padding: 0; }
      h2 { page-break-after: avoid; }
      table { page-break-inside: avoid; }
    }
  </style>
</head>
<body>
  <header class="hero">
    <div class="hero-inner">
      <div class="badge">${escapeHtml(params.docBadge)}</div>
      <h1>${escapeHtml(params.docTitle)}</h1>
      <p>${escapeHtml(params.docSubtitle)}</p>
      <div class="hero-actions">
        <button class="btn-print" onclick="window.print()">Print / Save as PDF</button>
      </div>
    </div>
  </header>

  <div class="layout">
    <aside class="sidebar">
      <div class="sidebar-title">Contents</div>
      ${tocHtml}
    </aside>

    <main class="content">
      ${bodyHtml}
    </main>
  </div>

  <footer>
    PivotIQ (Educate AI Agent Platform) &bull; Platform Documentation &bull; Generated 2026
  </footer>
</body>
</html>
`;

  for (const outPath of params.outPaths) {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, fullHtml, 'utf-8');
    console.log('Generated HTML:', outPath, `(${Buffer.byteLength(fullHtml, 'utf-8')} bytes)`);
  }
}

buildHtmlDocument({
  mdPath: path.resolve('docs', 'PLATFORM_FUNCTIONAL_SPECIFICATION.md'),
  outPaths: [
    path.resolve('public', 'PLATFORM_FUNCTIONAL_SPECIFICATION.html'),
    path.resolve('docs', 'PLATFORM_FUNCTIONAL_SPECIFICATION.html'),
  ],
  docTitle: 'PivotIQ Platform Functional Specification Document (FSD)',
  docSubtitle:
    'Complete functional scope across Student Hub, Teacher’s Desktop, Admin Command Hub, Cross-Portal Real-Time Sync, Safety Guardrails & Multilingual Governance.',
  docBadge: 'PivotIQ • Functional Specification v2.0',
});

buildHtmlDocument({
  mdPath: path.resolve('docs', 'PLATFORM_STANDARD_OPERATING_PROCEDURES.md'),
  outPaths: [
    path.resolve('public', 'PLATFORM_STANDARD_OPERATING_PROCEDURES.html'),
    path.resolve('docs', 'PLATFORM_STANDARD_OPERATING_PROCEDURES.html'),
  ],
  docTitle: 'PivotIQ Standard Operating Procedures (SOP) Manual',
  docSubtitle:
    'Step-by-step operational playbooks for Platform Administrators, Educators, Faculty Mentors, and Safety/Proctoring Operators.',
  docBadge: 'PivotIQ • Standard Operating Procedures v2.0',
});
