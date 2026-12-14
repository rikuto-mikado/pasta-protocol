import type { Lang, Recipe, Step } from '../types.ts';
import { t } from '../i18n.ts';

export const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export const pad2 = (n: number): string => String(n).padStart(2, '0');

/** Timeline label: 7 → "T-7m", 0 → "T-0m", -1 → "T+1m", 'prep' → "Prep". */
export function stepLabel(s: Step, lang: Lang): string {
  if (s.t === 'prep') return t('prep', lang);
  if (s.t < 0) return `T+${-s.t}m`;
  return `T-${s.t}m`;
}

export const saltLabel = (r: Recipe): string => `${r.salt.toFixed(1)}%`;

export function ladleLabel(r: Recipe, lang: Lang): string {
  const one = r.ladles === '1' || r.ladles === '0';
  return lang === 'ja' ? `${r.ladles}${t('ladle', lang)}` : `${r.ladles} ${one ? t('ladle', lang) : t('ladles', lang)}`;
}

export function timeLabel(min: number, lang: Lang): string {
  if (min >= 60) {
    const h = min / 60;
    const hs = Number.isInteger(h) ? String(h) : h.toFixed(1);
    return lang === 'ja' ? `約${hs}時間` : `~${hs} h`;
  }
  return lang === 'ja' ? `${min}分` : `${min} min`;
}
