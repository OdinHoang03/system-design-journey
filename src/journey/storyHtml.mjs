// Pure functions: timeline data -> HTML string. Used by the Docusaurus page (SSR-safe)
// and by scripts/journey-preview.mjs (single-file preview), so both render the same story.

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const MONTHS = ['Th1', 'Th2', 'Th3', 'Th4', 'Th5', 'Th6', 'Th7', 'Th8', 'Th9', 'Th10', 'Th11', 'Th12'];
const fmt = (n) => n.toLocaleString('vi-VN');
const dateVi = (d) => d.split('-').reverse().join('/');

export function monthChart(series, from = '2023-01') {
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
    const x = L + i * step + step / 2;
    const tip = `${MONTHS[+r.month.slice(5) - 1]}/${r.month.slice(0, 4)}: ${r.pull_requests} PR, ${r.github_public_commits} commit công khai`;
    bars += `<g><title>${esc(tip)}</title>` +
      `<rect class="jr-bar-pr" x="${x - bw - 0.5}" y="${y(r.pull_requests)}" width="${bw}" height="${T + ih - y(r.pull_requests)}" rx="1.5"/>` +
      `<rect class="jr-bar-cm" x="${x + 0.5}" y="${y(r.github_public_commits)}" width="${bw}" height="${T + ih - y(r.github_public_commits)}" rx="1.5"/></g>`;
    if (r.month.endsWith('-01') || r.month.endsWith('-07')) lbl += `<text class="jr-ax" x="${x}" y="${H - 22}" text-anchor="middle">${MONTHS[+r.month.slice(5) - 1]}</text>` + (r.month.endsWith('-01') ? `<text class="jr-ax jr-ax-y" x="${x}" y="${H - 6}" text-anchor="middle">${r.month.slice(0, 4)}</text>` : '');
  });
  const table = rows.filter((r) => r.pull_requests || r.github_public_commits).map((r) => `<tr><td>${r.month}</td><td>${r.pull_requests}</td><td>${r.github_public_commits}</td></tr>`).join('');
  return `<figure class="jr-fig"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Biểu đồ số pull request và commit công khai theo tháng từ 2023 đến 12/2026">${g}${bars}${lbl}</svg>` +
    `<figcaption><span class="jr-key jr-key-pr"></span>Pull request (gồm repo private) <span class="jr-key jr-key-cm"></span>Commit công khai theo tháng</figcaption>` +
    `<details class="jr-det"><summary>Xem số liệu dạng bảng</summary><table><thead><tr><th>Tháng</th><th>PR</th><th>Commit công khai</th></tr></thead><tbody>${table}</tbody></table></details></figure>`;
}

export function foldyChart(byProject) {
  const tot = {};
  Object.values(byProject).forEach((m) => Object.entries(m).forEach(([k, v]) => (tot[k] = (tot[k] || 0) + v)));
  const rows = Object.entries(tot).sort((a, b) => b[1] - a[1]);
  const max = rows[0][1];
  const label = {'': 'chưa phân loại', 'chưa phân loại': 'chưa phân loại'};
  return `<figure class="jr-fig"><div class="jr-hbars" role="img" aria-label="Số task Foldy theo dự án">` +
    rows.map(([k, v]) => `<div class="jr-hrow"><span class="jr-hname">${esc(label[k] ?? k)}</span><span class="jr-htrack"><span class="jr-hfill" style="width:${(v / max * 100).toFixed(1)}%"></span></span><b>${fmt(v)}</b></div>`).join('') +
    `</div><figcaption>Task Foldy theo dự án, 26/10 đến 17/12/2026 (tổng ${fmt(Object.values(tot).reduce((a, b) => a + b, 0))})</figcaption></figure>`;
}

function card(m) {
  const ev = m.evidence;
  const link = ev.url ? `<a href="${esc(ev.url)}" target="_blank" rel="noopener">${esc(ev.label)}</a>` : `<span>${esc(ev.label)}</span>`;
  return `<article class="jr-card jr-reveal${m.kind === 'foldy' ? ' jr-card-foldy' : ''}"><div class="jr-date">${dateVi(m.date)}</div>` +
    `<div class="jr-body"><div class="jr-proj">${esc(m.project)}${m.visibility === 'private' ? ' <em>· repo riêng tư</em>' : ''}</div><h3>${esc(m.title)}</h3><p>${esc(m.story)}</p><div class="jr-ev">Dẫn chứng: ${link}</div></div></article>`;
}

export function storyHtml(data, opts = {}) {
  const t = data.totals;
  const tiles = [[fmt(t.public_commits), 'commit công khai'], [fmt(t.pull_requests), 'pull request'], [fmt(t.foldy_tasks), 'task trên Foldy trong 52 ngày'], ['5', 'chặng đường đã qua']];
  const phases = data.phases.map((p, i) => {
    const ms = data.milestones.filter((m) => m.month >= p.range[0] && m.month <= p.range[1]);
    return `<section class="jr-phase" id="${p.id}"><header class="jr-reveal"><span class="jr-no">Chặng ${i + 1}</span><h2>${esc(p.name)}</h2><p>${esc(p.tone)}</p></header>` +
      `<div class="jr-line">${ms.map(card).join('')}</div>` +
      (p.id === 'foldy' ? foldyChart(data.foldy_by_project) : '') + `</section>`;
  }).join('');
  return `<div class="jr">
<header class="jr-hero"><div class="jr-wrap"><p class="jr-eyebrow">Ngoảnh lại 2021 – 2026</p><h1>Hơn hai năm, từ dòng <i>commit</i> đầu tiên đến Foldy</h1>
<p class="jr-lead">Một dev, vài chục repo và những mùa bận rộn nối dài. Cuộn xuống để lần lại từng cột mốc.</p>
<div class="jr-tiles">${tiles.map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join('')}</div>
${opts.blogHref ? `<a class="button button--secondary button--lg" href="${esc(opts.blogHref)}">Đọc theo mạch chuyện</a>` : ''}</div></header>
<main class="jr-wrap">
<section class="jr-sec jr-reveal"><h2>Nhịp làm việc qua từng tháng</h2><p class="jr-muted">Mỗi cặp cột là một tháng. Cột commit trống chỉ là tháng đó không có commit công khai — commit trong repo private không hiện ở đây, còn số PR thì vẫn có.</p>${monthChart(data.series)}</section>
${phases}
<section class="jr-sec jr-reveal jr-end"><h2>Còn bây giờ</h2><p>Hôm nay là ${dateVi(data.generated)}. Foldy đang giữ sổ cho mọi đầu việc, hàng chục repo cùng chạy đều, và vẫn còn chỗ cho dự án kế tiếp.</p>
<p class="jr-muted">Nguồn: ${esc(data.scope)}. ${esc(data.privacy)}</p></section>
</main></div>`;
}

// Tiny progressive enhancement: fade/slide cards in as they scroll into view.
export const enhanceSource = `(function(){var r=document.querySelector('.jr');if(r)r.classList.add('jr-js');var els=document.querySelectorAll('.jr-reveal');if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches){els.forEach(function(e){e.classList.add('jr-in')});return}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('jr-in');io.unobserve(e.target)}})},{threshold:.15});els.forEach(function(e){io.observe(e)})})();`;
