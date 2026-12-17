// Builds one self-contained HTML preview of the /story page: node scripts/journey-preview.mjs out/story-preview.html
import {readFileSync, writeFileSync} from 'node:fs';
import {storyHtml, enhanceSource} from '../src/journey/storyHtml.mjs';

const data = JSON.parse(readFileSync(new URL('../src/data/journey/timeline.json', import.meta.url)));
const css = readFileSync(new URL('../src/css/journey.css', import.meta.url), 'utf8');
const base = `body{margin:0;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}h1,h2,h3{line-height:1.25}
.button{display:inline-block;padding:.8rem 1.4rem;border-radius:8px;background:#ebedf0;color:#1c1e21;font-weight:700}
@media (prefers-color-scheme:dark){.jr{--jr-bg:#1b1b1d;--jr-surf:#242526;--jr-fg:#e3e3e3;--jr-mut:#b0b3b8;--jr-bd:#444;--jr-p:#25c2a0;--jr-acc:#f0b44c}body{background:#1b1b1d}}`;
const out = process.argv[2] || 'out/story-preview.html';
writeFileSync(out, `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bản nháp: Hơn hai năm nhìn lại</title><style>${base}${css}</style></head><body>${storyHtml(data)}<script>${enhanceSource}</script></body></html>`);
console.log('wrote', out);
