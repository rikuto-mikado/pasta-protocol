import type { Lang, Recipe } from '../types.ts';
import { bases, modules } from '../data/taxonomy.ts';
import { t, tr } from '../i18n.ts';
import { esc, ladleLabel, pad2, saltLabel, stepLabel, timeLabel } from './format.ts';
import { pastaArt } from './pasta-art.ts';
import { fullTimeline } from './timeline.ts';

/** One recipe block — sized to a half A4 page. */
export function renderSpec(r: Recipe, lang: Lang): string {
  const m = modules.find((x) => x.id === r.module)!;
  const cell = (k: string, v: string, cls = '') => `<div class="mc ${cls}"><dt>${esc(k)}</dt><dd>${v}</dd></div>`;

  const ings = r.ingredients
    .map((g) => `<li><span class="ing-i">${esc(tr(g.item, lang))}</span><span class="ing-q tnum">${esc(tr(g.qty, lang))}</span></li>`)
    .join('');

  const steps = fullTimeline(r)
    .map((s) => {
      const cls = [s.t === 0 ? 'is-zero' : s.t === 'prep' ? 'is-prep' : s.t < 0 ? 'is-after' : '', s.pasta ? 'is-drop' : '']
        .filter(Boolean)
        .join(' ');
      return `<li class="${cls}"><span class="node" aria-hidden="true"></span><span class="tl-t tnum">${esc(stepLabel(s, lang))}</span><span class="tl-do">${esc(tr(s.do, lang))}</span></li>`;
    })
    .join('');

  return `
  <article class="spec" id="dish-${r.slug}">
    <header class="spec-head">
      <span class="spec-no tnum">${pad2(r.no)}</span>
      <div class="spec-titles">
        <h3 class="spec-it" lang="it">${esc(r.it)}</h3>
        <p class="spec-name">${esc(tr(r.name, lang))}${r.region ? `<span class="spec-region">${esc(tr(r.region, lang))}</span>` : ''}</p>
      </div>
      <figure class="spec-art">${pastaArt(r.pasta)}<figcaption lang="it">${esc(r.pasta)}</figcaption></figure>
    </header>
    <dl class="spec-meta">
      ${cell(t('module', lang), `<span class="tnum">M${m.index}</span> ${esc(tr(m.title, lang))}`, 'mc-wide')}
      ${cell(t('base', lang), esc(tr(bases[r.base], lang)))}
      ${cell(t('salt', lang), `<span class="tnum">${saltLabel(r)}</span>`)}
      ${cell(t('water', lang), `<span class="tnum">${esc(ladleLabel(r, lang))}</span>`)}
      ${cell(t('time', lang), `<span class="tnum">${esc(timeLabel(r.time, lang))}</span>`)}
    </dl>
    <dl class="spec-meta spec-meta-sub">
      ${cell(t('aromatics', lang), esc(tr(r.aromatics, lang)))}
      ${cell(t('finishers', lang), esc(tr(r.finishers, lang)))}
    </dl>
    <div class="spec-body">
      <section class="spec-ing">
        <h4 class="spec-h">${esc(t('ingredients', lang))}</h4>
        <ul>
          <li class="ing-pasta"><span class="ing-i" lang="it">${esc(r.pasta)}</span><span class="ing-q tnum">${esc(r.pastaQty ? tr(r.pastaQty, lang) : '100g')}</span></li>
          ${ings}
        </ul>
      </section>
      <section class="spec-tl">
        <h4 class="spec-h">${esc(t('timeline', lang))}</h4>
        <ol class="axis">${steps}</ol>
      </section>
    </div>
    <p class="spec-note"><span class="spec-note-k">${esc(t('note', lang))}</span>${esc(tr(r.note, lang))}</p>
  </article>`;
}
