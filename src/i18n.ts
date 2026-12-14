import type { L, Lang } from './types.ts';
import { l } from './data/dsl.ts';

export const BRAND = 'LA PASTA';
export const SUBTITLE = '58 Authentic Italian Classics';

export const ui = {
  edition: l('日本語版', 'English Edition'),
  subtitleLocal: l('本場イタリアの古典パスタ 58皿', '58 Authentic Italian Classics'),
  baseLoop: l('基本ループ', 'The Base Loop'),
  baseLoopLead: l(
    'すべての皿が共有する調理の流れ。各レシピはここからの差分だけを記す。',
    'The cooking method every dish shares. Each recipe records only its difference from it.',
  ),
  contents: l('目次', 'Contents'),
  module: l('モジュール', 'Module'),
  base: l('ベース', 'Base'),
  salt: l('塩', 'Salt'),
  water: l('ゆで汁', 'Water'),
  ladle: l('杯', 'ladle'),
  ladles: l('杯', 'ladles'),
  time: l('時間', 'Time'),
  aromatics: l('香味', 'Aromatics'),
  finishers: l('仕上げ', 'Finish'),
  ingredients: l('材料 · パスタ100g', 'Ingredients · 100 g pasta'),
  timeline: l('タイムライン · 湯切り＝T-0m', 'Timeline · drain = T-0m'),
  note: l('要点', 'Note'),
  prep: l('仕込', 'Prep'),
  modulesOverview: l('6つのモジュール', 'Six Modules'),
  colophon: l('58皿 · 乾燥パスタ100g基準 · A4', '58 Authentic Italian Classics · 100g Baseline · A4'),
} satisfies Record<string, L>;

export type UiKey = keyof typeof ui;

export const t = (key: UiKey, lang: Lang): string => ui[key][lang];
export const tr = (v: L, lang: Lang): string => v[lang];
