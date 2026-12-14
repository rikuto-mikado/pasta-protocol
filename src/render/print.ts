import type { Lang, Recipe } from '../types.ts';
import { baseLoop, loopNotes } from '../data/baseLoop.ts';
import { modules } from '../data/taxonomy.ts';
import { BRAND, SUBTITLE, t, tr } from '../i18n.ts';
import { esc, pad2 } from './format.ts';
import { renderSpec } from './spec.ts';

/** Front matter: Cover (p.1), Contents (p.2), The Base Loop (p.3). */
const FRONT_PAGES = 3;

const folio = (lang: Lang, page: number) => `
  <footer class="folio">
    <span>${BRAND}<i>·</i>${esc(t('edition', lang))}</span>
    <span class="tnum">${page}</span>
  </footer>`;

function cover(lang: Lang): string {
  return `
  <section class="sheet sheet-cover">
    <div class="cover-frame">
      <p class="cover-edition">${esc(t('edition', lang))}</p>
      <div class="cover-center">
        <h1 class="cover-title">${BRAND}</h1>
        <span class="cover-rule" aria-hidden="true"></span>
        <p class="cover-sub" lang="en">${SUBTITLE}</p>
        ${lang === 'ja' ? `<p class="cover-sub-local">${esc(t('subtitleLocal', lang))}</p>` : ''}
      </div>
      <p class="cover-colophon tnum">58 AUTHENTIC ITALIAN CLASSICS<i>·</i>100g BASELINE<i>·</i>A4</p>
    </div>
  </section>`;
}

function contents(lang: Lang, list: Recipe[]): string {
  const pageOf = (k: number) => FRONT_PAGES + 1 + Math.floor(k / 2);
  const groups = modules
    .map((m) => {
      const rows = list
        .map((r, k) => ({ r, k }))
        .filter(({ r }) => r.module === m.id)
        .map(
          ({ r, k }) => `
          <li>
            <span class="toc-no tnum">${pad2(r.no)}</span>
            <span class="toc-name"><span class="toc-it" lang="it">${esc(r.it)}</span><small>${esc(tr(r.name, lang))}</small></span>
            <span class="toc-page tnum">${pageOf(k)}</span>
          </li>`,
        )
        .join('');
      return `<div class="toc-group"><h3><span class="tnum">M${m.index}</span>${esc(tr(m.title, lang))}</h3><ol>${rows}</ol></div>`;
    })
    .join('');
  return `
  <section class="sheet sheet-toc">
    <h2 class="sheet-title">${esc(t('contents', lang))}</h2>
    <p class="toc-loop"><span>${esc(t('baseLoop', lang))}</span><span class="tnum">${FRONT_PAGES}</span></p>
    <div class="toc-cols">${groups}</div>
    ${folio(lang, 2)}
  </section>`;
}

function baseLoopPage(lang: Lang): string {
  const steps = baseLoop
    .map(
      (s, k) => `
      <li class="${s.t === 'T-0m' ? 'is-zero' : ''}">
        <span class="node" aria-hidden="true"></span>
        <span class="loop-n tnum">${k + 1}</span>
        <div><h3>${esc(tr(s.title, lang))}<span class="loop-t tnum">${esc(s.t)}</span></h3><p>${esc(tr(s.body, lang))}</p></div>
      </li>`,
    )
    .join('');
  const mods = modules
    .map(
      (m) => `<li><span class="tnum">M${m.index}</span><div><b>${esc(tr(m.title, lang))}</b><small class="tnum">${m.count}</small><p>${esc(tr(m.diff, lang))}</p></div></li>`,
    )
    .join('');
  return `
  <section class="sheet sheet-loop">
    <h2 class="sheet-title">${esc(t('baseLoop', lang))}</h2>
    <p class="sheet-lead">${esc(t('baseLoopLead', lang))}</p>
    <ol class="loop-steps axis">${steps}</ol>
    <ul class="loop-notes">${loopNotes.map((x) => `<li>${esc(tr(x, lang))}</li>`).join('')}</ul>
    <h3 class="loop-sub">${esc(t('modulesOverview', lang))}</h3>
    <ol class="loop-modules">${mods}</ol>
    ${folio(lang, FRONT_PAGES)}
  </section>`;
}

function recipeSheets(lang: Lang, list: Recipe[]): string {
  const out: string[] = [];
  for (let k = 0; k < list.length; k += 2) {
    const pair = list.slice(k, k + 2);
    out.push(`
    <section class="sheet sheet-recipes">
      ${pair.map((r) => `<div class="slot">${renderSpec(r, lang)}</div>`).join('<hr class="slot-rule">')}
      ${folio(lang, FRONT_PAGES + 1 + k / 2)}
    </section>`);
  }
  return out.join('');
}

/** The complete handbook for one language edition. */
export function buildBook(lang: Lang, list: Recipe[]): string {
  return cover(lang) + contents(lang, list) + baseLoopPage(lang) + recipeSheets(lang, list);
}
