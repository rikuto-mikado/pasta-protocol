import type { BaseId, L, ModuleId, TagId } from '../types.ts';
import { l } from './dsl.ts';

export interface ModuleDef {
  id: ModuleId;
  index: number;
  title: L;
  diff: L;
  /** Expected number of dishes (from the target catalog). */
  count: number;
}

export const modules: ModuleDef[] = [
  {
    id: 'core',
    index: 1,
    title: l('基本の柱とパントリー', 'Core Pillars & Pantry Basics'),
    diff: l('基本ループをそのまま実装した基準レシピ。', 'Reference implementations of the Base Loop, unmodified.'),
    count: 7,
  },
  {
    id: 'veg',
    index: 2,
    title: l('野菜の潰し・焼き・豆', 'Vegetable Mash, Sear & Legumes'),
    diff: l('野菜をパスタと一緒にゆでて潰す、じっくり焼いて甘みを出す、または豆とひと鍋で煮る。', 'Boil vegetables with the pasta and mash, sear slowly for sweetness, or simmer with legumes in one pot.'),
    count: 14,
  },
  {
    id: 'tomato',
    index: 3,
    title: l('トマトの拡張', 'Tomato Extensions'),
    diff: l('トマトの前に、塩蔵肉・塩漬け食材・揚げ野菜で旨味と脂と食感を積む（または直接焦がす）。', 'Build umami, fat or texture from cured meat, brined items or fried vegetables before the tomato (or char it directly).'),
    count: 10,
  },
  {
    id: 'seafood',
    index: 4,
    title: l('魚介', 'Seafood'),
    diff: l('貝や魚卵の旨味汁を引き出す。塩は控えめ（多くは1.0%未満）、乳製品なしで乳化。', 'Extract briny juices from shellfish or roe; keep salt low (often <1.0%) and emulsify without dairy.'),
    count: 9,
  },
  {
    id: 'emulsion',
    index: 5,
    title: l('火を止めた乳化・チーズ・ペースト', 'Off-Heat Emulsion, Cheese & Pesto'),
    diff: l('火から外す（またはごく弱火）でチーズ・卵・生のペーストをゆで汁と乳化。分離も焦げもさせない。', 'Take the pan off the heat (or use the barest flame) to emulsify cheese, egg or raw pesto with pasta water — no curdling, no scorching.'),
    count: 10,
  },
  {
    id: 'ragu',
    index: 6,
    title: l('煮込みとラグー', 'Slow-Simmered & Ragù'),
    diff: l('ソースは別に事前に仕込み、最後の T-0m のマンテカトゥーラだけ基本ループに合流する。', 'Make the sauce separately in advance; it joins the Base Loop only at the final T-0m mantecatura.'),
    count: 8,
  },
];

export const bases: Record<BaseId, L> = {
  oil: l('オイル', 'Oil'),
  tomato: l('トマト', 'Tomato'),
  butter: l('バター', 'Butter'),
  dairy: l('チーズ・卵', 'Cheese & egg'),
  nut: l('ナッツ・ペースト', 'Nut & pesto'),
  meat: l('肉・ラグー', 'Meat & ragù'),
};

export const tags: Record<TagId, L> = {
  garlic: l('にんにく', 'Garlic'),
  chili: l('唐辛子', 'Chili'),
  anchovy: l('アンチョビ', 'Anchovy'),
  tomato: l('トマト', 'Tomato'),
  'cured-pork': l('グアンチャーレ・パンチェッタ', 'Guanciale & pancetta'),
  sausage: l('サルシッチャ', 'Sausage'),
  meat: l('肉', 'Meat'),
  shellfish: l('貝・甲殻類・いか', 'Shellfish & squid'),
  fish: l('魚', 'Fish'),
  vegetable: l('野菜', 'Vegetables'),
  legume: l('豆', 'Legumes'),
  mushroom: l('きのこ', 'Mushrooms'),
  pecorino: l('ペコリーノ', 'Pecorino'),
  parmigiano: l('パルミジャーノ', 'Parmigiano'),
  cheese: l('その他のチーズ', 'Other cheese'),
  egg: l('卵', 'Egg'),
  butter: l('バター', 'Butter'),
  cream: l('生クリーム・牛乳', 'Cream & milk'),
  nuts: l('ナッツ', 'Nuts'),
  herbs: l('ハーブ', 'Herbs'),
  citrus: l('柑橘', 'Citrus'),
  wine: l('ワイン', 'Wine'),
};

export interface TimeBucket {
  id: string;
  label: L;
  test: (min: number) => boolean;
}

export const timeBuckets: TimeBucket[] = [
  { id: 'quick', label: l('20分以内', '≤ 20 min'), test: (m) => m <= 20 },
  { id: 'medium', label: l('21〜45分', '21–45 min'), test: (m) => m > 20 && m <= 45 },
  { id: 'slow', label: l('46分以上（仕込み）', '46 min+ (advance prep)'), test: (m) => m > 45 },
];
