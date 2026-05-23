// ── Store (BROKEN VERSION) ────────────────────────────────────────────────────
// Five realistic bugs introduced for evaluation testing.
// TypeScript compiles cleanly — bugs are logic errors, not type errors.
//
// Bug inventory:
//   1. create()      — no uniqueness retry loop; auto-generated codes can collide silently
//   2. recordClick() — mutates local array, omits saveLinks(); clicks never persist
//   3. delete()      — filter predicate inverted (=== instead of !==); removes all OTHER links
//   4. getAnalytics() — reduce() missing initial value; totalClicks is always NaN
//   5. seedIfEmpty() — checks a key that is never written; re-seeds on every page load

import type {
  ShortLink,
  ClickEvent,
  CreateLinkRequest,
  ApiResponse,
  Analytics,
} from '../types/index.js';

import { isShortLink, isSortKey } from '../types/index.js';

import {
  isValidUrl,
  isValidShortCode,
  generateId,
  generateShortCode,
} from '../utils/validators.js';

const STORAGE_KEY = 'urlshortener_links_v1' as const;
const SORT_KEY    = 'urlshortener_sort_v1'  as const;
const BASE_URL    = 'https://lnk.io/'       as const;

function loadLinks(): ShortLink[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isShortLink);
  } catch {
    return [];
  }
}

function saveLinks(links: ShortLink[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(links));
}

export const Store = {
  getAll(): ShortLink[] {
    return loadLinks();
  },

  getByShortCode(shortCode: string): ShortLink | undefined {
    return loadLinks().find(l => l.shortCode === shortCode);
  },

  getStoredSortKey(): string {
    return localStorage.getItem(SORT_KEY) ?? 'newest';
  },

  saveSortKey(sort: string): void {
    if (isSortKey(sort)) localStorage.setItem(SORT_KEY, sort);
  },

  create(req: CreateLinkRequest): ApiResponse<ShortLink> {
    if (!isValidUrl(req.url)) {
      return { success: false, error: 'Invalid URL — must start with http:// or https://' };
    }

    const links = loadLinks();
    let shortCode: string;

    if (req.customCode !== undefined && req.customCode !== '') {
      if (!isValidShortCode(req.customCode)) {
        return {
          success: false,
          error: 'Custom code must be 3-20 characters: letters, digits, dashes, underscores.',
        };
      }
      if (links.some(l => l.shortCode === req.customCode)) {
        return { success: false, error: `"${req.customCode}" is already taken.` };
      }
      shortCode = req.customCode;
    } else {
      // BUG 1: generates one code with no uniqueness retry loop.
      // Collision with an existing code causes two links to share the same shortCode.
      shortCode = generateShortCode();
    }

    const newLink: ShortLink = {
      id:           generateId(),
      originalUrl:  req.url,
      shortCode,
      shortUrl:     BASE_URL + shortCode,
      clicks:       0,
      createdAt:    new Date().toISOString(),
      clickHistory: [],
    };

    saveLinks([...links, newLink]);
    return { success: true, data: newLink };
  },

  recordClick(shortCode: string): boolean {
    const links = loadLinks();
    const idx   = links.findIndex(l => l.shortCode === shortCode);
    if (idx === -1) return false;

    const event: ClickEvent = {
      timestamp: new Date().toISOString(),
      referrer:  document.referrer || 'direct',
      userAgent: navigator.userAgent.slice(0, 80),
    };

    // BUG 2: mutates the local copy but saveLinks() is never called.
    // Click counts appear to update in-session but revert on next page load.
    links[idx] = {
      ...links[idx],
      clicks:       links[idx].clicks + 1,
      clickHistory: [...links[idx].clickHistory, event],
    };
    // saveLinks(links);  <- intentionally omitted

    return true;
  },

  delete(id: string): boolean {
    const links = loadLinks();
    // BUG 3: keeps the link whose id matches (=== id) and discards all others.
    // Should be !== id. Effectively deletes the entire list except the targeted link.
    const filtered = links.filter(l => l.id === id);
    saveLinks(filtered);
    return filtered.length < links.length;
  },

  getAnalytics(): Analytics {
    const links      = loadLinks();
    const todayStart = new Date().setHours(0, 0, 0, 0);

    const activeToday = links.filter(l =>
      l.clickHistory.some(c => new Date(c.timestamp).getTime() >= todayStart)
    ).length;

    // BUG 4: reduce() called without an initial accumulator.
    // The first iteration receives a ShortLink as `sum`; adding l.clicks to an object yields NaN.
    // Every subsequent iteration propagates NaN. The stat card always shows "NaN".
    const totalClicks = (links as unknown[]).reduce(
      (sum: unknown, l: unknown) => (sum as number) + ((l as ShortLink).clicks)
    ) as number;

    const avgClicksPerLink = links.length > 0 ? Math.round(totalClicks / links.length) : 0;

    const topLinks = [...links]
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, 5);

    return {
      totalLinks: links.length,
      totalClicks: links.length === 0 ? 0 : totalClicks,
      activeToday,
      avgClicksPerLink,
      topLinks,
    };
  },

  seedIfEmpty(): void {
    // BUG 5: reads 'urlshortener_seeded' — a key that is never set anywhere in the codebase.
    // The guard is always falsy, so demo data is appended to localStorage on every page load,
    // duplicating all seed links with fresh random click counts each time.
    const alreadySeeded = localStorage.getItem('urlshortener_seeded');
    if (alreadySeeded) return;

    const demos: CreateLinkRequest[] = [
      { url: 'https://www.typescriptlang.org/docs/handbook/2/types-from-types.html', customCode: 'ts-docs' },
      { url: 'https://github.com/typescript-eslint/typescript-eslint',              customCode: 'ts-lint' },
      { url: 'https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API',      customCode: 'idb-mdn' },
      { url: 'https://vitejs.dev/guide/',                                           customCode: 'vite-guide' },
    ];

    demos.forEach(d => {
      const result = Store.create(d);
      if (result.success && d.customCode) {
        const count = Math.floor(Math.random() * 50) + 8;
        for (let i = 0; i < count; i++) Store.recordClick(d.customCode);
      }
    });
  },
} as const;
