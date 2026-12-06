#!/usr/bin/env node
const fs = require('node:fs');
const path = require('node:path');

/**
 * Parse a Markdown blog file into structured metadata + body.
 * Supports optional YAML frontmatter (`--- ... ---`) OR plain Markdown starting with `# Heading`.
 */
function parseMarkdownBlog(filename, rawContent) {
  const normalized = rawContent.replace(/\r\n/g, '\n').trim();
  const slug = path.basename(filename, '.md');

  // Extract date prefix from filename if present (YYYY-MM-DD-...)
  const filenameDateMatch = slug.match(/^(\d{4}-\d{2}-\d{2})-(.+)$/);
  let defaultDate = filenameDateMatch ? filenameDateMatch[1] : new Date().toISOString().slice(0, 10);
  let defaultTitle = (filenameDateMatch ? filenameDateMatch[2] : slug)
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

  let meta = {};
  let body = normalized;

  if (normalized.startsWith('---\n')) {
    const endIdx = normalized.indexOf('\n---\n', 4);
    if (endIdx !== -1) {
      const fmBlock = normalized.slice(4, endIdx);
      body = normalized.slice(endIdx + 5).trim();
      for (const line of fmBlock.split('\n')) {
        const colonIdx = line.indexOf(':');
        if (colonIdx !== -1) {
          const key = line.slice(0, colonIdx).trim();
          const val = line
            .slice(colonIdx + 1)
            .trim()
            .replace(/^["']|["']$/g, '');
          meta[key] = val;
        }
      }
    }
  }

  // If no title in frontmatter, check first `# Heading`
  let title = meta.title || '';
  if (!title) {
    const headingMatch = body.match(/^#\s+(.+)$/m);
    if (headingMatch) {
      title = headingMatch[1].trim();
      // Remove the first top-level heading from body so it isn't rendered twice
      body = body.replace(/^#\s+.+\n*/, '').trim();
    } else {
      title = defaultTitle;
    }
  }

  const date = meta.date || defaultDate;
  const category = meta.category || 'Legal Awareness';

  // Extract first non-heading, non-list paragraph as summary if not provided
  let summary = meta.summary || '';
  if (!summary) {
    const blocks = body.split(/\n\s*\n/);
    for (const block of blocks) {
      const trimmed = block.trim();
      if (trimmed && !trimmed.startsWith('#') && !trimmed.startsWith('-') && !trimmed.startsWith('*')) {
        summary = trimmed.replace(/[*_`]/g, '').slice(0, 240);
        break;
      }
    }
  }

  const wordCount = body.split(/\s+/).filter(Boolean).length;
  const readingMinutes = Math.max(2, Math.ceil(wordCount / 180));

  return {
    slug,
    file: `blogs/${path.basename(filename)}`,
    title,
    date,
    category,
    readingTime: `${readingMinutes} min read`,
    summary,
    body,
  };
}

/**
 * Scan a directory of `.md` files, build sorted metadata array, and write `index.json`.
 */
function buildBlogsIndex(blogsDir) {
  if (!fs.existsSync(blogsDir)) {
    fs.mkdirSync(blogsDir, { recursive: true });
  }

  const files = fs
    .readdirSync(blogsDir)
    .filter((f) => f.endsWith('.md') && f.toLowerCase() !== 'readme.md');

  const items = files.map((file) => {
    const raw = fs.readFileSync(path.join(blogsDir, file), 'utf8');
    return parseMarkdownBlog(file, raw);
  });

  // Sort newest first by date, then filename descending
  items.sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return b.slug.localeCompare(a.slug);
  });

  const jsonString = JSON.stringify(items, null, 2);
  fs.writeFileSync(path.join(blogsDir, 'index.json'), jsonString + '\n', 'utf8');
  fs.writeFileSync(
    path.join(blogsDir, 'index.js'),
    'window.FALLBACK_BLOG_INDEX = ' + jsonString + ';\n',
    'utf8'
  );
  return items;
}

if (require.main === module) {
  const defaultDir = path.resolve(__dirname, '..', 'blogs');
  const items = buildBlogsIndex(defaultDir);
  console.log(`Updated blogs/index.json with ${items.length} article(s).`);
}

module.exports = {
  parseMarkdownBlog,
  buildBlogsIndex,
};
