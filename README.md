# Advocate Tippani Narayana Reddy — Portfolio & Weekly Legal Awareness Website

Informational portfolio and weekly legal awareness website for **Advocate Tippani Narayana Reddy** (`Bar Council of Telangana Enrolment No.: TS/1286/2002`, 24 Years of Practice), built in compliance with **Rule 36 of the Bar Council of India Rules**.

## 1. Deploying on Vercel

This repository is pre-configured with `vercel.json` and `package.json`:

1. Import this Git repository into [Vercel](https://vercel.com/new).
2. Vercel automatically detects `vercel.json` and runs `npm run build` (`node scripts/update-blogs.js`) on every push.
3. Whenever you upload a new `.md` file into `blogs/`, Vercel rebuilds the blog index and publishes the new article automatically.

## 2. Deploying on GitHub Pages (`github.io`)

This repository is pre-configured with `.nojekyll` and automatic GitHub `blogs/*.md` discovery:

1. Push this repository to GitHub.
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, keep **Deploy from a branch** and select **`main`** (folder **`/ (root)`**).
4. Every push to `main`—including uploading a new `.md` file to `blogs/` directly in the GitHub web interface—is automatically discovered and rendered on `https://dheeraj9932.github.io/AdvocateNarayanaReddyTippani/`.

## 3. Adding a Weekly Blog Article (`blogs/`)

Once a week, upload a new `.md` file into the `blogs/` folder (for example, `blogs/2026-12-13-cheque-bounce-notices.md`).

You can write plain Markdown:

```markdown
# Understanding Statutory Notices Under Section 138 of the NI Act

Your introductory paragraph here...

## Key Points
- Point one
- Point two
```

Or include frontmatter at the top:

```markdown
---
title: Understanding Statutory Notices Under Section 138 of the NI Act
date: 2026-12-13
category: Negotiable Instruments Act
---

Article body here...
```
