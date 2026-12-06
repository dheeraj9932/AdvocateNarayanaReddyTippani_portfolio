/* Advocate Tippani Narayana Reddy - Portfolio & Weekly Markdown Blog Engine */

(function () {
  const BCI_STORAGE_KEY = 'tnr_bci_disclaimer_accepted_v1';

  /**
   * 1. Bar Council of India (Rule 36) Compliance Disclaimer Gate
   */
  function initBciDisclaimerModal() {
    const modal = document.getElementById('bci-disclaimer-modal');
    const acceptBtn = document.getElementById('bci-accept-btn');
    const reopenBtn = document.getElementById('reopen-bci-disclaimer');

    if (!modal) return;

    let accepted = false;
    try {
      accepted = localStorage.getItem(BCI_STORAGE_KEY) === 'true';
    } catch (_) {
      accepted = false;
    }

    if (!accepted) {
      modal.classList.remove('hidden');
    }

    if (acceptBtn) {
      acceptBtn.addEventListener('click', function () {
        try {
          localStorage.setItem(BCI_STORAGE_KEY, 'true');
        } catch (_) {}
        modal.classList.add('hidden');
      });
    }

    if (reopenBtn) {
      reopenBtn.addEventListener('click', function (e) {
        e.preventDefault();
        modal.classList.remove('hidden');
      });
    }
  }

  /**
   * 2. Mobile Navigation Drawer
   */
  function initMobileNav() {
    const btn = document.getElementById('mobile-menu-toggle');
    const drawer = document.getElementById('mobile-nav-drawer');
    if (!btn || !drawer) return;

    btn.addEventListener('click', function () {
      const isOpen = drawer.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(isOpen));
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        drawer.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /**
   * 3. Practice Areas Progressive Disclosure & Category Filter
   */
  function initPracticeAreas() {
    const cards = Array.from(document.querySelectorAll('.practice-card'));
    const filterPills = Array.from(document.querySelectorAll('.filter-pill'));
    const expandAllBtn = document.getElementById('toggle-all-practices');

    cards.forEach(function (card) {
      const btn = card.querySelector('.practice-toggle-btn');
      if (!btn) return;
      btn.addEventListener('click', function () {
        const expanded = card.classList.toggle('expanded');
        btn.textContent = expanded ? 'Hide Detailed Scope ▲' : 'View Full Scope ▼';
        btn.setAttribute('aria-expanded', String(expanded));
      });
    });

    filterPills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        const category = pill.getAttribute('data-filter');
        filterPills.forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');

        cards.forEach(function (card) {
          const cardCat = card.getAttribute('data-category') || '';
          if (category === 'all' || cardCat.includes(category)) {
            card.classList.remove('hidden');
          } else {
            card.classList.add('hidden');
          }
        });
      });
    });

    if (expandAllBtn) {
      let allExpanded = false;
      expandAllBtn.addEventListener('click', function () {
        allExpanded = !allExpanded;
        cards.forEach(function (card) {
          card.classList.toggle('expanded', allExpanded);
          const btn = card.querySelector('.practice-toggle-btn');
          if (btn) {
            btn.textContent = allExpanded ? 'Hide Detailed Scope ▲' : 'View Full Scope ▼';
            btn.setAttribute('aria-expanded', String(allExpanded));
          }
        });
        expandAllBtn.textContent = allExpanded ? 'Collapse All Practice Areas' : 'Expand All Practice Areas';
      });
    }
  }

  /**
   * 4. Copy-to-Clipboard Helpers for Contact Section
   */
  function initCopyButtons() {
    document.querySelectorAll('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const value = btn.getAttribute('data-copy');
        const originalText = btn.textContent;
        if (navigator.clipboard && value) {
          navigator.clipboard.writeText(value).then(function () {
            btn.textContent = 'Copied ✓';
            setTimeout(function () {
              btn.textContent = originalText;
            }, 1800);
          });
        }
      });
    });
  }

  /**
   * 5. Lightweight Safe Markdown-to-HTML Renderer
   */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatInlineMarkdown(text) {
    return escapeHtml(text)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`(.+?)`/g, '<code>$1</code>');
  }

  function renderMarkdownToHtml(markdown) {
    if (!markdown) return '';
    // Strip frontmatter if raw markdown is passed directly
    let clean = markdown.replace(/\r\n/g, '\n').trim();
    if (clean.startsWith('---\n')) {
      const endFm = clean.indexOf('\n---\n', 4);
      if (endFm !== -1) {
        clean = clean.slice(endFm + 5).trim();
      }
    }

    const lines = clean.split('\n');
    const htmlParts = [];
    let inList = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      if (!line) {
        if (inList) {
          htmlParts.push('</ul>');
          inList = false;
        }
        continue;
      }

      if (line.startsWith('### ')) {
        if (inList) {
          htmlParts.push('</ul>');
          inList = false;
        }
        htmlParts.push('<h3>' + formatInlineMarkdown(line.slice(4)) + '</h3>');
      } else if (line.startsWith('## ')) {
        if (inList) {
          htmlParts.push('</ul>');
          inList = false;
        }
        htmlParts.push('<h2>' + formatInlineMarkdown(line.slice(3)) + '</h2>');
      } else if (line.startsWith('# ')) {
        if (inList) {
          htmlParts.push('</ul>');
          inList = false;
        }
        htmlParts.push('<h1>' + formatInlineMarkdown(line.slice(2)) + '</h1>');
      } else if (line.startsWith('- ') || line.startsWith('* ')) {
        if (!inList) {
          htmlParts.push('<ul>');
          inList = true;
        }
        htmlParts.push('<li>' + formatInlineMarkdown(line.slice(2)) + '</li>');
      } else {
        if (inList) {
          htmlParts.push('</ul>');
          inList = false;
        }
        htmlParts.push('<p>' + formatInlineMarkdown(line) + '</p>');
      }
    }

    if (inList) {
      htmlParts.push('</ul>');
    }

    return htmlParts.join('\n');
  }

  /**
   * 6. Weekly Markdown Blog Loader (Homepage Preview + Dedicated blog.html)
   * Loads pre-indexed blogs/index.json AND auto-discovers any newly uploaded .md files
   * in the GitHub repository's blogs/ folder.
   */
  function parseClientMarkdownBlog(filename, rawContent) {
    const normalized = String(rawContent || '').replace(/\r\n/g, '\n').trim();
    const slug = filename.replace(/\.md$/i, '');
    const dateMatch = slug.match(/^(\d{4}-\d{2}-\d{2})-(.+)$/);
    const defaultDate = dateMatch ? dateMatch[1] : new Date().toISOString().slice(0, 10);
    const defaultTitle = (dateMatch ? dateMatch[2] : slug)
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());

    const meta = {};
    let body = normalized;

    if (normalized.startsWith('---\n')) {
      const endIdx = normalized.indexOf('\n---\n', 4);
      if (endIdx !== -1) {
        const fmBlock = normalized.slice(4, endIdx);
        body = normalized.slice(endIdx + 5).trim();
        fmBlock.split('\n').forEach(function (line) {
          const colonIdx = line.indexOf(':');
          if (colonIdx !== -1) {
            const key = line.slice(0, colonIdx).trim();
            const val = line
              .slice(colonIdx + 1)
              .trim()
              .replace(/^["']|["']$/g, '');
            meta[key] = val;
          }
        });
      }
    }

    let title = meta.title || '';
    if (!title) {
      const headingMatch = body.match(/^#\s+(.+)$/m);
      if (headingMatch) {
        title = headingMatch[1].trim();
        body = body.replace(/^#\s+.+\n*/, '').trim();
      } else {
        title = defaultTitle;
      }
    }

    let summary = meta.summary || '';
    if (!summary) {
      const blocks = body.split(/\n\s*\n/);
      for (let i = 0; i < blocks.length; i++) {
        const trimmed = blocks[i].trim();
        if (trimmed && !trimmed.startsWith('#') && !trimmed.startsWith('-') && !trimmed.startsWith('*')) {
          summary = trimmed.replace(/[*_`]/g, '').slice(0, 240);
          break;
        }
      }
    }

    const words = body.split(/\s+/).filter(Boolean).length;
    const readingMinutes = Math.max(2, Math.ceil(words / 180));

    return {
      slug: slug,
      file: 'blogs/' + filename,
      title: title,
      date: meta.date || defaultDate,
      category: meta.category || 'Legal Awareness',
      readingTime: readingMinutes + ' min read',
      summary: summary,
      body: body,
    };
  }

  async function loadBlogs() {
    const previewContainer = document.getElementById('home-blog-preview');
    const fullBlogListContainer = document.getElementById('blog-page-list');
    const articleReaderModal = document.getElementById('article-reader-modal');
    const articleReaderContent = document.getElementById('article-reader-content');
    const closeReaderBtn = document.getElementById('close-article-reader');

    if (closeReaderBtn && articleReaderModal) {
      closeReaderBtn.addEventListener('click', function () {
        articleReaderModal.classList.add('hidden');
      });
      articleReaderModal.addEventListener('click', function (e) {
        if (e.target === articleReaderModal) {
          articleReaderModal.classList.add('hidden');
        }
      });
    }

    if (!previewContainer && !fullBlogListContainer) return;

    let articles = [];
    try {
      const response = await fetch('blogs/index.json', { cache: 'no-cache' });
      if (response.ok) {
        articles = await response.json();
      }
    } catch (_) {
      if (Array.isArray(window.FALLBACK_BLOG_INDEX)) {
        articles = window.FALLBACK_BLOG_INDEX.slice();
      }
    }

    if (!articles.length && Array.isArray(window.FALLBACK_BLOG_INDEX)) {
      articles = window.FALLBACK_BLOG_INDEX.slice();
    }

    // Auto-discover any newly uploaded .md files in blogs/ directly from GitHub
    try {
      const ghRes = await fetch(
        'https://api.github.com/repos/dheeraj9932/AdvocateNarayanaReddyTippani/contents/blogs',
        { cache: 'no-cache' }
      );
      if (ghRes.ok) {
        const files = await ghRes.json();
        if (Array.isArray(files)) {
          const existingSlugs = new Set(articles.map((a) => a.slug));
          const mdFiles = files.filter(
            (f) =>
              f &&
              typeof f.name === 'string' &&
              f.name.endsWith('.md') &&
              f.name.toLowerCase() !== 'readme.md' &&
              !existingSlugs.has(f.name.replace(/\.md$/i, ''))
          );
          for (let i = 0; i < mdFiles.length; i++) {
            const mdFile = mdFiles[i];
            const rawRes = await fetch(mdFile.download_url || 'blogs/' + mdFile.name);
            if (rawRes.ok) {
              const rawText = await rawRes.text();
              articles.push(parseClientMarkdownBlog(mdFile.name, rawText));
            }
          }
          articles.sort((a, b) =>
            a.date !== b.date ? b.date.localeCompare(a.date) : b.slug.localeCompare(a.slug)
          );
        }
      }
    } catch (_) {}

    function openArticleModal(article) {
      if (!articleReaderModal || !articleReaderContent) return;
      articleReaderContent.innerHTML = `
        <div class="blog-meta">
          <span class="blog-category">${escapeHtml(article.category)}</span>
          <span>Published: ${escapeHtml(article.date)}</span>
          <span>• ${escapeHtml(article.readingTime || '3 min read')}</span>
        </div>
        <h2>${escapeHtml(article.title)}</h2>
        <div class="markdown-body">${renderMarkdownToHtml(article.body)}</div>
      `;
      articleReaderModal.classList.remove('hidden');
    }

    function createBlogCardHtml(article, index) {
      return `
        <article class="blog-card">
          <div>
            <div class="blog-meta">
              <span class="blog-category">${escapeHtml(article.category)}</span>
              <span>${escapeHtml(article.date)}</span>
              <span>• ${escapeHtml(article.readingTime || '3 min read')}</span>
            </div>
            <h3>${escapeHtml(article.title)}</h3>
            <p>${escapeHtml(article.summary)}</p>
          </div>
          <div>
            <button type="button" class="btn btn-outline btn-sm read-blog-btn" data-blog-idx="${index}">
              Read Full Article →
            </button>
          </div>
        </article>
      `;
    }

    if (previewContainer) {
      const topThree = articles.slice(0, 3);
      previewContainer.innerHTML = topThree.map((a, i) => createBlogCardHtml(a, i)).join('');
      previewContainer.querySelectorAll('.read-blog-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const idx = Number(btn.getAttribute('data-blog-idx'));
          if (articles[idx]) openArticleModal(articles[idx]);
        });
      });
    }

    if (fullBlogListContainer) {
      fullBlogListContainer.innerHTML = articles.map((a, i) => createBlogCardHtml(a, i)).join('');
      fullBlogListContainer.querySelectorAll('.read-blog-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const idx = Number(btn.getAttribute('data-blog-idx'));
          if (articles[idx]) openArticleModal(articles[idx]);
        });
      });

      // Open specific article if ?slug=... is in URL
      const params = new URLSearchParams(window.location.search);
      const slugParam = params.get('slug');
      if (slugParam) {
        const found = articles.find((a) => a.slug === slugParam);
        if (found) openArticleModal(found);
      }
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initBciDisclaimerModal();
    initMobileNav();
    initPracticeAreas();
    initCopyButtons();
    loadBlogs();
  });
})();
