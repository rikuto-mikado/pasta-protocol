# LA PASTA

*58 Authentic Italian Classics.* A monochrome A4 handbook in Japanese and English, built from a single bilingual dataset, plus a one-page site to download it.

Every dish is written as a difference from **The Base Loop** (基本ループ): one shared method for boiling, infusing, emulsifying and the mantecatura. Each recipe adds its parameters, a 100 g-pasta ingredient list and a countdown timeline anchored to draining (`T-0m`).

## Commands

```bash
npm install
npm run dev     # landing page at /, print route at /book.html?lang=ja|en
npm run build   # type check → validate 58 recipes → static site in dist/
npm run pdf     # rebuild public/pdf/la-pasta-{ja,en}.pdf with headless Chrome (+ dist/)
```

`npm run pdf` stops with an error if any recipe overflows its half-page slot or the page count doesn't match the layout. It also writes the page count and file size to `src/data/editions.json`, which the landing page displays. Set `CHROME_PATH` if Chrome isn't detected automatically.

## Structure

```
index.html · src/landing.ts       the publication landing page (JP / EN downloads, 58-dish index)
book.html  · src/book.ts          print route that renders one A4 edition
src/render/print.ts               Cover · Contents · The Base Loop · 2 recipes per page
src/render/spec.ts                one recipe block (meta strip, ingredients, timeline axis)
src/render/pasta-art.ts           self-drawn 1px line drawings of 16 pasta shapes
src/data/recipes/m1…m6-*.ts       the 58 dishes (every text field is { ja, en })
src/data/baseLoop.ts              The Base Loop (defined once)
scripts/validate.ts               build gate: 58 entries, ja+en completeness, timelines, drawings
scripts/build-pdf.mjs             PDF build + layout gate
public/pdf/                       the distributed editions
```

## Content rules

The catalog contains only real, established Italian dishes. All wording is original and kept concise. There are no photographs; all line art is self-drawn.

## License

Released into the public domain under **CC0 1.0 Universal** (`LICENSE`). Free to use, print, adapt, and redistribute without attribution.
