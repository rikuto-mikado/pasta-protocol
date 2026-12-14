/**
 * The publication landing page: LA PASTA + two edition downloads.
 * Edition metadata (page count, file size) is written by scripts/build-pdf.mjs.
 */
import './styles/landing.css';
import type { Lang } from './types.ts';
import { recipes } from './data/recipes/index.ts';
import { modules } from './data/taxonomy.ts';
import { BRAND, SUBTITLE } from './i18n.ts';
import { esc, pad2 } from './render/format.ts';
import { rays, waves } from './render/ornament.ts';

interface Edition {
  pages: number;
  bytes: number;
}
// Optional at build time: present once `npm run pdf` has produced the editions.
const manifest = Object.values(import.meta.glob<{ default: Partial<Record<Lang, Edition>> }>('./data/editions.json', { eager: true }))[0]
  ?.default ?? {};

const size = (b: number) => (b >= 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.round(b / 1e3)} KB`);
const meta = (lang: Lang) => {
  const e = manifest[lang];
  return ['A4', e ? `${e.pages}p` : null, e ? size(e.bytes) : null].filter(Boolean).join(' · ');
};

const arrow = `<svg class="dl-arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v10M3.5 8.5 8 13l4.5-4.5"/></svg>`;

const download = (lang: Lang, code: string, label: string, langAttr: string) => `
  <a class="dl" href="pdf/la-pasta-${lang}.pdf" download="la-pasta-${lang}.pdf" hreflang="${lang}" type="application/pdf">
    <span class="dl-code">${code}</span>
    <span class="dl-label" lang="${langAttr}">${label}</span>
    <span class="dl-meta tnum">${meta(lang)}</span>
    ${arrow}
  </a>`;

const index = modules
  .map(
    (m) => `
    <section class="ix-group">
      <h3><span class="tnum">M${m.index}</span>${esc(m.title.en)}<small lang="ja">${esc(m.title.ja)}</small></h3>
      <ol>
        ${recipes
          .filter((r) => r.module === m.id)
          .map(
            (r) => `
          <li>
            <span class="ix-no tnum">${pad2(r.no)}</span>
            <span class="ix-name"><span class="ix-it" lang="it">${esc(r.it)}</span><small>${esc(r.name.en)}<i>·</i><span lang="ja">${esc(r.name.ja)}</span></small></span>
          </li>`,
          )
          .join('')}
      </ol>
    </section>`,
  )
  .join('');

document.querySelector('#app')!.innerHTML = `
  <div class="frame" aria-hidden="true"></div>
  <div class="orn orn-sea pointer-events-none select-none print:hidden" aria-hidden="true">${waves()}</div>
  <div class="page">
    <header class="meta">
      <span>58 Authentic Italian Classics<i>·</i>A4 Monochrome Handbook</span>
      <span class="meta-r">JP<i>/</i>EN</span>
    </header>

    <main class="hero">
      <div class="title-wrap">
        <div class="orn orn-sun pointer-events-none select-none print:hidden" aria-hidden="true">${rays()}</div>
        <h1 class="title">${BRAND}</h1>
      </div>
      <p class="subtitle">${SUBTITLE}</p>
      <p class="subtitle-ja" lang="ja">本場イタリアの古典パスタ58皿 — 基本ループと、その差分で読む</p>
      <div class="downloads">
        ${download('ja', 'JP', '日本語版 PDF', 'ja')}
        ${download('en', 'EN', 'English PDF', 'en')}
      </div>
    </main>

    <footer class="foot">
      <span>CC0 1.0 Public Domain<i>·</i>Self-drawn line art, no photographs</span>
      <button type="button" class="ix-open" data-open-index>58-Dish Index</button>
    </footer>
  </div>

  <dialog class="ix" aria-labelledby="ix-title">
    <header class="ix-head">
      <h2 id="ix-title" tabindex="-1" autofocus>58-Dish Index</h2>
      <button type="button" class="ix-close" data-close-index aria-label="Close">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>
      </button>
    </header>
    <div class="ix-body">${index}</div>
  </dialog>`;

const dialog = document.querySelector<HTMLDialogElement>('dialog.ix')!;
const openIndex = () => {
  if (!dialog.open) dialog.showModal();
  if (location.hash !== '#index') history.replaceState(null, '', '#index');
};
dialog.addEventListener('close', () => {
  if (location.hash === '#index') history.replaceState(null, '', location.pathname + location.search);
});
document.querySelector('[data-open-index]')!.addEventListener('click', openIndex);
document.querySelector('[data-close-index]')!.addEventListener('click', () => dialog.close());
// `#index` is a shareable link straight to the index.
if (location.hash === '#index') openIndex();
window.addEventListener('hashchange', () => location.hash === '#index' && openIndex());
// Click on the backdrop closes the index.
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close();
});
