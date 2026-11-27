// Renders a brief spec (JSON) into a .docx. Usage: node build.js <spec.json> <out.docx>
const fs = require('fs')
const path = require('path')

const docxHome = process.env.KLAY_BRIEF_HOME || path.join(process.env.HOME, '.local/share/klay-stakeholder-brief')
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType,
  AlignmentType, HeadingLevel, LevelFormat, BorderStyle, Footer, PageNumber, ImageRun,
  ExternalHyperlink,
} = require(path.join(docxHome, 'node_modules/docx'))

const [specPath, outPath] = process.argv.slice(2)
if (!specPath || !outPath) {
  console.error('usage: node build.js <spec.json> <out.docx>')
  process.exit(1)
}
const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'))
const specDir = path.dirname(path.resolve(specPath))

const FONT = 'Arial'
const INK = '1F2933'
const MUTED = '5F6B7A'
const ACCENT = '1F4E79'
const LINE = 'D0D7DE'
const HEAD_FILL = 'E8EEF4'
const HIGHLIGHT_FILL = 'FFF4E5'
const CONTENT = 9026
const NONE = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }
const CELL = { style: BorderStyle.SINGLE, size: 4, color: LINE }
const CELL_BORDERS = { top: CELL, bottom: CELL, left: CELL, right: CELL }

const runs = (text, base = {}) =>
  String(text)
    .split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/)
    .filter(Boolean)
    .map((part) => {
      const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
      if (link) {
        return new ExternalHyperlink({
          link: link[2],
          children: [new TextRun({ text: link[1], font: FONT, size: 22, color: ACCENT, underline: {}, ...base })],
        })
      }
      return part.startsWith('**')
        ? new TextRun({ text: part.slice(2, -2), bold: true, font: FONT, size: 22, color: INK, ...base })
        : new TextRun({ text: part, font: FONT, size: 22, color: INK, ...base })
    })

const widthsFrom = (fractions, count) => {
  const raw = fractions && fractions.length === count ? fractions : Array(count).fill(1)
  const total = raw.reduce((a, b) => a + b, 0)
  const dxa = raw.map((f) => Math.floor((f / total) * CONTENT))
  dxa[dxa.length - 1] += CONTENT - dxa.reduce((a, b) => a + b, 0)
  return dxa
}

const spacer = () => new Paragraph({ spacing: { after: 120 }, children: [] })

const paragraph = ({ text }) => new Paragraph({ spacing: { after: 120, line: 300 }, children: runs(text) })

const list = (reference) => ({ items }) =>
  items.map((item) => new Paragraph({ numbering: { reference, level: 0 }, spacing: { after: 80, line: 300 }, children: runs(item) }))

const table = ({ columns, rows, widths, highlight = [] }) => {
  const dxa = widthsFrom(widths, columns.length)
  const cell = (text, i, fill, header) =>
    new TableCell({
      width: { size: dxa[i], type: WidthType.DXA },
      borders: CELL_BORDERS,
      shading: fill ? { type: ShadingType.CLEAR, color: 'auto', fill } : undefined,
      margins: { top: 80, bottom: 80, left: 120, right: 120 },
      children: [new Paragraph({ children: runs(text, header ? { bold: true, size: 20, color: ACCENT } : { size: 20, bold: i === 0 }) })],
    })
  return [
    new Table({
      width: { size: CONTENT, type: WidthType.DXA },
      columnWidths: dxa,
      rows: [
        new TableRow({ tableHeader: true, children: columns.map((c, i) => cell(c, i, HEAD_FILL, true)) }),
        ...rows.map((row, r) => new TableRow({ children: row.map((c, i) => cell(c, i, highlight.includes(r) ? HIGHLIGHT_FILL : null, false)) })),
      ],
    }),
    spacer(),
  ]
}

const flow = ({ steps, highlight = [] }) => {
  const dxa = widthsFrom(null, steps.length)
  const white = { style: BorderStyle.SINGLE, size: 12, color: 'FFFFFF' }
  return [
    new Table({
      width: { size: CONTENT, type: WidthType.DXA },
      columnWidths: dxa,
      rows: [
        new TableRow({
          children: steps.map(([title, sub], i) =>
            new TableCell({
              width: { size: dxa[i], type: WidthType.DXA },
              borders: { top: white, bottom: white, left: white, right: white },
              shading: { type: ShadingType.CLEAR, color: 'auto', fill: highlight.includes(i) ? HIGHLIGHT_FILL : HEAD_FILL },
              margins: { top: 140, bottom: 140, left: 120, right: 120 },
              children: [
                new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [new TextRun({ text: `${i + 1}. ${title}`, bold: true, font: FONT, size: 20, color: INK })] }),
                ...(sub ? [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: sub, font: FONT, size: 18, color: MUTED })] })] : []),
              ],
            })
          ),
        }),
      ],
    }),
    spacer(),
  ]
}

const callout = ({ title, lines = [], tone = 'info' }) => {
  const edge = tone === 'muted' ? MUTED : ACCENT
  const fill = tone === 'muted' ? 'F5F7F9' : 'EEF4FA'
  return [
    new Table({
      width: { size: CONTENT, type: WidthType.DXA },
      columnWidths: [CONTENT],
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: CONTENT, type: WidthType.DXA },
              borders: { top: NONE, bottom: NONE, right: NONE, left: { style: BorderStyle.SINGLE, size: 24, color: edge } },
              shading: { type: ShadingType.CLEAR, color: 'auto', fill },
              margins: { top: 140, bottom: 140, left: 240, right: 240 },
              children: [
                new Paragraph({ spacing: { after: 80 }, children: [new TextRun({ text: title, bold: true, font: FONT, size: 22, color: edge })] }),
                ...lines.map((l) => new Paragraph({ spacing: { after: 60, line: 290 }, children: runs(l, { size: 21 }) })),
              ],
            }),
          ],
        }),
      ],
    }),
    spacer(),
  ]
}

const pngSize = (buffer) => ({ width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) })

const image = ({ path: imagePath, width = 600, caption }) => {
  const file = path.resolve(specDir, imagePath)
  if (!file.toLowerCase().endsWith('.png')) throw new Error(`image must be a PNG: ${imagePath}`)
  const data = fs.readFileSync(file)
  const size = pngSize(data)
  const height = Math.round((size.height / size.width) * width)
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 80 }, children: [new ImageRun({ type: 'png', data, transformation: { width, height } })] }),
    ...(caption ? [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 160 }, children: [new TextRun({ text: caption, font: FONT, size: 18, color: MUTED, italics: true })] })] : []),
  ]
}

const BLOCKS = { paragraph, bullets: list('bullets'), steps: list('steps'), table, flow, callout, image }

const render = (block) => {
  const renderer = BLOCKS[block.type]
  if (!renderer) throw new Error(`unknown block type: ${block.type}`)
  const out = renderer(block)
  return Array.isArray(out) ? out : [out]
}

const children = [
  ...(spec.kicker ? [new Paragraph({ spacing: { after: 80 }, children: [new TextRun({ text: spec.kicker, font: FONT, size: 22, color: MUTED })] })] : []),
  new Paragraph({ heading: HeadingLevel.TITLE, spacing: { after: 80 }, children: [new TextRun({ text: spec.title, font: FONT })] }),
  new Paragraph({
    spacing: { after: 120 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: LINE, space: 8 } },
    children: [new TextRun({ text: spec.subtitle || '', font: FONT, size: 20, color: MUTED })],
  }),
  ...spec.sections.flatMap((section) => [
    new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 280, after: 140 }, children: [new TextRun({ text: section.heading, font: FONT })] }),
    ...section.blocks.flatMap(render),
  ]),
]

const doc = new Document({
  creator: spec.author || '',
  title: spec.title,
  styles: {
    default: { document: { run: { font: FONT, size: 22 } } },
    paragraphStyles: [
      { id: 'Title', name: 'Title', basedOn: 'Normal', run: { size: 44, bold: true, font: FONT, color: INK } },
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 30, bold: true, font: FONT, color: ACCENT }, paragraph: { outlineLevel: 0 } },
    ],
  },
  numbering: {
    config: [
      { reference: 'bullets', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 300 } } } }] },
      { reference: 'steps', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 360 } } } }] },
    ],
  },
  sections: [
    {
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } },
      footers: {
        default: new Footer({
          children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ font: FONT, size: 18, color: MUTED, children: ['Page ', PageNumber.CURRENT] })] })],
        }),
      },
      children,
    },
  ],
})

Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync(outPath, buffer)
  console.log(outPath)
})
