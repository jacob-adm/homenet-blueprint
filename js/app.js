/**
 * Homenet Master Blueprint - Interactive Client Engine
 */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initMenu();
  initClipboardEngine();
  initDiagramShowcase();
  initFSMSimulator();
  initSearchModal();
  initCommandTableFilter();
  initLiveTicker();
});

/* ==========================================================================
   0. Theme and menu, shared by every page
   ========================================================================== */
function initTheme() {
  const root = document.documentElement;
  const button = document.getElementById('theme-toggle');
  if (!button) return;
  const label = () => { button.textContent = root.getAttribute('data-theme') === 'light' ? 'Dark theme' : 'Light theme'; };
  label();
  button.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('homenet-site-theme', next); } catch (e) { /* private window: not remembered */ }
    label();
  });
}

/* Marks the menu link of the section being read */
function initMenu() {
  const links = [...document.querySelectorAll('.hud-menu a[href^="#"]')];
  const sections = links.map(link => document.querySelector(link.getAttribute('href')));
  if (!links.length) return;
  const mark = () => {
    const line = window.innerHeight * 0.3;
    let current = -1;
    sections.forEach((section, i) => { if (section && section.getBoundingClientRect().top <= line) current = i; });
    links.forEach((link, i) => i === current ? link.setAttribute('aria-current', 'true') : link.removeAttribute('aria-current'));
  };
  mark();
  window.addEventListener('scroll', mark, { passive: true });
}

/* ==========================================================================
   1. Universal Clipboard Engine & Toasts
   ========================================================================== */
function initClipboardEngine() {
  document.querySelectorAll('[data-copy-target]').forEach(button => {
    button.addEventListener('click', () => {
      const targetId = button.getAttribute('data-copy-target');
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;

      const textToCopy = targetEl.innerText || targetEl.textContent;
      copyToClipboard(textToCopy, button);
    });
  });

  document.querySelectorAll('[data-copy-text]').forEach(button => {
    button.addEventListener('click', () => {
      const textToCopy = button.getAttribute('data-copy-text');
      copyToClipboard(textToCopy, button);
    });
  });
}

function copyToClipboard(text, buttonEl) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => {
      onCopySuccess(buttonEl);
    }).catch(() => {
      fallbackCopy(text, buttonEl);
    });
  } else {
    fallbackCopy(text, buttonEl);
  }
}

function fallbackCopy(text, buttonEl) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand('copy');
    onCopySuccess(buttonEl);
  } catch (err) {
    showToast('Failed to copy', 'error');
  }
  document.body.removeChild(textarea);
}

function onCopySuccess(buttonEl) {
  const originalHtml = buttonEl.innerHTML;
  buttonEl.classList.add('copied');
  buttonEl.innerHTML = `✓ Copied!`;
  
  const label = buttonEl.getAttribute('data-label') || 'Code copied to clipboard!';
  showToast(label, 'success');

  setTimeout(() => {
    buttonEl.classList.remove('copied');
    buttonEl.innerHTML = originalHtml;
  }, 2000);
}

function showToast(message, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <span style="color: ${type === 'success' ? 'var(--emerald)' : 'var(--rose)'}; font-weight: bold;">
      ${type === 'success' ? '✓' : '⚠'}
    </span>
    <span>${message}</span>
  `;

  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

/* ==========================================================================
   2. Interactive Architecture Diagram Showcase
   ========================================================================== */
const DIAGRAM_DATA = {
  'module-map': {
    title: 'Standard Library Module Topology & CLI Map',
    src: 'diagrams/module-map.svg',
    sectionId: 'section-1',
    description: 'Visual map of the 39-subcommand argparse CLI router, the core engines, the enforced controls, reports and ticket worktrees, foundation modules, and rendered ChatOps automation scripts.'
  },
  'overlay': {
    title: 'Multi-Tool Overlay Architecture & Vendor Adapters',
    src: 'diagrams/overlay-architecture.svg',
    sectionId: 'section-2',
    description: 'Workstation overlay drawer isolation (~/.homenet/overlays/), directory router vs doctrine separation (<120 lines), and native adapters.'
  },
  'commit-pipeline': {
    title: 'Deterministic Git Dual-Hook Verification Pipeline',
    src: 'diagrams/commit-pipeline.svg',
    sectionId: 'section-3',
    description: 'Pre-commit 4-stage sequential gates (Lock -> Mode 120000 Leakscan -> 21-Point Audit -> Tests), then the pre-push checks: lock, tests, audit.'
  },
  'lockfile': {
    title: 'PromptOps Lockfile Engine & Lock Signing',
    src: 'diagrams/lockfile-signing.svg',
    sectionId: 'section-4',
    description: 'PromptOps manifest hashing, SSH or root-held HMAC lock signatures, and deterministic verification states.'
  },
  'evolver': {
    title: 'Evolver Loop: Find, Work, Check, Learn',
    src: 'diagrams/evolver-dual-loop.svg',
    sectionId: 'section-5',
    description: 'Outer fleet sensing loop, inner TDD convergence loop, 7-state StateGraph FSM with regression rollback, and Dual-Approval gate.'
  },
  'hud': {
    title: 'Command HUD: Request Path, Routes & Engines',
    src: 'diagrams/command-hud.svg',
    sectionId: 'section-6',
    description: 'Loopback-only server, three request gates (ApiAuth headers 403, launch token 401, POST CSRF 403), every API route, and the engines each route calls, with the Repositories and Jobs reports.'
  },
  'controls': {
    title: 'Enforced Controls: Tool Guard, Refusal Ledger & Merge Approval',
    src: 'diagrams/enforced-controls.svg',
    sectionId: 'section-controls',
    description: 'The checks before each agent tool call (signed rules, fleet mode, lane, guard rules), the hash-chained refusal ledger, the merge approval path, and what only the SysOp can do.'
  }
};

function initDiagramShowcase() {
  const tabs = document.querySelectorAll('.diagram-tab');
  const imgEl = document.getElementById('active-diagram-img');
  const titleEl = document.getElementById('diagram-title');
  const descEl = document.getElementById('diagram-desc');
  const jumpBtn = document.getElementById('diagram-jump-btn');

  if (!imgEl) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const key = tab.getAttribute('data-diagram');
      const data = DIAGRAM_DATA[key];
      if (!data) return;

      imgEl.src = data.src;
      imgEl.alt = data.title;
      if (titleEl) titleEl.textContent = data.title;
      if (descEl) descEl.textContent = data.description;
      if (jumpBtn) {
        jumpBtn.setAttribute('href', `#${data.sectionId}`);
      }
    });
  });
}

/* ==========================================================================
   3. StateGraph FSM Interactive Simulator
   ========================================================================== */
const FSM_STATES = {
  'IDLE': {
    label: 'IDLE',
    predicate: 'Initial standby state.',
    next: 'GROUNDED',
    rule: 'Trigger: Candidate work item or opportunity identified.'
  },
  'GROUNDED': {
    label: 'GROUNDED',
    predicate: 'Valid ticket key: Jira-style PROJ-12 or the plain number Redmine and Azure DevOps use (^(?:[A-Z][A-Z0-9]+-\\d+|\\d+)$)',
    next: 'BRANCHED',
    rule: 'Enforces Ticket-First Mandate: User story + Gherkin AAA criteria + Phase 1 comment.'
  },
  'BRANCHED': {
    label: 'BRANCHED',
    predicate: 'Active git feature branch exists in ephemeral worktree.',
    next: 'PATCHED',
    rule: 'Spawns ~/.homenet/worktrees/<branch> stripped of sensitive host environment credentials.'
  },
  'PATCHED': {
    label: 'PATCHED',
    predicate: 'Staged diff <= 200 lines (Karpathy Rule of 50).',
    next: 'VERIFIED',
    rule: 'Maker agent generates surgical patch. ASTContextSlicer enforced to <=60 lines.'
  },
  'VERIFIED': {
    label: 'VERIFIED',
    predicate: 'Full test suite exit code == 0, no audit gap that the base branch does not already have, and no leaks.',
    next: 'PR_SUBMITTED',
    rule: 'CheckerNode independently runs tests outside sandbox and mints cryptographic TestReceipt.'
  },
  'PR_SUBMITTED': {
    label: 'PR_SUBMITTED',
    predicate: 'PR opened on the repo forge (Gitea, GitHub or Bitbucket) with Dual-Approval Gate checklist.',
    next: 'IDLE',
    rule: 'Awaiting Approver 1 (Automated) + Approver 2 (Human Operator). The human SysOp merges after replying approve.'
  },
  'ROLLBACK': {
    label: 'ROLLBACK',
    predicate: 'Triggered on error increase F(t+1) >= F(t) or 2-cycle hash thrashing.',
    next: 'IDLE',
    rule: 'Executes git checkout -- . restoring pristine state cleanly.'
  }
};

function initFSMSimulator() {
  const nodes = document.querySelectorAll('.fsm-node');
  const detailsEl = document.getElementById('fsm-state-details');
  if (!detailsEl) return;

  nodes.forEach(node => {
    node.addEventListener('click', () => {
      nodes.forEach(n => n.classList.remove('active'));
      node.classList.add('active');

      const stateKey = node.getAttribute('data-state');
      const state = FSM_STATES[stateKey];
      if (!state) return;

      detailsEl.innerHTML = `
        <div style="font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
          State: <span style="color: var(--primary-light); font-family: var(--font-mono);">${state.label}</span>
        </div>
        <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.25rem;">
          <strong style="color: var(--cyan);">Gate Predicate:</strong> ${state.predicate}
        </div>
        <div style="font-size: 0.82rem; color: var(--text-dim);">
          <strong style="color: var(--emerald);">Operational Contract:</strong> ${state.rule}
        </div>
      `;
    });
  });
}

/* ==========================================================================
   4. Quick Search / Command Jump Modal
   ========================================================================== */
function initSearchModal() {
  const modal = document.getElementById('search-modal');
  const openBtn = document.getElementById('search-btn');
  const closeBtn = document.getElementById('search-close-btn');
  const input = document.getElementById('search-input');
  const resultsContainer = document.getElementById('search-results');

  if (!modal || !input) return;

  function openSearch() {
    modal.classList.add('open');
    input.value = '';
    input.focus();
    renderSearchResults('');
  }

  function closeSearch() {
    modal.classList.remove('open');
  }

  if (openBtn) openBtn.addEventListener('click', openSearch);
  if (closeBtn) closeBtn.addEventListener('click', closeSearch);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeSearch();
  });

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      modal.classList.contains('open') ? closeSearch() : openSearch();
    } else if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
      e.preventDefault();
      openSearch();
    } else if (e.key === 'Escape' && modal.classList.contains('open')) {
      closeSearch();
    }
  });

  input.addEventListener('input', (e) => {
    renderSearchResults(e.target.value.toLowerCase().trim());
  });

  const SEARCH_ITEMS = [
    { label: 'homenet inject', desc: 'Injects context harness in overlay mode', target: '#section-1' },
    { label: 'homenet clean', desc: 'Surgically unbinds pointers & symlinks', target: '#section-1' },
    { label: 'homenet lock', desc: 'Generates homenet.lock; signs with an SSH key or the HMAC authority', target: '#section-4' },
    { label: 'homenet verify', desc: 'Evaluates lockfile integrity & drift', target: '#section-4' },
    { label: 'homenet audit', desc: 'Runs 21-point dual compliance audit', target: '#section-3' },
    { label: 'homenet audit --usage', desc: 'What each part did in a period', target: '#section-controls' },
    { label: 'homenet fleet skills', desc: 'Which repositories lack the current skills', target: '#section-controls' },
    { label: 'HUD tabs and reports', desc: 'Workspaces, Health, Repositories, Jobs', target: '#section-6' },
    { label: 'homenet test', desc: 'Executes tests and mints 24h test receipt', target: '#section-3' },
    { label: 'homenet dashboard', desc: 'Starts loopback Command HUD (127.0.0.1)', target: '#section-6' },
    { label: 'homenet evolve', desc: 'Findings to tickets, gated agent work, checked PRs, learned rules', target: '#section-5' },
    { label: 'Manifest Digest Formula', desc: 'Alphabetical SHA-256 concatenation', target: '#section-4' },
    { label: 'Canonical Serialization', desc: 'json.dumps with zero-whitespace separators', target: '#section-4' },
    { label: 'Master Turnkey AI Prompt', desc: 'Single prompt to build complete Homenet', target: '#section-8' },
    { label: 'Canonical README.md', desc: 'Production documentation template', target: '#section-7' }
  ];

  function renderSearchResults(query) {
    if (!resultsContainer) return;
    const filtered = query === '' 
      ? SEARCH_ITEMS.slice(0, 6) 
      : SEARCH_ITEMS.filter(item => item.label.toLowerCase().includes(query) || item.desc.toLowerCase().includes(query));

    if (filtered.length === 0) {
      resultsContainer.innerHTML = `<div style="padding: 1rem; color: var(--text-dim); text-align: center;">No matches found</div>`;
      return;
    }

    resultsContainer.innerHTML = filtered.map((item, idx) => `
      <a href="${item.target}" class="search-item ${idx === 0 ? 'selected' : ''}" onclick="document.getElementById('search-modal').classList.remove('open')">
        <div>
          <div style="font-weight: 600; color: var(--text-main); font-family: var(--font-mono); font-size: 0.88rem;">${item.label}</div>
          <div style="font-size: 0.78rem; color: var(--text-dim);">${item.desc}</div>
        </div>
        <span style="font-size: 0.75rem; color: var(--cyan);">Jump →</span>
      </a>
    `).join('');
  }
}

/* ==========================================================================
   5. Interactive CLI Subcommand Filter
   ========================================================================== */
function initCommandTableFilter() {
  const searchInput = document.getElementById('table-search-input');
  const tableRows = document.querySelectorAll('#cli-table tbody tr');

  if (!searchInput || !tableRows.length) return;

  searchInput.addEventListener('input', (e) => {
    const val = e.target.value.toLowerCase().trim();
    tableRows.forEach(row => {
      const text = row.innerText.toLowerCase();
      row.style.display = text.includes(val) ? '' : 'none';
    });
  });
}

/* ==========================================================================
   6. Live Simulated Telemetry Stream (Section 6 Demo)
   ========================================================================== */
function initLiveTicker() {
  const tickerEl = document.getElementById('sse-live-feed');
  if (!tickerEl) return;

  const sampleEvents = [
    'EVENT [audit]: Repository /workspace score=100% (21/21 invariants passed)',
    'EVENT [lock]: PromptOps digest sha256:ce7c20... valid, signature OK',
    'EVENT [test]: Suite verified in 23.3s (459/459 passed, 4 live tests opt-in)',
    'EVENT [git]: Staged index scanned (0 outward symlinks, 0 secret leaks)',
    'EVENT [receipt]: Fresh test receipt minted (commit SHA 232e46a)',
    'EVENT [fleet]: 5 repositories synchronized with active workstation doctrine'
  ];

  let idx = 0;
  setInterval(() => {
    const item = document.createElement('div');
    item.style.fontSize = '0.78rem';
    item.style.fontFamily = 'var(--font-mono)';
    item.style.color = 'var(--emerald)';
    item.style.marginBottom = '0.25rem';
    item.textContent = `> ${sampleEvents[idx % sampleEvents.length]}`;
    
    tickerEl.appendChild(item);
    if (tickerEl.children.length > 5) {
      tickerEl.removeChild(tickerEl.children[0]);
    }
    idx++;
  }, 3000);
}
