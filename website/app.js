const STORAGE_READ_KEY = 'genai_prep_read_notes_v1';
const STORAGE_THEME_KEY = 'genai_prep_theme_v1';
const STORAGE_TRACK_KEY = 'prep_active_track_v1';

let appData = null;
let activeTrackId = localStorage.getItem(STORAGE_TRACK_KEY) || 'genai';
let currentTrack = null;
let flatNotes = [];
let readSet = new Set(JSON.parse(localStorage.getItem(STORAGE_READ_KEY) || '[]'));

const sidebarNav = document.getElementById('sidebarNav');
const articleContainer = document.getElementById('articleContainer');
const tocNav = document.getElementById('tocNav');
const searchInput = document.getElementById('searchInput');
const readCountText = document.getElementById('readCountText');
const sidebar = document.getElementById('sidebar');
const sidebarBackdrop = document.getElementById('sidebarBackdrop');

function initTheme() {
  const saved = localStorage.getItem(STORAGE_THEME_KEY);
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  setTheme(saved || (prefersDark ? 'dark' : 'light'));
}

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(STORAGE_THEME_KEY, theme);
  document.getElementById('sunIcon').classList.toggle('hidden', theme === 'dark');
  document.getElementById('moonIcon').classList.toggle('hidden', theme === 'light');
}

document.getElementById('themeToggle').addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  setTheme(current === 'dark' ? 'light' : 'dark');
});

// Mobile Drawer
function closeDrawer() {
  sidebar.classList.remove('open');
  sidebarBackdrop.classList.add('hidden');
}

document.getElementById('menuToggle').addEventListener('click', () => {
  sidebar.classList.toggle('open');
  sidebarBackdrop.classList.toggle('hidden');
});
sidebarBackdrop.addEventListener('click', closeDrawer);

// Lightbox
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
document.getElementById('lightboxClose').addEventListener('click', () => lightbox.classList.add('hidden'));
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) lightbox.classList.add('hidden');
});

// Keyboard shortcut Cmd+K / Ctrl+K
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    searchInput.focus();
  }
  if (e.key === 'Escape') {
    lightbox.classList.add('hidden');
    closeDrawer();
  }
});

function updateProgressUI() {
  const populated = flatNotes.filter((n) => n.hasContent);
  const readPopulated = populated.filter((n) => readSet.has(n.id)).length;
  readCountText.textContent = `${readPopulated}/${populated.length} read`;
}

const WEBDEV_MODULE_META = {
  '01-frontend-html-css-js': { category: 'Frontend', title: 'HTML, CSS, JS & TypeScript' },
  '02-frontend-react-and-next-js': { category: 'Frontend', title: 'React & Next.js' },
  '03-backend-node-js-express-and-apis': { category: 'Backend', title: 'Node.js, Express, REST & Auth' },
  '04-backend-databases-and-caching': { category: 'Backend', title: 'SQL, MongoDB & Redis' },
  '05-system-design-fundamentals': { category: 'System Design', title: 'Scalability, Sharding & Case Studies' },
};

function getModuleDisplay(mod) {
  const meta = WEBDEV_MODULE_META[mod.slug];
  if (meta) return meta;
  return { category: null, title: mod.name };
}

let activeWebDevFilter = 'All';

function setActiveTrack(trackId, navigateOverview = false) {
  const found = appData.tracks.find((t) => t.id === trackId) || appData.tracks[0];
  activeTrackId = found.id;
  currentTrack = found;
  flatNotes = currentTrack.modules.flatMap((m) => m.notes);
  localStorage.setItem(STORAGE_TRACK_KEY, activeTrackId);

  document.querySelectorAll('.track-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.track === activeTrackId);
  });

  updateProgressUI();
  if (navigateOverview) {
    if (window.location.hash !== '#/') {
      window.location.hash = '#/';
    } else {
      handleRoute();
    }
  }
}

function renderSidebar(filterText = '', activeId = null) {
  const query = filterText.trim().toLowerCase();
  sidebarNav.innerHTML = '';

  currentTrack.modules.forEach((mod) => {
    const matchingNotes = mod.notes.filter((n) => {
      if (!query) return true;
      return (
        n.title.toLowerCase().includes(query) ||
        mod.name.toLowerCase().includes(query) ||
        (n.hasContent && n.content.toLowerCase().includes(query))
      );
    });

    if (query && matchingNotes.length === 0) return;

    const group = document.createElement('div');
    const containsActive = matchingNotes.some((n) => n.id === activeId);
    const shouldOpen = Boolean(query) || containsActive || (mod.completedCount > 0 && !activeId);
    group.className = `module-group${shouldOpen ? ' open' : ''}`;

    const display = getModuleDisplay(mod);
    const toggle = document.createElement('button');
    toggle.className = 'module-toggle';
    toggle.innerHTML = `
      <span class="module-toggle-title">
        ${display.category ? `<span class="cat-badge cat-${display.category.toLowerCase().replace(/\s+/g, '-')}">${display.category}</span>` : ''}
        <span>${display.title}</span>
      </span>
      <span class="module-meta">
        <span class="module-count ${mod.completedCount > 0 ? 'has-ready' : ''}">
          ${mod.completedCount}/${mod.totalCount}
        </span>
        <svg class="chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <polyline points="9 18 15 12 9 6"></polyline>
        </svg>
      </span>
    `;
    toggle.addEventListener('click', () => group.classList.toggle('open'));

    const list = document.createElement('div');
    list.className = 'module-list';

    matchingNotes.forEach((note) => {
      const a = document.createElement('a');
      a.href = `#/note/${encodeURIComponent(note.id)}`;
      a.className = `note-link${note.id === activeId ? ' active' : ''}${!note.hasContent ? ' empty' : ''}`;
      const isDone = readSet.has(note.id);
      const dotClass = isDone ? 'done' : note.hasContent ? 'ready' : '';
      a.innerHTML = `
        <span>${note.title}</span>
        <span class="status-dot ${dotClass}" title="${isDone ? 'Read' : note.hasContent ? 'Ready' : 'Coming soon'}"></span>
      `;
      a.addEventListener('click', closeDrawer);
      list.appendChild(a);
    });

    group.appendChild(toggle);
    group.appendChild(list);
    sidebarNav.appendChild(group);
  });
}

function renderOverview() {
  document.getElementById('overviewBtn').classList.add('active');
  tocNav.innerHTML = '';

  const populated = flatNotes.filter((n) => n.hasContent);
  const firstUnread = populated.find((n) => !readSet.has(n.id)) || populated[0];

  const renderModuleCard = (mod) => {
    const display = getModuleDisplay(mod);
    const readInMod = mod.notes.filter((n) => n.hasContent && readSet.has(n.id)).length;
    const pct = mod.totalCount > 0 ? Math.round((readInMod / mod.totalCount) * 100) : 0;
    const readyLinks = mod.notes
      .filter((n) => n.hasContent)
      .map((n) => {
        const done = readSet.has(n.id);
        return `<a class="card-note-link ${done ? 'is-read' : ''}" href="#/note/${encodeURIComponent(n.id)}">
          <span class="card-note-dot ${done ? 'done' : ''}"></span>
          <span>${n.title}</span>
        </a>`;
      })
      .join('');

    return `
      <div class="module-card">
        <div class="module-card-top">
          <div class="module-card-title">${display.title}</div>
          ${display.category ? `<span class="cat-badge cat-${display.category.toLowerCase().replace(/\s+/g, '-')}">${display.category}</span>` : ''}
        </div>
        <div class="module-card-stats">
          <span>${mod.completedCount}/${mod.totalCount} notes</span>
          <span>${readInMod} read (${pct}%)</span>
        </div>
        <div class="mini-progress"><div class="mini-progress-fill" style="width:${pct}%"></div></div>
        <div class="module-card-links">
          ${readyLinks || '<span style="color:var(--text-faint);font-size:0.8rem;">Upcoming module</span>'}
        </div>
      </div>
    `;
  };

  let modulesSectionHtml = '';
  if (activeTrackId === 'webdev') {
    const sections = ['Frontend', 'Backend', 'System Design'];
    const filterTabs = ['All', ...sections]
      .map(
        (tab) => `
        <button type="button" class="filter-chip ${activeWebDevFilter === tab ? 'active' : ''}" data-filter="${tab}">
          ${tab}
        </button>`
      )
      .join('');

    const visibleSections = activeWebDevFilter === 'All' ? sections : [activeWebDevFilter];
    modulesSectionHtml =
      `<div class="filter-bar" role="tablist" aria-label="Filter Web Dev sections">${filterTabs}</div>` +
      visibleSections
        .map((sec) => {
          const mods = currentTrack.modules.filter((m) => getModuleDisplay(m).category === sec);
          if (mods.length === 0) return '';
          return `
            <div class="track-section">
              <h2 class="track-section-heading">${sec}</h2>
              <div class="module-grid">${mods.map(renderModuleCard).join('')}</div>
            </div>
          `;
        })
        .join('');
  } else {
    modulesSectionHtml = `<div class="module-grid">${currentTrack.modules.map(renderModuleCard).join('')}</div>`;
  }

  const trackCardsHtml = appData.tracks
    .map((t) => {
      const isActive = t.id === activeTrackId;
      const trackNotes = t.modules.flatMap((m) => m.notes).filter((n) => n.hasContent);
      const trackRead = trackNotes.filter((n) => readSet.has(n.id)).length;
      const trackPct = trackNotes.length > 0 ? Math.round((trackRead / trackNotes.length) * 100) : 0;
      const badgeLabel = t.id === 'genai' ? 'AI' : 'WEB';
      const subtitle =
        t.id === 'genai'
          ? 'LLMs · Transformers · RAG · LangChain · LangGraph · Agents · MCP · Security'
          : 'Frontend (HTML/CSS/JS, React, Next.js) · Backend (Node/Express, SQL/Mongo/Redis) · System Design';
      return `
        <button type="button" class="track-select-card track-${t.id} ${isActive ? 'active' : ''}" data-track="${t.id}">
          <div class="track-select-head">
            <span class="track-select-pill">${badgeLabel}</span>
            <span class="track-select-badge">${isActive ? 'Active ✓' : 'Switch →'}</span>
          </div>
          <div class="track-select-title">${t.title}</div>
          <div class="track-select-desc">${subtitle}</div>
          <div class="mini-progress"><div class="mini-progress-fill" style="width:${trackPct}%"></div></div>
          <div class="track-select-stats">${t.stats.completedNotes} notes · ${trackRead} read (${trackPct}%)</div>
        </button>
      `;
    })
    .join('');

  articleContainer.innerHTML = `
    <div class="track-cards-grid" aria-label="Choose Study Track">${trackCardsHtml}</div>
    <div class="hero-card">
      <h1>${currentTrack.title}</h1>
      <p>
        ${currentTrack.description} Currently <strong>${currentTrack.stats.completedNotes}</strong> of
        <strong>${currentTrack.stats.totalNotes}</strong> topics are ready across <strong>${currentTrack.stats.totalModules}</strong> modules.
      </p>
      <div class="hero-actions">
        ${
          firstUnread
            ? `<a class="primary-btn" href="#/note/${encodeURIComponent(firstUnread.id)}">
                 Continue Reading: ${firstUnread.title}
               </a>`
            : ''
        }
      </div>
    </div>
    ${modulesSectionHtml}
  `;

  articleContainer.querySelectorAll('.track-select-card').forEach((btn) => {
    btn.addEventListener('click', () => setActiveTrack(btn.dataset.track, true));
  });

  articleContainer.querySelectorAll('.filter-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeWebDevFilter = btn.dataset.filter;
      renderOverview();
    });
  });
}

function protectMathBlocks(markdown) {
  const mathBlocks = [];
  const placeholder = (idx) => `@@MATH_BLOCK_${idx}@@`;

  // Protect $$...$$ display math first, then $...$ inline math
  let protectedMd = markdown.replace(/\$\$([\s\S]+?)\$\$/g, (match) => {
    const idx = mathBlocks.length;
    mathBlocks.push(match);
    return placeholder(idx);
  });

  protectedMd = protectedMd.replace(/(?<!\\)\$([^\n$]+?)\$/g, (match) => {
    const idx = mathBlocks.length;
    mathBlocks.push(match);
    return placeholder(idx);
  });

  return { protectedMd, mathBlocks };
}

function restoreMathBlocks(html, mathBlocks) {
  return html.replace(/@@MATH_BLOCK_(\d+)@@/g, (_, idx) => mathBlocks[Number(idx)] || '');
}

function renderNote(noteId) {
  document.getElementById('overviewBtn').classList.remove('active');
  const noteIdx = flatNotes.findIndex((n) => n.id === noteId);
  if (noteIdx === -1) {
    renderOverview();
    return;
  }

  const note = flatNotes[noteIdx];
  const prevNote = noteIdx > 0 ? flatNotes[noteIdx - 1] : null;
  const nextNote = noteIdx < flatNotes.length - 1 ? flatNotes[noteIdx + 1] : null;
  const isRead = readSet.has(note.id);

  const pagerHtml = `
    <div class="pager">
      ${
        prevNote
          ? `<a class="pager-card prev" href="#/note/${encodeURIComponent(prevNote.id)}">
               <span class="pager-label">← Previous</span>
               <span class="pager-title">${prevNote.title}</span>
             </a>`
          : '<div></div>'
      }
      ${
        nextNote
          ? `<a class="pager-card next" href="#/note/${encodeURIComponent(nextNote.id)}">
               <span class="pager-label">Next →</span>
               <span class="pager-title">${nextNote.title}</span>
             </a>`
          : '<div></div>'
      }
    </div>
  `;

  if (!note.hasContent) {
    tocNav.innerHTML = '';
    articleContainer.innerHTML = `
      <div class="article-meta-bar">
        <span class="breadcrumb">${note.module} / ${note.title}</span>
      </div>
      <div class="empty-note-card">
        <h2>${note.title}</h2>
        <p style="color:var(--text-muted)">This topic note hasn't been written yet. Keep studying through the completed modules or add content to this Markdown file and rebuild!</p>
      </div>
      ${pagerHtml}
    `;
    return;
  }

  const { protectedMd, mathBlocks } = protectMathBlocks(note.content);
  let renderedHtml = window.marked.parse(protectedMd, { gfm: true, breaks: false });
  renderedHtml = restoreMathBlocks(renderedHtml, mathBlocks);

  articleContainer.innerHTML = `
    <div class="article-meta-bar">
      <span class="breadcrumb">${note.module} / ${note.title}</span>
      <div class="meta-actions">
        <div class="view-mode-group" role="group" aria-label="Note view mode">
          <button type="button" class="view-mode-btn active" data-mode="all">All</button>
          <button type="button" class="view-mode-btn" data-mode="theory">Theory</button>
          <button type="button" class="view-mode-btn" data-mode="code">Code</button>
        </div>
        <span class="reading-time">⏱ ${note.readingMinutes} min read</span>
        <button id="markReadBtn" class="mark-read-btn ${isRead ? 'completed' : ''}">
          ${isRead ? '✓ Marked as Read' : 'Mark as Read'}
        </button>
      </div>
    </div>
    <article class="markdown-body" id="markdownBody">${renderedHtml}</article>
    ${pagerHtml}
  `;

  // Mark as read toggle
  document.getElementById('markReadBtn').addEventListener('click', () => {
    if (readSet.has(note.id)) {
      readSet.delete(note.id);
    } else {
      readSet.add(note.id);
    }
    localStorage.setItem(STORAGE_READ_KEY, JSON.stringify([...readSet]));
    updateProgressUI();
    renderSidebar(searchInput.value, note.id);
    renderNote(note.id);
  });

  const mdBody = document.getElementById('markdownBody');

  // View Mode Toggle (All / Theory / Code)
  const modeButtons = document.querySelectorAll('.view-mode-btn');
  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.mode;
      modeButtons.forEach((b) => b.classList.toggle('active', b === btn));
      mdBody.classList.remove('mode-theory', 'mode-code');
      if (mode === 'theory') mdBody.classList.add('mode-theory');
      if (mode === 'code') mdBody.classList.add('mode-code');
    });
  });

  // Render LaTeX math with KaTeX
  if (window.renderMathInElement) {
    window.renderMathInElement(mdBody, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false },
      ],
      throwOnError: false,
    });
  }

  // Syntax highlight + copy button on code blocks
  mdBody.querySelectorAll('pre').forEach((pre) => {
    const code = pre.querySelector('code');
    if (code && window.hljs) {
      window.hljs.highlightElement(code);
    }
    const wrapper = document.createElement('div');
    wrapper.className = 'code-wrapper';
    pre.parentNode.insertBefore(wrapper, pre);
    wrapper.appendChild(pre);

    const btn = document.createElement('button');
    btn.className = 'copy-code-btn';
    btn.textContent = 'Copy';
    btn.addEventListener('click', async () => {
      await navigator.clipboard.writeText(code ? code.innerText : pre.innerText);
      btn.textContent = 'Copied!';
      setTimeout(() => (btn.textContent = 'Copy'), 1500);
    });
    wrapper.appendChild(btn);
  });

  // Image / SVG click-to-zoom lightbox
  mdBody.querySelectorAll('img').forEach((img) => {
    img.addEventListener('click', () => {
      lightboxImg.src = img.src;
      lightbox.classList.remove('hidden');
    });
  });

  // Transform GitHub-style [!IMPORTANT], [!TIP], [!WARNING], [!NOTE] blockquotes into callout cards
  mdBody.querySelectorAll('blockquote').forEach((bq) => {
    const firstP = bq.querySelector('p');
    if (!firstP) return;
    const match = firstP.innerHTML.match(/^\[!(IMPORTANT|TIP|WARNING|NOTE|CAUTION)\]\s*(<br\s*\/?>|\n)?/i);
    if (match) {
      const kind = match[1].toLowerCase();
      firstP.innerHTML = firstP.innerHTML.slice(match[0].length);
      bq.classList.add('callout', `callout-${kind}`);
      const label = document.createElement('div');
      label.className = 'callout-title';
      const icons = { important: '⚡ Important', tip: '💡 Tip', warning: '⚠️ Warning', note: '📝 Note', caution: '🚨 Caution' };
      label.textContent = icons[kind] || kind.toUpperCase();
      bq.insertBefore(label, bq.firstChild);
    }
  });

  // Build Right Table of Contents
  buildTOC(mdBody);
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function buildTOC(container) {
  tocNav.innerHTML = '';
  const headings = container.querySelectorAll('h2, h3');
  headings.forEach((h, index) => {
    if (!h.id) {
      h.id = `sec-${index}-${h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    }
    const a = document.createElement('a');
    a.href = `#${h.id}`;
    a.textContent = h.textContent;
    a.className = h.tagName === 'H3' ? 'toc-h3' : 'toc-h2';
    a.addEventListener('click', (e) => {
      e.preventDefault();
      h.scrollIntoView({ behavior: 'smooth' });
    });
    tocNav.appendChild(a);
  });
}

function handleRoute() {
  const hash = window.location.hash || '#/';
  if (hash.startsWith('#/note/')) {
    let noteId = decodeURIComponent(hash.slice('#/note/'.length));
    // Auto-switch track if deep-linking into another track (or legacy non-prefixed GenAI ID)
    let targetTrack = appData.tracks.find((t) =>
      t.modules.some((m) => m.notes.some((n) => n.id === noteId))
    );
    if (!targetTrack) {
      const prefixed = `genai/${noteId}`;
      targetTrack = appData.tracks.find((t) =>
        t.modules.some((m) => m.notes.some((n) => n.id === prefixed))
      );
      if (targetTrack) noteId = prefixed;
    }
    if (targetTrack && targetTrack.id !== activeTrackId) {
      setActiveTrack(targetTrack.id, false);
    }
    renderSidebar(searchInput.value, noteId);
    renderNote(noteId);
  } else {
    renderSidebar(searchInput.value, null);
    renderOverview();
  }
}

document.querySelectorAll('#sidebarTrackSwitcher .track-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    setActiveTrack(btn.dataset.track, true);
    closeDrawer();
  });
});

document.getElementById('overviewBtn').addEventListener('click', () => {
  window.location.hash = '#/';
  closeDrawer();
});

searchInput.addEventListener('input', () => {
  const hash = window.location.hash || '#/';
  const activeId = hash.startsWith('#/note/') ? decodeURIComponent(hash.slice('#/note/'.length)) : null;
  renderSidebar(searchInput.value, activeId);
});

async function bootstrap() {
  initTheme();
  const res = await fetch('./data/notes.json');
  appData = await res.json();
  setActiveTrack(activeTrackId, false);
  window.addEventListener('hashchange', handleRoute);
  handleRoute();
}

bootstrap();
