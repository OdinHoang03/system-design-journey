// Builds one self-contained HTML preview of the /story page: node scripts/journey-preview.mjs out/story-preview-vi.html vi
import {readFileSync, writeFileSync} from 'node:fs';
import {localize, storyHtml, enhanceSource} from '../src/journey/storyHtml.mjs';

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url)));
const data = read('../src/data/journey/timeline.json');
const i18n = read('../src/data/journey/i18n.json');
const css = readFileSync(new URL('../src/css/journey.css', import.meta.url), 'utf8');
const out = process.argv[2] || 'out/story-preview.html';
const lang = process.argv[3] || 'vi';
const d = localize(data, i18n, lang);
writeFileSync(out, `<!doctype html><html lang="${lang === 'zh' ? 'zh-Hans' : lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${d.ui.page_title}</title><style>body{margin:0;background:#191B19}${css}</style></head><body>${storyHtml(d)}<script>${enhanceSource}</script></body></html>`);
console.log('wrote', out);
