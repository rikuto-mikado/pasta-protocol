/**
 * Print route (book.html?lang=ja|en): renders one complete A4 edition.
 * scripts/build-pdf.mjs prints this page to public/pdf/la-pasta-{lang}.pdf.
 */
import './styles/book.css';
import type { Lang } from './types.ts';
import { recipes } from './data/recipes/index.ts';
import { BRAND, t } from './i18n.ts';
import { buildBook } from './render/print.ts';

const lang: Lang = new URLSearchParams(location.search).get('lang') === 'ja' ? 'ja' : 'en';
document.documentElement.lang = lang;
document.title = `${BRAND} — ${t('edition', lang)}`;

const book = document.querySelector<HTMLElement>('#book')!;
book.innerHTML = buildBook(lang, recipes);

/** Layout gate: report any recipe slot or sheet whose content overflows its fixed A4 box. */
function report(): void {
  const over: string[] = [];
  book.querySelectorAll<HTMLElement>('.slot').forEach((slot) => {
    if (slot.scrollHeight > slot.clientHeight + 1) over.push(slot.querySelector('.spec')?.id ?? '?');
  });
  book.querySelectorAll<HTMLElement>('.sheet').forEach((sheet, k) => {
    if (sheet.scrollHeight > sheet.clientHeight + 1) over.push(`sheet-${k + 1}`);
  });
  document.body.dataset.overflow = over.join(',');
  document.body.dataset.sheets = String(book.querySelectorAll('.sheet').length);
  document.body.dataset.ready = '1';
  if (over.length) console.warn('[la-pasta] overflow:', over);
}

// Measure only once the bundled serif is loaded, so metrics match the printed PDF.
document.fonts.ready.then(report);
