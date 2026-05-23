// ── App Controller ────────────────────────────────────────────────────────────
// Wires DOM events → Store → UI. Zero business logic here.

import { Store } from './api/store.js';
import { UI }    from './components/ui.js';
import { isSortKey } from './types/index.js';
import type { SortKey, ViewState } from './types/index.js';

// ── View state (persisted across refreshes) ───────────────────────────────────

const rawSort  = Store.getStoredSortKey();
const viewState: ViewState = {
  sort:  isSortKey(rawSort) ? rawSort : 'newest',
  query: '',
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function getFilteredLinks() {
  let links = Store.getAll();

  if (viewState.query) {
    const q = viewState.query.toLowerCase();
    links = links.filter(l =>
      l.originalUrl.toLowerCase().includes(q) ||
      l.shortCode.toLowerCase().includes(q)
    );
  }

  const sort: SortKey = viewState.sort;
  switch (sort) {
    case 'most-clicked':   links.sort((a, b) => b.clicks - a.clicks);                               break;
    case 'least-clicked':  links.sort((a, b) => a.clicks - b.clicks);                               break;
    case 'oldest':         links.sort((a, b) => a.createdAt.localeCompare(b.createdAt));             break;
    case 'newest':         links.sort((a, b) => b.createdAt.localeCompare(a.createdAt));             break;
  }

  return links;
}

function refresh(): void {
  UI.renderStats(Store.getAnalytics());
  UI.renderLinkList(getFilteredLinks());
  UI.renderSortState(viewState.sort);
}

// ── Event handlers ────────────────────────────────────────────────────────────

function handleSubmit(e: Event): void {
  e.preventDefault();
  const urlInput  = document.getElementById('url-input')         as HTMLInputElement;
  const codeInput = document.getElementById('custom-code-input') as HTMLInputElement;

  const result = Store.create({
    url:        urlInput.value.trim(),
    customCode: codeInput.value.trim() || undefined,
  });

  if (!result.success) {
    UI.showError(result.error);
    return;
  }

  UI.clearForm();
  UI.showCreateSuccess(result.data.shortUrl);
  refresh();
}

function handleLinkListClick(e: Event): void {
  const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-action]');
  if (!btn) return;

  const action = btn.dataset.action;

  if (action === 'copy') {
    const url = btn.dataset.url ?? '';
    navigator.clipboard.writeText(url).then(
      () => UI.setCopied(btn),
    ).catch(() => {
      // Fallback for non-HTTPS/localhost contexts
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.style.position = 'fixed';
      ta.style.opacity  = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      UI.setCopied(btn);
    });
    return;
  }

  if (action === 'click') {
    const code = btn.dataset.code ?? '';
    Store.recordClick(code);
    refresh();
    return;
  }

  if (action === 'delete') {
    const id = btn.dataset.id ?? '';
    Store.delete(id);
    refresh();
  }
}

function handleSortClick(e: Event): void {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-sort]');
  if (!btn) return;
  const sort = btn.dataset.sort ?? '';
  if (isSortKey(sort)) {
    viewState.sort = sort;
    Store.saveSortKey(sort);
    refresh();
  }
}

function handleSearch(e: Event): void {
  viewState.query = (e.target as HTMLInputElement).value.trim();
  refresh();
}

// ── Init ──────────────────────────────────────────────────────────────────────

function init(): void {
  Store.seedIfEmpty();

  document.getElementById('shorten-form')
    ?.addEventListener('submit', handleSubmit);

  document.getElementById('link-list')
    ?.addEventListener('click', handleLinkListClick);

  document.getElementById('sort-bar')
    ?.addEventListener('click', handleSortClick);

  document.getElementById('search-input')
    ?.addEventListener('input', handleSearch);

  // Cross-tab sync via storage event
  window.addEventListener('storage', (e: StorageEvent) => {
    if (e.key === 'urlshortener_links_v1') refresh();
  });

  refresh();
}

document.addEventListener('DOMContentLoaded', init);
