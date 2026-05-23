// ── Domain Types ────────────────────────────────────────────────────────────

export interface ClickEvent {
  timestamp: string;   // ISO 8601
  referrer: string;
  userAgent: string;
}

export interface ShortLink {
  id: string;
  originalUrl: string;
  shortCode: string;
  shortUrl: string;
  clicks: number;
  createdAt: string;   // ISO 8601
  clickHistory: ClickEvent[];
}

// ── Request / Response Types ─────────────────────────────────────────────────

export interface CreateLinkRequest {
  url: string;
  customCode?: string;
}

export type ApiResponse<T> =
  | { success: true;  data: T }
  | { success: false; error: string };

// ── Analytics Types ───────────────────────────────────────────────────────────

export interface Analytics {
  totalLinks: number;
  totalClicks: number;
  activeToday: number;
  avgClicksPerLink: number;
  topLinks: ShortLink[];
}

// ── View / UI Types ───────────────────────────────────────────────────────────

export type SortKey = 'newest' | 'oldest' | 'most-clicked' | 'least-clicked';

export interface ViewState {
  sort: SortKey;
  query: string;
}

// ── Type Guards ───────────────────────────────────────────────────────────────

export function isClickEvent(v: unknown): v is ClickEvent {
  return (
    typeof v === 'object' && v !== null &&
    typeof (v as Record<string, unknown>).timestamp === 'string' &&
    typeof (v as Record<string, unknown>).referrer  === 'string' &&
    typeof (v as Record<string, unknown>).userAgent === 'string'
  );
}

export function isShortLink(v: unknown): v is ShortLink {
  if (typeof v !== 'object' || v === null) return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.id           === 'string' &&
    typeof o.originalUrl  === 'string' &&
    typeof o.shortCode    === 'string' &&
    typeof o.shortUrl     === 'string' &&
    typeof o.clicks       === 'number' &&
    typeof o.createdAt    === 'string' &&
    Array.isArray(o.clickHistory) &&
    (o.clickHistory as unknown[]).every(isClickEvent)
  );
}

export function isSortKey(v: unknown): v is SortKey {
  return v === 'newest' || v === 'oldest' || v === 'most-clicked' || v === 'least-clicked';
}
