// node doc.js YOUTUBE.md thumb.jpg out.docx [PROMOS.md coversdir]
const fs = require('fs'); const { Document, Packer, Paragraph, TextRun, HeadingLevel, ImageRun, BorderStyle } = require('docx');
const md = fs.readFileSync(process.argv[2], 'utf8');
const grab = re => (md.match(re) || [, ''])[1].trim();
const title = grab(/\*\*Title\*\*\n(.+)/), hs = grab(/\*\*Hashtags\*\*\n(.+)/), tags = grab(/\*\*Tags\*\*\n(.+)/), desc = grab(/\*\*Description\*\*\n```\n([\s\S]+?)\n```/);
const lines = (t, o = {}) => t.split('\n').map(l => new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: l, ...o })] }));
const label = t => new Paragraph({ spacing: { before: 200, after: 50 }, children: [new TextRun({ text: t.toUpperCase(), bold: true, size: 18, color: 'C8362F' })] });
const kids = [new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Mitts Survives: The Gift')] }),
  new Paragraph({ spacing: { after: 200 }, children: [new TextRun({ text: 'Titles, descriptions, hashtags and thumbnails for the video, plus comments for the 7 promos.', color: '5E5A55' })] }),
  new Paragraph({ children: [new ImageRun({ type: 'jpg', data: fs.readFileSync(process.argv[3]), transformation: { width: 560, height: 315 } })] }),
  label('Title'), ...lines(title, { bold: true, size: 26 }), label('Description (chapters included)'), ...lines(desc), label('Hashtags'), ...lines(hs), label('Tags'), ...lines(tags)];
if (process.argv[5]) { const pm = fs.readFileSync(process.argv[5], 'utf8'); const tagsP = (pm.match(/Hashtags for every promo: (.+)/) || [, ''])[1];
  kids.push(new Paragraph({ pageBreakBefore: true, heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: '7 promo Shorts (9:16)', bold: true, size: 36 })] }),
    new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: 'Post the pinned comment yourself right after uploading and pin it. Add the second comment a few hours later. Use the reply when viewers answer. On every promo, set The Gift as the "Related video" in YouTube Studio: that is the button that takes viewers to the episode. Upload the new promos as new videos and leave the old ones up. Look at the numbers after 48 hours and again after 7 days.', color: '5E5A55' })] }));
  const parts = pm.split(/\n## /).slice(1);
  parts.forEach((p, i) => { const head = p.split('\n')[0], t = (p.match(/\*\*Title:\*\* (.+)/) || [, ''])[1], d = (p.match(/\*\*Description:\*\* (.+)/) || [, ''])[1];
    kids.push(new Paragraph({ keepNext: true, keepLines: true, spacing: { before: i ? 360 : 120, after: 80 }, children: [new TextRun({ text: head.replace(/^\d+\. /, ''), bold: true, size: 28 })] }),
      new Paragraph({ keepNext: true, children: [new ImageRun({ type: 'jpg', data: fs.readFileSync(process.argv[6] + `/promo${i + 1}_cover.jpg`), transformation: { width: 150, height: 267 } })] }),
      label('Title'), ...lines(t, { bold: true }), label('Description'), ...lines(d), label('Hashtags'), ...lines((p.match(/\*\*Hashtags:\*\* (.+)/) || [, ''])[1]), ...['Pinned comment', 'Second comment', 'Reply to viewers'].flatMap(k => { const v = (p.match(new RegExp('\\*\\*' + k + ':\\*\\* (.+)')) || [, ''])[1]; return v ? [label(k), ...lines(v)] : []; })); }); }
const doc = new Document({ styles: { default: { document: { run: { font: 'Arial', size: 22 } }, title: { run: { font: 'Arial', size: 48, bold: true }, paragraph: { spacing: { after: 80 } } } } },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } }, children: kids }] });
Packer.toBuffer(doc).then(b => fs.writeFileSync(process.argv[4], b));
