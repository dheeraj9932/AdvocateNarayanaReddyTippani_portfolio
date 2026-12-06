# Weekly Legal Awareness Blog (`blogs/`)

To publish a new weekly legal awareness article on the website:

1. Create or upload a new `.md` file inside this `blogs/` folder (for example, `2026-12-13-cheque-bounce-section-138.md`).
2. You can write either plain Markdown starting with a `# Title`:

```markdown
# Understanding Cheque Dishonour Notices Under Section 138

First paragraph becomes the card summary automatically.

## Key Timelines
- Present cheque within validity period
- Issue statutory notice within 30 days of return memo
```

Or include optional frontmatter at the top:

```markdown
---
title: Understanding Cheque Dishonour Notices Under Section 138
date: 2026-12-13
category: Negotiable Instruments Act
---

Article content here...
```

3. When pushed to GitHub, `.github/workflows/update-blogs.yml` automatically updates `blogs/index.json` and `blogs/index.js`. If running locally, run:

```bash
node scripts/update-blogs.js
```
