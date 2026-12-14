/**
 * Data integrity gate — runs as part of `npm run build`.
 * Fails the build if any of the 58 recipes is missing, duplicated, or incomplete in either language.
 */
import { recipes } from '../src/data/recipes/index.ts';
import { modules, tags as tagDefs, bases } from '../src/data/taxonomy.ts';
import type { L, Recipe } from '../src/types.ts';
import { shapeFor } from '../src/render/pasta-art.ts';
import { fullTimeline } from '../src/render/timeline.ts';

const EXPECTED = 58;
const errors: string[] = [];
const JP = /[぀-ヿ一-鿿]/;

function checkL(where: string, v: L | null | undefined, allowNull = false): void {
  if (v == null) {
    if (!allowNull) errors.push(`${where}: missing`);
    return;
  }
  for (const lang of ['ja', 'en'] as const) {
    const s = v[lang];
    if (typeof s !== 'string' || s.trim() === '') errors.push(`${where}.${lang}: empty`);
    else if (/TODO|TBD|lorem|\.\.\.$|…$/i.test(s)) errors.push(`${where}.${lang}: placeholder text "${s}"`);
  }
  if (v.en && JP.test(v.en)) errors.push(`${where}.en: contains Japanese characters "${v.en}"`);
}

function checkRecipe(r: Recipe): void {
  const at = `#${r.no} ${r.slug}`;
  if (!r.it?.trim()) errors.push(`${at}: missing Italian name`);
  if (!r.pasta?.trim()) errors.push(`${at}: missing pasta shape`);
  else if (!shapeFor(r.pasta)) errors.push(`${at}: no line drawing for pasta "${r.pasta}"`);
  checkL(`${at}.name`, r.name);
  checkL(`${at}.region`, r.region, true);
  checkL(`${at}.aromatics`, r.aromatics);
  checkL(`${at}.finishers`, r.finishers);
  checkL(`${at}.note`, r.note);
  if (!(r.salt > 0 && r.salt <= 1.5)) errors.push(`${at}: salt ${r.salt}% out of range`);
  if (!/^\d(–\d)?$/.test(r.ladles)) errors.push(`${at}: ladles "${r.ladles}" malformed`);
  if (!(r.time > 0)) errors.push(`${at}: time missing`);
  if (!(r.base in bases)) errors.push(`${at}: unknown base ${r.base}`);
  if (r.tags.length === 0) errors.push(`${at}: no tags`);
  for (const t of r.tags) if (!(t in tagDefs)) errors.push(`${at}: unknown tag ${t}`);
  if (new Set(r.tags).size !== r.tags.length) errors.push(`${at}: duplicate tags`);

  if (r.ingredients.length < 3) errors.push(`${at}: only ${r.ingredients.length} ingredients`);
  r.ingredients.forEach((ing, k) => {
    checkL(`${at}.ingredients[${k}].item`, ing.item);
    checkL(`${at}.ingredients[${k}].qty`, ing.qty);
  });

  if (!Number.isInteger(r.cook) || r.cook < 2 || r.cook > 20) errors.push(`${at}: cook time ${r.cook} out of range`);
  if (r.pastaQty) checkL(`${at}.pastaQty`, r.pastaQty);

  const manual = r.timeline.filter((s) => s.pasta);
  if (manual.length > 1) errors.push(`${at}: more than one pasta-in step`);
  const m = manual[0];
  if (m && typeof m.t === 'number' && (m.t < r.cook - 2 || m.t > r.cook * 2 + 2))
    errors.push(`${at}: pasta goes in at T-${m.t}m but the ${r.pasta} cooks ${r.cook} min`);

  const tl = fullTimeline(r);
  if (tl.length < 4) errors.push(`${at}: only ${tl.length} timeline steps`);
  if (!tl.some((s) => s.t === 0)) errors.push(`${at}: timeline has no T-0m step`);
  let prev = Infinity;
  let seenNumeric = false;
  tl.forEach((s, k) => {
    checkL(`${at}.timeline[${k}]`, s.do);
    if (s.t === 'prep') {
      if (seenNumeric) errors.push(`${at}.timeline[${k}]: 'prep' after a timed step`);
      return;
    }
    seenNumeric = true;
    if (s.t > prev) errors.push(`${at}.timeline[${k}]: T-${s.t}m not in countdown order`);
    prev = s.t;
  });

  // Ingredient ↔ timeline: every listed ingredient must be used, in both languages.
  const textEn = tl.map((s) => s.do.en).join(' | ').toLowerCase();
  const textJa = tl.map((s) => s.do.ja).join(' | ');
  r.ingredients.forEach((g) => {
    const missEn = unusedEn(g.key?.en ?? g.item.en, textEn);
    if (missEn) errors.push(`${at}: ingredient "${g.item.en}" not used in EN timeline (${missEn})`);
    const missJa = unusedJa(g.key?.ja ?? g.item.ja, textJa);
    if (missJa) errors.push(`${at}: ingredient "${g.item.ja}" not used in JA timeline (${missJa})`);
  });

  // Off-heat emulsions must say so, in both languages.
  if (r.module === 'emulsion') {
    if (!tl.some((s) => /off (the )?heat|barest heat|very low|never heat/i.test(s.do.en)))
      errors.push(`${at}: emulsion without an explicit off-heat / low-heat step (EN)`);
    if (!tl.some((s) => /火を止め|火から外|火の外|ごく弱火|加熱しない/.test(s.do.ja)))
      errors.push(`${at}: emulsion without an explicit off-heat / low-heat step (JA)`);
  }
  // Pecorino-led cheese sauces (Roman dairy emulsions) and salty seafood need a lighter-salted boil.
  if (r.base === 'dairy' && r.tags.includes('pecorino') && r.salt > 0.8) errors.push(`${at}: Pecorino sauce with ${r.salt}% salt`);
  if (r.tags.includes('shellfish') && r.base === 'oil' && r.salt > 0.9) errors.push(`${at}: shellfish with ${r.salt}% salt`);
}

/* ---- ingredient-usage heuristics ------------------------------------------------ */
const EN_STOP = new Set(
  ('crushed chopped minced sliced thinly finely coarsely grated diced halved cubed peeled toasted lightly cleaned purged ' +
    'debearded filleted shredded soaked bloomed cut rings strips dried fresh canned whole unsalted salted optional ' +
    'extra virgin ligurian dry heavy shell reserved trimmed traditional total each plain soft room temp in a the of for with ' +
    'into stem stems leaves tender tops piece one bone finely fillets fillet frozen jarred sacs cooked ' +
    'coarse thin rounds dice crumbled rinsed ground casing removed julienne crustless cuts large small italian').split(' '),
);
const words = (s: string) => s.toLowerCase().match(/[a-zà-ü]{3,}/g) ?? [];
const stem = (w: string) => (w.length <= 5 ? w : w.slice(0, 5));
function unusedEn(item: string, text: string): string | null {
  const parts = item
    .replace(/\(.*?\)/g, ' ')
    .split(/,|\band\b|&|\/|\+|\bor\b/i)
    .map((p) => words(p).filter((w) => !EN_STOP.has(w)))
    .filter((ws) => ws.length);
  const missing = parts.filter((ws) => !ws.some((w) => text.includes(stem(w))));
  return missing.length ? missing.map((ws) => ws.join(' ')).join(', ') : null;
}
const JA_STOP = /^(EXV|乾燥|生|ゆで|みじん|薄切り|つぶす|任意|下処理済み)$/;
function unusedJa(item: string, text: string): string | null {
  const parts = item
    .replace(/（.*?）|\(.*?\)/g, '')
    .split(/・|、|または/)
    .map((p) => p.trim())
    .filter((p) => p && !JA_STOP.test(p));
  const hit = (p: string) => text.includes(p) || (p.length > 3 && (text.includes(p.slice(-3)) || text.includes(p.slice(0, 3))));
  const missing = parts.filter((p) => !hit(p));
  return missing.length ? missing.join('・') : null;
}

// Catalog-level checks
if (recipes.length !== EXPECTED) errors.push(`expected ${EXPECTED} recipes, found ${recipes.length}`);
recipes.forEach((r, idx) => {
  if (r.no !== idx + 1) errors.push(`catalog numbers not sequential at position ${idx + 1} (found #${r.no})`);
});
for (const key of ['slug', 'it'] as const) {
  const seen = new Set<string>();
  for (const r of recipes) {
    if (seen.has(r[key])) errors.push(`duplicate ${key}: ${r[key]}`);
    seen.add(r[key]);
  }
}
for (const m of modules) {
  const n = recipes.filter((r) => r.module === m.id).length;
  if (n !== m.count) errors.push(`module ${m.index} (${m.id}): expected ${m.count}, found ${n}`);
}
// Module blocks must be contiguous in catalog order
let lastModule = -1;
for (const r of recipes) {
  const mi = modules.findIndex((m) => m.id === r.module);
  if (mi < lastModule) errors.push(`#${r.no}: module order broken`);
  lastModule = mi;
}
recipes.forEach(checkRecipe);

if (errors.length) {
  console.error(`✗ Recipe validation failed (${errors.length} problem${errors.length > 1 ? 's' : ''}):`);
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}

const steps = recipes.reduce((n, r) => n + r.timeline.length, 0);
const ings = recipes.reduce((n, r) => n + r.ingredients.length, 0);
console.log(
  `✓ ${recipes.length} recipes valid (ja + en) — ${modules.map((m) => `M${m.index}:${m.count}`).join(' ')} — ${ings} ingredients, ${steps} timeline steps`,
);
