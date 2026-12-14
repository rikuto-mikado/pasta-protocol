export type Lang = 'ja' | 'en';

/** A bilingual text pair. Both languages are mandatory. */
export interface L {
  ja: string;
  en: string;
}

export type ModuleId = 'core' | 'veg' | 'tomato' | 'seafood' | 'emulsion' | 'ragu';

/** The sauce base a dish is built on. */
export type BaseId = 'oil' | 'tomato' | 'butter' | 'dairy' | 'nut' | 'meat';

/** Key-ingredient tags used for filtering. */
export type TagId =
  | 'garlic'
  | 'chili'
  | 'anchovy'
  | 'tomato'
  | 'cured-pork'
  | 'sausage'
  | 'meat'
  | 'shellfish'
  | 'fish'
  | 'vegetable'
  | 'legume'
  | 'mushroom'
  | 'pecorino'
  | 'parmigiano'
  | 'cheese'
  | 'egg'
  | 'butter'
  | 'cream'
  | 'nuts'
  | 'herbs'
  | 'citrus'
  | 'wine';

export interface Ingredient {
  item: L;
  qty: L;
  /** Optional override for the ingredient-usage check: words the timeline uses for this item. */
  key?: L;
}

/**
 * A timeline milestone. `t` is minutes BEFORE draining (T-0m):
 *   7 → "T-7m", 0 → "T-0m", -1 → "T+1m", 'prep' → done in advance.
 */
export interface Step {
  t: number | 'prep';
  do: L;
  /** This step is where the pasta goes in (otherwise a drop step is generated from `cook`). */
  pasta?: true;
}

export interface Recipe {
  /** Catalog number, 1–58. */
  no: number;
  slug: string;
  module: ModuleId;
  /** Authentic Italian name — always displayed. */
  it: string;
  name: L;
  region: L | null;
  /** Recommended pasta shape (Italian, language-neutral). */
  pasta: string;
  /** Typical package cooking time of that shape, minutes. Pasta goes in at T-(cook-1)m. */
  cook: number;
  /** Pasta quantity when it differs from the 100 g dried baseline (e.g. fresh egg pasta). */
  pastaQty?: L;
  base: BaseId;
  /** Salt in boiling water, % of water weight. */
  salt: number;
  /** Ladles of pasta water used for the emulsion, e.g. "1–2". */
  ladles: string;
  /** Approximate total active time in minutes (incl. advance prep). */
  time: number;
  aromatics: L;
  finishers: L;
  tags: TagId[];
  ingredients: Ingredient[];
  timeline: Step[];
  note: L;
}
