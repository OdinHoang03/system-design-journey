// Pure functions: timeline data -> HTML string. Used by the Docusaurus page (SSR-safe),
// by the blog charts and by scripts/journey-preview.mjs (single-file preview).
// Design: Indie Web / Y2K nostalgia (Win98-style windows, marquee, counter, 88x31 badges).

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const LOCALE = {vi: 'vi-VN', en: 'en-US', zh: 'zh-CN'};
const fmtN = (n, lang) => n.toLocaleString(LOCALE[lang] || 'vi-VN');
const dot = (d) => d.split('-').reverse().join('.');
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => (k in v ? v[k] : `{${k}}`));

/** Merge the Vietnamese source data with the translation overlay of `lang`. */
export function localize(data, i18n, lang = 'vi') {
  const ui = {...i18n.vi.ui, ...(i18n[lang]?.ui || {})};
  const ov = lang === 'vi' ? null : i18n[lang];
  const phases = data.phases.map((p, i) => ({...p, ...(ov ? ov.phases[i] : {})}));
  const milestones = data.milestones.map((m, i) => {
    const o = ov && ov.milestones.find((x) => x.id === m.id);
    return o ? {...m, title: o.title, story: o.story, evidence: {...m.evidence, label: o.evidence_label}} : m;
  });
  const gallery = (data.gallery || []).map((g) => ({...g, ...(ov?.gallery?.find((x) => x.id === g.id) || {})}));
  return {...data, phases, milestones, gallery, ui, lang, scope: ov?.scope || data.scope, privacy: ov?.privacy || data.privacy};
}

export function monthChart(series, ui, lang = 'vi', from = '2023-01') {
  const rows = series.filter((s) => s.month >= from);
  const W = 960, H = 320, L = 44, R = 12, T = 16, B = 44;
  const iw = W - L - R, ih = H - T - B, step = iw / rows.length, bw = Math.max(3, step * 0.38);
  const max = Math.max(...rows.map((r) => Math.max(r.pull_requests, r.github_public_commits)), 1);
  const top = Math.ceil(max / 100) * 100;
  const y = (v) => T + ih - (v / top) * ih;
  let g = '';
  for (let t = 0; t <= top; t += top / 4) g += `<line class="jr-grid" x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}"/><text class="jr-ax" x="${L - 6}" y="${y(t) + 4}" text-anchor="end">${Math.round(t)}</text>`;
  let bars = '', lbl = '';
  rows.forEach((r, i) => {
    const x = L + i * step + step / 2, mo = ui.months[+r.month.slice(5) - 1];
    const tip = fill(ui.tip, {m: `${mo} ${r.month.slice(0, 4)}`, pr: r.pull_requests, cm: r.github_public_commits});
    bars += `<g><title>${esc(tip)}</title>` +
      `<rect class="jr-bar-pr" x="${x - bw - 0.5}" y="${y(r.pull_requests)}" width="${bw}" height="${T + ih - y(r.pull_requests)}" rx="1.5"/>` +
      `<rect class="jr-bar-cm" x="${x + 0.5}" y="${y(r.github_public_commits)}" width="${bw}" height="${T + ih - y(r.github_public_commits)}" rx="1.5"/></g>`;
    if (r.month.endsWith('-01') || r.month.endsWith('-07')) lbl += `<text class="jr-ax" x="${x}" y="${H - 22}" text-anchor="middle">${esc(mo)}</text>` + (r.month.endsWith('-01') ? `<text class="jr-ax jr-ax-y" x="${x}" y="${H - 6}" text-anchor="middle">${r.month.slice(0, 4)}</text>` : '');
  });
  const table = rows.filter((r) => r.pull_requests || r.github_public_commits).map((r) => `<tr><td>${r.month}</td><td>${r.pull_requests}</td><td>${r.github_public_commits}</td></tr>`).join('');
  return `<figure class="jr-fig"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(ui.chart_aria)}">${g}${bars}${lbl}</svg>` +
    `<figcaption><span class="jr-key jr-key-pr"></span>${esc(ui.legend_pr)} <span class="jr-key jr-key-cm"></span>${esc(ui.legend_cm)}</figcaption>` +
    `<details class="jr-det"><summary>${esc(ui.table_summary)}</summary><table><thead><tr><th>${esc(ui.th_month)}</th><th>${esc(ui.th_pr)}</th><th>${esc(ui.th_cm)}</th></tr></thead><tbody>${table}</tbody></table></details></figure>`;
}

export function foldyChart(byProject, ui, lang = 'vi') {
  const tot = {};
  Object.values(byProject).forEach((m) => Object.entries(m).forEach(([k, v]) => (tot[k] = (tot[k] || 0) + v)));
  const rows = Object.entries(tot).sort((a, b) => b[1] - a[1]);
  const max = rows[0][1], total = Object.values(tot).reduce((a, b) => a + b, 0);
  const name = (k) => (k === '' || k === 'chưa phân loại' ? ui.unclassified : k);
  return `<figure class="jr-fig"><div class="jr-hbars" role="img" aria-label="${esc(ui.foldy_aria)}">` +
    rows.map(([k, v]) => `<div class="jr-hrow"><span class="jr-hname">${esc(name(k))}</span><span class="jr-htrack"><span class="jr-hfill" style="width:${(v / max * 100).toFixed(1)}%"></span></span><b>${fmtN(v, lang)}</b></div>`).join('') +
    `</div><figcaption>${esc(fill(ui.foldy_caption, {total: fmtN(total, lang)}))}</figcaption></figure>`;
}

function shot(item, ui, img) {
  if (!item.image || !img) return '';
  if (!item.site) return `<figure class="jr-shot"><span class="jr-shot-bar">${esc(item.image_label || '')}</span><img src="${esc(img(item.image))}" alt="${esc(ui.shot_alt)}: ${esc(item.image_label || '')}" loading="lazy" width="960"></figure>`;
  return `<a class="jr-shot" href="${esc(item.site)}" target="_blank" rel="noopener"><span class="jr-shot-bar">${esc(item.site.replace(/^https?:\/\//, ''))}</span><img src="${esc(img(item.image))}" alt="${esc(ui.shot_alt)}: ${esc(item.site)}" loading="lazy" width="960" height="540"></a>`;
}

function card(m, ui, n, img) {
  const ev = m.evidence;
  const link = ev.url ? `<a href="${esc(ev.url)}" target="_blank" rel="noopener">${esc(ev.label)}</a>` : `<span>${esc(ev.label)}</span>`;
  const file = m.project.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'memory';
  return `<article class="jr-win jr-card jr-reveal${m.kind === 'foldy' ? ' jr-card-foldy' : ''}"><div class="jr-bar"><span>${dot(m.date)}  ~/${file}.html</span><i aria-hidden="true">_ □ ×</i></div>` +
    `<div class="jr-in-win"><div class="jr-proj"><span class="jr-no-card">#${String(n).padStart(2, '0')}</span> ${esc(m.project)}${m.visibility === 'private' ? ` <em>[${esc(ui.private)}]</em>` : ''}${m.kind === 'foldy' ? ` <b class="jr-new">${esc(ui.new_badge)}</b>` : ''}</div><h3>${esc(m.title)}</h3><p>${esc(m.story)}</p>${shot(m, ui, img)}${(m.extra_images || []).map((e) => shot(e, ui, img)).join('')}${m.site && !m.image ? `<div class="jr-site">${esc(ui.visit)} » <a href="${esc(m.site)}" target="_blank" rel="noopener">${esc(m.site.replace(/^https?:\/\//, ''))}</a></div>` : ''}` +
    `<div class="jr-ev">${esc(ui.evidence)} » ${link}</div></div></article>`;
}

const ARC = [['2021-11-08', 'arc1'], ['2023-04-04', 'arc2'], ['2024-10-07', 'arc3'], ['2026-03-12', 'arc4'], ['2026-12-17', 'arc5']];

export function storyHtml(data, opts = {}) {
  const ui = data.ui, lang = data.lang || 'vi', t = data.totals;
  const h1 = esc(ui.h1).replace(/commit/i, (m) => `<i>${m}</i>`);
  const badges = [[fmtN(t.public_commits, lang), ui.tile_commits], [fmtN(t.pull_requests, lang), ui.tile_prs], [fmtN(t.foldy_tasks, lang), ui.tile_tasks], [String(data.phases.length), ui.tile_phases]];
  let n = 0;
  const phases = data.phases.map((p, i) => {
    const ms = data.milestones.filter((m) => m.month >= p.range[0] && m.month <= p.range[1]);
    return `<section class="jr-phase" id="${p.id}"><header class="jr-reveal"><hr class="jr-rule"><div class="jr-chap"><b>${esc(ui.phase_label)} ${String(i + 1).padStart(2, '0')}</b> ${p.range[0].slice(0, 4)}–${p.range[1].slice(0, 4)}</div><h2>${esc(p.name)}</h2><p>${esc(p.tone)}</p></header>` +
      `<div class="jr-line">${ms.map((m) => card(m, ui, ++n, opts.img)).join('')}</div>` +
      (p.id === 'foldy' ? `<div class="jr-win jr-reveal"><div class="jr-bar"><span>foldy-tasks.exe</span><i aria-hidden="true">_ □ ×</i></div><div class="jr-in-win">${foldyChart(data.foldy_by_project, ui, lang)}</div></div>` : '') + `</section>`;
  }).join('');
  const gallery = (data.gallery || []).length && opts.img ? `<section class="jr-sec jr-reveal"><hr class="jr-rule"><div class="jr-chap"><b>${esc(ui.gallery_title)}</b></div><h2>${esc(ui.gallery_title)}</h2><p class="jr-muted">${esc(ui.gallery_desc)}</p><div class="jr-gallery">${data.gallery.map((g) => `<figure class="jr-win"><div class="jr-bar"><span>${g.year}  ~/${esc(g.name)}</span><i aria-hidden="true">_ □ ×</i></div><div class="jr-in-win">${shot(g, ui, opts.img)}<figcaption>${esc(g.caption)}</figcaption></div></figure>`).join('')}</div></section>` : '';
  const arc = ARC.map(([d, k], i) => `<li><span class="jr-arc-n">${i + 1}</span><span class="jr-arc-d">${dot(d)}</span><b>${esc(ui[k])}</b></li>`).join('');
  return `<div class="jr jr-page" id="top" lang="${lang === 'zh' ? 'zh-Hans' : lang}">
<div class="jr-wrap">
<div class="jr-marquee" aria-hidden="true"><span>${esc(ui.marquee)}</span></div>
<header class="jr-win jr-cover"><div class="jr-bar"><span>~/journey/index.html</span><i aria-hidden="true">_ □ ×</i></div><div class="jr-in-win">
<p class="jr-eyebrow">${esc(ui.archive_vol)} · ${esc(ui.eyebrow)}</p><h1>${h1}</h1><p class="jr-lead">${esc(ui.lead)}</p>
<div class="jr-stamp" aria-hidden="true">${esc(ui.stamp)}</div>
<ul class="jr-badges">${badges.map(([v, l]) => `<li><b>${v}</b><span>${esc(l)}</span></li>`).join('')}</ul>
<div class="jr-counter"><span class="jr-digits">${String(t.foldy_tasks).padStart(6, '0')}</span> ${esc(ui.counter)} · ${esc(ui.updated)} ${dot(data.generated)}</div>
${opts.blogHref ? `<a class="jr-btn" href="${esc(opts.blogHref)}">${esc(ui.button)} »</a>` : ''}
</div></header>
<section class="jr-arc jr-reveal"><h2 class="jr-kicker">${esc(ui.arc_title)}</h2><ol>${arc}</ol></section>
${phases}
${gallery}
<section class="jr-sec jr-reveal"><hr class="jr-rule"><div class="jr-chap"><b>${esc(ui.appendix_kicker)}</b></div><h2>${esc(ui.chart_title)}</h2><p class="jr-muted">${esc(ui.chart_desc)}</p><div class="jr-win"><div class="jr-bar"><span>stats.exe</span><i aria-hidden="true">_ □ ×</i></div><div class="jr-in-win">${monthChart(data.series, ui, lang)}</div></div></section>
<footer class="jr-sec jr-reveal jr-end"><hr class="jr-rule"><h2>${esc(ui.end_title)}</h2><p>${esc(fill(ui.end_today, {date: dot(data.generated)}))} ${esc(ui.end_text)}</p>
<p class="jr-muted jr-src">${esc(ui.sources)}: ${esc(data.scope)}. ${esc(data.privacy)}</p>
<div class="jr-colophon"><span class="jr-88">${esc(ui.best_viewed)}</span><span>${esc(ui.made)}</span><a href="#top" class="jr-top">${esc(ui.back_top)}</a></div></footer>
</div></div>`;
}

// Tiny progressive enhancement: fade/slide cards in as they scroll into view.
export const enhanceSource = `(function(){var r=document.querySelector('.jr');if(r)r.classList.add('jr-js');var els=document.querySelectorAll('.jr-reveal');if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches){els.forEach(function(e){e.classList.add('jr-in')});return}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('jr-in');io.unobserve(e.target)}})},{threshold:.12});els.forEach(function(e){io.observe(e)})})();`;
