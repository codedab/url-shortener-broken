// ── UI ────────────────────────────────────────────────────────────────────────
// Pure renderer. Receives typed data, paints the DOM. Never reads from storage.

import type { ShortLink, Analytics, SortKey } from '../types/index.js';
import { escapeHtml, formatNumber, timeAgo } from '../utils/validators.js';

// ── Typed element getters (throw rather than silently return null) ─────────────

function el<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Element #${id} not found`);
  return node as T;
}

// ── Private helpers ───────────────────────────────────────────────────────────

function linkRowHtml(link: ShortLink): string {
  const barWidth = Math.min(100, (link.clicks / 80) * 100);
  return `
    <article class="link-row" data-id="${escapeHtml(link.id)}" role="listitem">
      <div class="link-row-main">
        <div class="link-codes">
          <a class="short-url"
             href="${escapeHtml(link.shortUrl)}"
             target="_blank"
             rel="noopener noreferrer">
            ${escapeHtml(link.shortUrl)}
          </a>
          <span class="original-url" title="${escapeHtml(link.originalUrl)}">
            ${escapeHtml(link.originalUrl.length > 60
              ? link.originalUrl.slice(0, 60) + '…'
              : link.originalUrl)}
          </span>
        </div>
        <div class="link-meta">
          <span class="click-badge">${formatNumber(link.clicks)} clicks</span>
          <span class="time-ago">${timeAgo(link.createdAt)}</span>
        </div>
        <div class="link-actions">
          <button class="btn-icon btn-copy"
                  data-action="copy"
                  data-url="${escapeHtml(link.shortUrl)}"
                  title="Copy short URL"
                  aria-label="Copy ${escapeHtml(link.shortUrl)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <rect x="9" y="9" width="13" height="13" rx="2"/>
              <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
            </svg>
          </button>
          <button class="btn-icon btn-click"
                  data-action="click"
                  data-code="${escapeHtml(link.shortCode)}"
                  title="Simulate a click"
                  aria-label="Simulate click for ${escapeHtml(link.shortCode)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5"/>
            </svg>
          </button>
          <button class="btn-icon btn-delete"
                  data-action="delete"
                  data-id="${escapeHtml(link.id)}"
                  title="Delete link"
                  aria-label="Delete ${escapeHtml(link.shortCode)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
              <path d="M10 11v6M14 11v6"/>
            </svg>
          </button>
        </div>
      </div>
      <div class="click-bar-wrap" role="progressbar"
           aria-valuenow="${link.clicks}" aria-valuemin="0" aria-valuemax="80"
           aria-label="${link.clicks} clicks">
        <div class="click-bar" style="width:${barWidth}%"></div>
      </div>
    </article>`;
}

// ── Public API ────────────────────────────────────────────────────────────────

export const UI = {
  renderStats(analytics: Analytics): void {
    el('stat-total-links').textContent  = formatNumber(analytics.totalLinks);
    el('stat-total-clicks').textContent = formatNumber(analytics.totalClicks);
    el('stat-active-today').textContent = formatNumber(analytics.activeToday);
    el('stat-avg-clicks').textContent   = formatNumber(analytics.avgClicksPerLink);
  },

  renderLinkList(links: ShortLink[]): void {
    const container = el('link-list');

    if (links.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">⬡</div>
          <p>No links yet — shorten your first URL above.</p>
        </div>`;
      return;
    }

    // Diff render: update changed rows, add new, remove stale
    const incomingIds = new Set(links.map(l => l.id));

    // Remove stale rows
    container.querySelectorAll<HTMLElement>('[data-id]').forEach(row => {
      if (!incomingIds.has(row.dataset.id ?? '')) row.remove();
    });

    links.forEach((link, i) => {
      const existing = container.querySelector<HTMLElement>(`[data-id="${link.id}"]`);
      if (existing) {
        existing.outerHTML = linkRowHtml(link);
      } else {
        const temp = document.createElement('div');
        temp.innerHTML = linkRowHtml(link);
        const newRow = temp.firstElementChild as HTMLElement;
        newRow.style.animationDelay = `${i * 35}ms`;
        container.appendChild(newRow);
      }
    });
  },

  renderSortState(sort: SortKey): void {
    document.querySelectorAll<HTMLButtonElement>('[data-sort]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.sort === sort);
      btn.setAttribute('aria-pressed', String(btn.dataset.sort === sort));
    });
  },

  showCreateSuccess(shortUrl: string): void {
    const banner = el('success-banner');
    const urlSpan = banner.querySelector('.success-url');
    if (urlSpan) urlSpan.textContent = shortUrl;
    banner.classList.add('visible');
    setTimeout(() => banner.classList.remove('visible'), 4500);
  },

  showError(msg: string): void {
    const errEl = el('form-error');
    errEl.textContent = msg;
    errEl.classList.add('visible');
    setTimeout(() => errEl.classList.remove('visible'), 4500);
  },

  clearForm(): void {
    (el<HTMLInputElement>('url-input')).value          = '';
    (el<HTMLInputElement>('custom-code-input')).value  = '';
    el('form-error').classList.remove('visible');
  },

  setCopied(btn: HTMLElement): void {
    btn.classList.add('copied');
    setTimeout(() => btn.classList.remove('copied'), 1500);
  },
} as const;
