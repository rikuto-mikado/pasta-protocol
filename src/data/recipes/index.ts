import type { Recipe } from '../../types.ts';
import { core } from './m1-core.ts';
import { veg } from './m2-veg.ts';
import { tomato } from './m3-tomato.ts';
import { seafood } from './m4-seafood.ts';
import { emulsion } from './m5-emulsion.ts';
import { ragu } from './m6-ragu.ts';

/** The full catalog, ordered by catalog number. Single Source of Truth for web + print. */
export const recipes: Recipe[] = [...core, ...veg, ...tomato, ...seafood, ...emulsion, ...ragu].sort((a, b) => a.no - b.no);
