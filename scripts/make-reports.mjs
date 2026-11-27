// Builds the Word reports for Dr. Davidson from the Markdown sources in docs/, then (on Windows with
// Microsoft Word installed) saves a PDF of each through Word itself.
//   npm run reports
// Output: docs/reports/*.docx and *.pdf. The Markdown files stay the source of truth.

import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  Footer,
  Header,
  HeadingLevel,
  LevelFormat,
  Packer,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import { marked } from "marked";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "docs", "reports");
mkdirSync(outDir, { recursive: true });

const REPORTS = [
  { source: "docs/GAU-PROJECT-REVIEW.md", name: "GAU Project Progress Report" },
  { source: "docs/GAU-DECISIONS-FOR-DR-DAVIDSON.md", name: "GAU Decisions and Approvals" },
];

// ---------- Look ----------
const NAVY = "0C1A33";
const GOLD = "B08D57";
const MUTED = "4B5468";
const BODY_FONT = "Calibri";
const HEAD_FONT = "Georgia";
const CONTENT_WIDTH = 9360; // US Letter, 1-inch margins (DXA)

// Status words get a coloured cell, so the state of each item reads at a glance
const STATUS = [
  [/^completed/i, "E6F4EA", "1E6B3A"],
  [/^ready/i, "E7F0FB", "1F4E8C"],
  [/^(awaiting|in progress)/i, "FFF4D6", "7A5300"],
  [/^(blocked|not authorized)/i, "FBE9EB", "8A1C2B"],
  [/^not implemented/i, "EEF0F4", "3F4654"],
];

// ---------- Markdown inline -> runs ----------
function runs(tokens, style = {}) {
  const out = [];
  for (const t of tokens ?? []) {
    switch (t.type) {
      case "strong":
        out.push(...runs(t.tokens, { ...style, bold: true }));
        break;
      case "em":
        out.push(...runs(t.tokens, { ...style, italics: true }));
        break;
      case "codespan":
        out.push(new TextRun({ text: decode(t.text), font: "Consolas", size: 20, ...style }));
        break;
      case "link":
        if (/^https?:/.test(t.href))
          out.push(new ExternalHyperlink({ link: t.href, children: [new TextRun({ text: plain(t.tokens), style: "Hyperlink", ...style })] }));
        else out.push(...runs(t.tokens, style)); // links to other Markdown files: keep the words only
        break;
      case "br":
        out.push(new TextRun({ break: 1 }));
        break;
      default:
        if (t.tokens) out.push(...runs(t.tokens, style));
        else out.push(new TextRun({ text: decode(t.text ?? t.raw ?? ""), ...style }));
    }
  }
  return out;
}
const plain = (tokens) => (tokens ?? []).map((t) => (t.tokens ? plain(t.tokens) : decode(t.text ?? ""))).join("");
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

// ---------- Tables ----------
function table(t) {
  const cols = t.header.length;
  // Column widths in proportion to content length, within limits, summing to the content width
  const weights = t.header.map((h, i) => {
    const lens = [plain(h.tokens), ...t.rows.map((r) => plain(r[i].tokens))].map((s) => s.length);
    return Math.min(Math.max(Math.max(...lens) * 0.6 + lens.reduce((a, b) => a + b, 0) / lens.length, 2), 70);
  });
  const total = weights.reduce((a, b) => a + b, 0);
  const widths = weights.map((w) => Math.max(560, Math.round((w / total) * CONTENT_WIDTH)));
  widths[cols - 1] += CONTENT_WIDTH - widths.reduce((a, b) => a + b, 0);
  const statusCols = t.header.map((h) => /status/i.test(plain(h.tokens)));
  const border = { style: BorderStyle.SINGLE, size: 4, color: "DDD5C3" };
  const borders = { top: border, bottom: border, left: border, right: border };

  const cell = (tokens, i, header) => {
    const text = plain(tokens);
    const status = !header && statusCols[i] ? STATUS.find(([re]) => re.test(text)) : null;
    return new TableCell({
      width: { size: widths[i], type: WidthType.DXA },
      borders,
      margins: { top: 80, bottom: 80, left: 110, right: 110 },
      shading: header
        ? { type: ShadingType.CLEAR, color: "auto", fill: NAVY }
        : status
          ? { type: ShadingType.CLEAR, color: "auto", fill: status[1] }
          : undefined,
      children: [
        new Paragraph({
          spacing: { before: 0, after: 0 },
          children: header
            ? [new TextRun({ text, bold: true, color: "FFFFFF", size: 19 })]
            : status
              ? [new TextRun({ text, bold: true, color: status[2], size: 19 })]
              : runs(tokens, { size: 19 }),
        }),
      ],
    });
  };

  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: widths,
    rows: [
      new TableRow({ tableHeader: true, cantSplit: true, children: t.header.map((h, i) => cell(h.tokens, i, true)) }),
      ...t.rows.map((r) => new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c.tokens, i, false)) })),
    ],
  });
}

// ---------- Blocks ----------
function blocks(tokens) {
  const out = [];
  let afterTitle = false;
  for (const t of tokens) {
    if (t.type === "heading" && t.depth === 1) {
      out.push(new Paragraph({ heading: HeadingLevel.TITLE, children: runs(t.tokens) }));
      afterTitle = true;
      continue;
    }
    if (afterTitle && t.type === "paragraph") {
      // The "Prepared for" line under the title, with a gold rule beneath
      out.push(
        new Paragraph({
          spacing: { after: 360 },
          border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: GOLD, space: 8 } },
          children: [new TextRun({ text: plain(t.tokens), color: MUTED, size: 22 })],
        }),
      );
      afterTitle = false;
      continue;
    }
    afterTitle = false;
    switch (t.type) {
      case "heading":
        out.push(new Paragraph({ heading: t.depth === 2 ? HeadingLevel.HEADING_1 : HeadingLevel.HEADING_2, children: runs(t.tokens) }));
        break;
      case "paragraph":
        out.push(new Paragraph({ spacing: { after: 140 }, children: runs(t.tokens) }));
        break;
      case "list":
        for (const item of t.items) {
          const [first, ...rest] = item.tokens;
          out.push(
            new Paragraph({
              numbering: { reference: t.ordered ? "numbers" : "bullets", level: 0, instance: t.ordered ? out.length : undefined },
              spacing: { after: 80 },
              children: runs(first?.tokens ?? []),
            }),
          );
          for (const sub of rest) if (sub.type === "list") out.push(...blocks([sub]));
        }
        out.push(new Paragraph({ spacing: { after: 60 }, children: [] }));
        break;
      case "table":
        out.push(table(t));
        out.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
        break;
      case "blockquote":
        out.push(new Paragraph({ spacing: { after: 140 }, children: runs(t.tokens?.[0]?.tokens ?? [], { italics: true, color: MUTED }) }));
        break;
      default:
        break; // spaces, rules
    }
  }
  return out;
}

function document(name, md) {
  const tokens = marked.lexer(md);
  return new Document({
    creator: "GAU website project",
    title: name,
    description: `${name}, prepared for Dr. Davidson`,
    styles: {
      default: { document: { run: { font: BODY_FONT, size: 22, color: "1F2937" }, paragraph: { spacing: { line: 276 } } } },
      paragraphStyles: [
        { id: "Title", name: "Title", basedOn: "Normal", next: "Normal", run: { font: HEAD_FONT, size: 52, color: NAVY }, paragraph: { spacing: { before: 0, after: 120 }, keepNext: true } },
        { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: HEAD_FONT, size: 32, color: NAVY }, paragraph: { spacing: { before: 360, after: 140 }, keepNext: true, keepLines: true, outlineLevel: 0 } },
        { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: BODY_FONT, size: 24, bold: true, color: NAVY }, paragraph: { spacing: { before: 240, after: 100 }, keepNext: true, keepLines: true, outlineLevel: 1 } },
      ],
      characterStyles: [{ id: "Hyperlink", name: "Hyperlink", run: { color: "1F4E8C", underline: {} } }],
    },
    numbering: {
      config: [
        { reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } }] },
        { reference: "numbers", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 360 } } } }] },
      ],
    },
    sections: [
      {
        properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } },
        headers: {
          default: new Header({
            children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: "GAU website project · For review, not for publication", size: 16, color: MUTED })] })],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({ text: `${name} · Page `, size: 16, color: MUTED }),
                  new TextRun({ children: [PageNumber.CURRENT], size: 16, color: MUTED }),
                  new TextRun({ text: " of ", size: 16, color: MUTED }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 16, color: MUTED }),
                ],
              }),
            ],
          }),
        },
        children: blocks(tokens),
      },
    ],
  });
}

// ---------- Build ----------
const made = [];
for (const r of REPORTS) {
  const md = readFileSync(path.join(root, r.source), "utf8");
  const buf = await Packer.toBuffer(document(r.name, md));
  const file = path.join(outDir, `${r.name}.docx`);
  writeFileSync(file, buf);
  made.push(file);
  console.log(`Word: docs/reports/${r.name}.docx`);
}

// PDF through Microsoft Word (Windows only), so the PDF matches the Word layout exactly
if (process.platform === "win32") {
  const ps = made
    .map((f) => `$d = $w.Documents.Open('${f.replace(/'/g, "''")}', $false, $true); $d.SaveAs2('${f.replace(/\.docx$/, ".pdf").replace(/'/g, "''")}', 17); $d.Close($false)`)
    .join("; ");
  const res = spawnSync("powershell", ["-NoProfile", "-Command", `$w = New-Object -ComObject Word.Application; $w.Visible = $false; try { ${ps} } finally { $w.Quit() }`], { stdio: "inherit" });
  for (const f of made) {
    const pdf = f.replace(/\.docx$/, ".pdf");
    console.log(existsSync(pdf) && res.status === 0 ? `PDF:  docs/reports/${path.basename(pdf)}` : `PDF not created for ${path.basename(f)} (needs Microsoft Word)`);
  }
} else {
  console.log("PDF step skipped: needs Microsoft Word on Windows. Open the .docx files and save as PDF.");
}
