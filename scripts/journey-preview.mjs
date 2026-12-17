// Builds one self-contained HTML preview of the /story page: node scripts/journey-preview.mjs out/story-preview-vi.html vi
import {readFileSync, writeFileSync} from 'node:fs';
import {localize, storyHtml, enhanceSource} from '../src/journey/storyHtml.mjs';

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url)));
const data = read('../src/data/journey/timeline.json');
const i18n = read('../src/data/journey/i18n.json');
const css = readFileSync(new URL('../src/css/journey.css', import.meta.url), 'utf8');
const lang = process.argv[3] || 'vi';
const fontFile = (pkg, name) => readFileSync(new URL(`../node_modules/${pkg}/files/${name}`, import.meta.url)).toString('base64');
const face = (family, weight, pkg, file, range) => `@font-face{font-family:'${family}';font-weight:${weight};font-style:normal;font-display:swap;src:url(data:font/woff2;base64,${fontFile(pkg, file)}) format('woff2');unicode-range:${range}}`;
const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const VI = 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB';
const fonts = ['latin', 'vietnamese'].map((s, i) => [
  face('Space Grotesk Variable', '300 700', '@fontsource-variable/space-grotesk', `space-grotesk-${s}-wght-normal.woff2`, i ? VI : LATIN),
  ...(lang === 'vi' ? ['400', '700'].map((w) => face('Be Vietnam Pro', w, '@fontsource/be-vietnam-pro', `be-vietnam-pro-${s}-${w}-normal.woff2`, i ? VI : LATIN)) : i ? [] : [face('DM Sans Variable', '100 1000', '@fontsource-variable/dm-sans', 'dm-sans-latin-wght-normal.woff2', LATIN)]),
  face('IBM Plex Mono', '400', '@fontsource/ibm-plex-mono', `ibm-plex-mono-${s}-400-normal.woff2`, i ? VI : LATIN),
  face('IBM Plex Mono', '600', '@fontsource/ibm-plex-mono', `ibm-plex-mono-${s}-600-normal.woff2`, i ? VI : LATIN),
].join('')).join('');
const out = process.argv[2] || 'out/story-preview.html';
const d = localize(data, i18n, lang);
writeFileSync(out, `<!doctype html><html lang="${lang === 'zh' ? 'zh-Hans' : lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${d.ui.page_title}</title><style>${fonts}body{margin:0;background:#1f7a6d}${css}</style></head><body>${storyHtml(d, {img: (n) => `data:image/jpeg;base64,${readFileSync(new URL(`../static/img/journey/${n}.jpg`, import.meta.url)).toString('base64')}`})}<script>${enhanceSource}</script></body></html>`);
console.log('wrote', out);
