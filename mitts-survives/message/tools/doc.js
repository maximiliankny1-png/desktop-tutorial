// one document per video:  node tools/doc.js YOUTUBE.md thumbs/youtube_thumbnail.jpg Out.docx     (title, description, hashtags, tags, comments)
const fs = require('fs'); const { Document, Packer, Paragraph, TextRun, HeadingLevel, ImageRun } = require('docx');
const md = fs.readFileSync(process.argv[2], 'utf8'), grab = re => (md.match(re) || [, ''])[1].trim(), sec = k => grab(new RegExp('\\*\\*' + k + '[^*]*\\*\\*\\n+([\\s\\S]+?)(?=\\n\\n\\*\\*|\\n*$)'));
const name = grab(/^# (.+?): YouTube/m), title = sec('Title'), desc = grab(/\*\*Description\*\*\n+```\n([\s\S]+?)\n```/), tags = sec('Tags'), hs = (desc.match(/^#\w.*$/m) || [''])[0];
if (desc.includes('{{')) throw new Error('chapters missing'); if (title.length > 100) throw new Error('title too long: ' + title.length); if (tags.length > 500) throw new Error('tags too long: ' + tags.length);
const lines = (t, o = {}) => t.split('\n').map(l => new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: l, ...o })] }));
const label = t => new Paragraph({ keepNext: true, spacing: { before: 220, after: 60 }, children: [new TextRun({ text: t.toUpperCase(), bold: true, size: 18, color: 'C8362F' })] });
const nice = name.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
const kids = [new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Mitts Survives: ' + nice)] }),
  new Paragraph({ children: [new ImageRun({ type: 'jpg', data: fs.readFileSync(process.argv[3]), transformation: { width: 560, height: 315 } })] }),
  label('Title'), ...lines(title, { bold: true, size: 26 }), label('Description (chapters included)'), ...lines(desc), label('Hashtags'), ...lines(hs), label('Tags'), ...lines(tags),
  label('Comment to publish under the video (pin it)'), ...lines(sec('Comment to publish'), { bold: true, size: 24 }),
  label('Second comment (post it a few hours later)'), ...lines(sec('Second comment')), label('Reply for the first people who answer'), ...lines(sec('Reply'))];
const doc = new Document({ creator: 'Mitts Survives', title: 'Mitts Survives: ' + nice, styles: { default: { document: { run: { font: 'Arial', size: 22 } }, title: { run: { font: 'Arial', size: 48, bold: true }, paragraph: { spacing: { after: 120 } } } } },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } }, children: kids }] });
Packer.toBuffer(doc).then(b => { fs.writeFileSync(process.argv[4], b); console.log(process.argv[4], b.length); });
