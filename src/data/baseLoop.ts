import type { L } from '../types.ts';
import { l } from './dsl.ts';

export interface LoopStep {
  t: string;
  title: L;
  body: L;
}

/** The Base Loop — the shared cooking method, defined once and referenced by every recipe. */
export const baseLoop: LoopStep[] = [
  {
    t: 'T-[P]',
    title: l('ゆでる', 'Boil'),
    body: l(
      '湯1Lに対しパスタ100g、塩は約1.0%（10g/L）。各レシピの塩%に従って増減。表示時間の1〜2分前に引き上げる時刻を T-0m とする。',
      '1 L water per 100 g pasta, salted at ~1.0% (10 g/L); follow each recipe’s salt %. T-0m is the moment you drain — 1–2 min before the package time.',
    ),
  },
  {
    t: 'T-n',
    title: l('香りを移す', 'Infuse'),
    body: l(
      '並行してフライパンにオイルと香味（にんにく・唐辛子など）。冷たい状態から弱火で、焦がさず香りをオイルに移す。',
      'In parallel, oil and aromatics (garlic, chili…) go into a cold pan. Low heat: move the aroma into the fat without browning it.',
    ),
  },
  {
    t: 'T-2m',
    title: l('乳化の土台', 'Emulsify'),
    body: l(
      'ゆで汁を1〜2杯（1杯≈50ml）加えて揺すり、デンプンでオイルと水をつなぐ。ソースの土台ができる。',
      'Add 1–2 ladles (1 ladle ≈ 50 ml) of starchy pasta water and swirl: starch binds oil and water into the sauce base.',
    ),
  },
  {
    t: 'T-0m',
    title: l('マンテカトゥーラ', 'Mantecatura'),
    body: l(
      'パスタを鍋へ移し、仕上げのハーブ・チーズ等を加え、ツヤが出てまとまるまで激しく和える。必要に応じてゆで汁で調整。',
      'Transfer the pasta, add finishing herbs, cheese, etc., and toss hard until glossy and cohesive. Adjust with pasta water.',
    ),
  },
];

export const loopNotes: L[] = [
  l('全レシピは1人前＝乾燥パスタ100g基準。', 'Every recipe = 1 serving = 100 g dried pasta.'),
  l('T-7m は「湯切りの7分前」。T+1m は湯切り後1分。「仕込」は事前準備。', 'T-7m = 7 min before draining. T+1m = 1 min after. “Prep” = done in advance.'),
  l('塩%はゆで湯に対する重量比。お玉1杯≈50ml。', 'Salt % is by weight of the boiling water. 1 ladle ≈ 50 ml.'),
  l('○ は各工程、● は T-0m（湯切りして合わせる）。', '○ marks each step; ● marks T-0m — drain and combine.'),
  l('パスタ投入は表示時間から逆算。ひと鍋料理では T-0m＝火を止める。', 'Pasta-in times follow the package time; in one-pot dishes T-0m = heat off.'),
  l('ゆで湯と塩は基本ループの共通材料のため、材料表には記さない。', 'Boiling water and its salt are Base Loop staples, not listed per recipe.'),
];
