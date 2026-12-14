/**
 * Tiny authoring helpers so recipe modules stay compact and readable.
 * Every helper requires BOTH languages — there is no fallback text.
 */
import type { Ingredient, L, Step } from '../types.ts';

/** Bilingual text. */
export const l = (ja: string, en: string): L => ({ ja, en });

/**
 * Ingredient: item (ja, en) + quantity (ja, en). Quantity `en` defaults to `ja` for
 * language-neutral units (e.g. "30g"). `key` names the words the timeline uses for it,
 * when they differ from the item name (checked by scripts/validate.ts).
 */
export const i = (itemJa: string, itemEn: string, qtyJa: string, qtyEn: string = qtyJa, key?: [string, string]): Ingredient => ({
  item: { ja: itemJa, en: itemEn },
  qty: { ja: qtyJa, en: qtyEn },
  ...(key ? { key: { ja: key[0], en: key[1] } } : {}),
});

/** Timeline step. `t` = minutes before draining (T-0m); negative = after; 'prep' = in advance. */
export const s = (t: number | 'prep', ja: string, en: string): Step => ({ t, do: { ja, en } });

/** Timeline step where the pasta itself goes in (replaces the generated drop step). */
export const p = (t: number, ja: string, en: string): Step => ({ t, do: { ja, en }, pasta: true });
