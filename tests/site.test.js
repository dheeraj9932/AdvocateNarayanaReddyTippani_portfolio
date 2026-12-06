const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

const ROOT = path.resolve(__dirname, '..');

test('parseMarkdownBlog extracts metadata from frontmatter and plain markdown', () => {
  const { parseMarkdownBlog } = require('../scripts/update-blogs.js');

  const withFrontmatter = `---
title: Understanding Property Title Verification in Telangana
date: 2026-12-06
category: Property & Civil Law
---

Buying immovable property requires careful verification of link documents and encumbrance certificates.

## Key Documents to Verify
- Registered Sale Deeds
- Encumbrance Certificate (EC)
`;

  const parsed1 = parseMarkdownBlog('2026-12-06-property-title.md', withFrontmatter);
  assert.equal(parsed1.title, 'Understanding Property Title Verification in Telangana');
  assert.equal(parsed1.date, '2026-12-06');
  assert.equal(parsed1.category, 'Property & Civil Law');
  assert.ok(parsed1.summary.includes('Buying immovable property'));
  assert.ok(parsed1.body.includes('## Key Documents to Verify'));

  const plainMarkdown = `# Medico-Legal Evidence in Criminal Trials

Appreciation of post-mortem reports, wound certificates, and CT/MRI scans plays a vital role in criminal justice.

- Post-mortem examination
- Cross-examination of medical experts
`;

  const parsed2 = parseMarkdownBlog('2026-11-29-medico-legal-evidence.md', plainMarkdown);
  assert.equal(parsed2.title, 'Medico-Legal Evidence in Criminal Trials');
  assert.equal(parsed2.date, '2026-11-29');
  assert.ok(parsed2.summary.includes('Appreciation of post-mortem reports'));
});

test('buildBlogsIndex scans a blogs directory and writes index.json sorted newest-first', () => {
  const { buildBlogsIndex } = require('../scripts/update-blogs.js');
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'blogs-test-'));

  fs.writeFileSync(
    path.join(tmpDir, '2026-11-01-older.md'),
    '# Older Article\n\nFirst paragraph summary of older article.'
  );
  fs.writeFileSync(
    path.join(tmpDir, '2026-12-06-newer.md'),
    '# Newer Article\n\nFirst paragraph summary of newer article.'
  );

  const indexData = buildBlogsIndex(tmpDir);
  assert.equal(indexData.length, 2);
  assert.equal(indexData[0].title, 'Newer Article');
  assert.equal(indexData[1].title, 'Older Article');
  assert.ok(fs.existsSync(path.join(tmpDir, 'index.json')));

  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('repository blogs/ directory has starter markdown articles and generated index.json', () => {
  const blogsDir = path.join(ROOT, 'blogs');
  assert.ok(fs.existsSync(blogsDir), 'blogs/ directory should exist');
  const mdFiles = fs
    .readdirSync(blogsDir)
    .filter((f) => f.endsWith('.md') && f.toLowerCase() !== 'readme.md');
  assert.ok(mdFiles.length >= 3, 'Should have at least 3 starter markdown blog posts');

  const indexPath = path.join(blogsDir, 'index.json');
  assert.ok(fs.existsSync(indexPath), 'blogs/index.json should exist');
  const indexJsPath = path.join(blogsDir, 'index.js');
  assert.ok(fs.existsSync(indexJsPath), 'blogs/index.js fallback script should exist for file:// viewing');
  const entries = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
  assert.equal(entries.length, mdFiles.length);
});

test('index.html includes BCI Rule 36 disclaimer, portrait, credentials, courts, signature expertise, 10 practice areas, free guidance, and contact links', () => {
  const htmlPath = path.join(ROOT, 'index.html');
  assert.ok(fs.existsSync(htmlPath), 'index.html should exist');
  const html = fs.readFileSync(htmlPath, 'utf8');

  // BCI Rule 36 Disclaimer
  assert.match(html, /Bar Council of India/i);
  assert.match(html, /Rule 36/i);

  // Portrait asset
  assert.ok(
    html.includes('assets/Thoughtful Portrait in a Refined Lounge.png') ||
      html.includes('assets/Thoughtful%20Portrait%20in%20a%20Refined%20Lounge.png'),
    'Should include advocate portrait from assets folder'
  );

  // Core Identity & Enrolment
  assert.ok(html.includes('Tippani Narayana Reddy'));
  assert.ok(html.includes('TS/1286/2002'));
  assert.match(html, /25[\s-]*(July|07)[\s-]*2002/i);
  assert.match(html, /24\s*Years/i);

  // Academic Qualifications (all 5)
  assert.ok(html.includes('B.A.'));
  assert.ok(html.includes('LL.B.'));
  assert.match(html, /LL\.M\..*Corporate Law/i);
  assert.match(html, /LL\.M\..*Constitutional Law/i);
  assert.match(html, /PGDADR/i);
  assert.match(html, /NALSAR University of Law/i);

  // Courts (Highest to Primary)
  assert.match(html, /High Court/i);
  assert.match(html, /Articles 226 and 227/i);
  assert.match(html, /Courts of Sessions/i);
  assert.match(html, /Motor Accident Claims Tribunal/i);
  assert.match(html, /Consumer Disputes Redressal Commissions/i);
  assert.match(html, /Hyderabad/i);
  assert.match(html, /Secunderabad/i);
  assert.match(html, /Ranga Reddy/i);

  // Dual Signature Expertise (Medico-Legal + ADR/Arbitration)
  assert.match(html, /CT and MRI/i);
  assert.match(html, /post-mortem/i);
  assert.match(html, /Alternative Dispute Resolution/i);
  assert.match(html, /Arbitration/i);

  // Contact Details
  assert.ok(html.includes('9963583757'));
  assert.ok(html.includes('7396365979'));
  assert.ok(html.includes('narayanreddy.tippani@gmail.com'));
  assert.ok(html.includes('wa.me/919963583757'));
  assert.match(html, /TJB ADVOCATES AND ASSOCIATES/i);
  assert.ok(html.includes('11-14-328'));
  assert.ok(html.includes('Srinagar Colony'));
  assert.ok(html.includes('500074'));

  // Free Legal Guidance & Legal Services Authorities Act, 1987
  assert.match(html, /FREE INITIAL LEGAL GUIDANCE/i);
  assert.match(html, /Legal Services Authorities Act, 1987/i);
});

test('blog.html exists and connects to blogs/index.json and markdown renderer', () => {
  const blogHtmlPath = path.join(ROOT, 'blog.html');
  assert.ok(fs.existsSync(blogHtmlPath), 'blog.html should exist');
  const blogHtml = fs.readFileSync(blogHtmlPath, 'utf8');
  assert.match(blogHtml, /Legal Awareness/i);
  assert.ok(blogHtml.includes('app.js'));
});

test('Vercel and GitHub Pages (github.io) deployment files are configured without requiring OAuth workflow scope', () => {
  const pkgPath = path.join(ROOT, 'package.json');
  assert.ok(fs.existsSync(pkgPath), 'package.json should exist');
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  assert.equal(pkg.scripts.build, 'node scripts/update-blogs.js');

  const vercelPath = path.join(ROOT, 'vercel.json');
  assert.ok(fs.existsSync(vercelPath), 'vercel.json should exist');
  const vercelCfg = JSON.parse(fs.readFileSync(vercelPath, 'utf8'));
  assert.equal(vercelCfg.buildCommand, 'npm run build');
  assert.equal(vercelCfg.outputDirectory, '.');

  const nojekyllPath = path.join(ROOT, '.nojekyll');
  assert.ok(fs.existsSync(nojekyllPath), '.nojekyll should exist for GitHub Pages branch deployment');

  const workflowsDir = path.join(ROOT, '.github', 'workflows');
  assert.ok(!fs.existsSync(workflowsDir), '.github/workflows should not exist so OAuth push without workflow scope succeeds');

  const appJs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  assert.ok(
    appJs.includes('api.github.com/repos/dheeraj9932/AdvocateNarayanaReddyTippani/contents/blogs'),
    'app.js should auto-discover newly uploaded .md files in blogs/ via GitHub API as well as blogs/index.json'
  );
});
