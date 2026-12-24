/* GovLeaseAI demonstration app. All state lives in this tab; nothing is sent anywhere. */
{
const $ = id => document.getElementById(id), {site, type, money, moneyK, esc, miles} = GL, view = $('view');
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

/* ---------- state ---------- */
let S;
const fresh = () => ({
  reqs: GL.REQUESTS.map(r => ({...r, status: 'Open'})), skip: new Set(), pickReq: 'DEMO-PR-2043', transfers: [], openT: null,
  log: [['Morning extract read', GL.ASSETS.length + ' property records, ' + GL.REQUESTS.length + ' purchase requests'], ['3 records set aside', 'Waiting for a person in Normalization']],
  words: {}, queue: QUEUE.map(q => ({...q})), siteSel: null, askQ: 'idle excavators near Houston', raw: RAW[0], condAsset: null, damage: new Set(), agree: true,
  f: {q: '', type: '', org: '', status: 'Idle'}
});
const RAW = ['EXCAVATOR HYD 22T, FT SILL, STATUS IDLE, LAST DISPATCH 14 JUL, SER 4471', 'PWR UNIT 500KW DSL SKID, FT BLISS, NOT USED SINCE MAR, SER 0193', 'GRADER, COND FMC-HR', 'LDR WHL 3CY, CAMP LEJEUNE, IN USE, 2210 HRS, SER 8820'];
const QUEUE = [
  {id: 'Q1', raw: 'PWR UNIT 500KW DSL SKID, FT BLISS, NOT USED SINCE MAR', issue: '“PWR UNIT” is not a known equipment name for this source.', word: 'pwr unit', to: 'gen', tip: 'Read “PWR UNIT” as a generator set.'},
  {id: 'Q2', raw: 'LDR WHL 3CY, CAMP LEJEUNE, IN USE, 2210 HRS', issue: '“LDR WHL” does not match the equipment list.', word: 'ldr whl', to: 'ldr', tip: 'Read “LDR WHL” as a wheel loader.'},
  {id: 'Q3', raw: 'TRK LIFT RT 10K, NORFOLK, PARKED', issue: '“TRK LIFT RT” could be a truck or a forklift.', word: 'trk lift rt', to: 'fkl', tip: 'Read “TRK LIFT RT” as a rough-terrain forklift.'}
];
const log = (a, b) => { S.log.unshift([a, b]); if (S.log.length > 12) S.log.pop(); };
let tt; const toast = t => { const x = $('toast'); x.textContent = t; x.hidden = false; clearTimeout(tt); tt = setTimeout(() => x.hidden = true, 4200); };

/* ---------- shared pieces ---------- */
const best = r => GL.matches(r, S.skip)[0];
/* One idle item can fill only one request, so savings are never counted twice. */
function plan() {
  const used = new Set(), out = [], open = S.reqs.filter(r => r.status === 'Open').map(r => GL.matches(r, S.skip)).flat().sort((a, b) => b.total - a.total), done = new Set();
  for (const t of S.transfers) used.add(t.m.asset.id);
  for (const m of open) if (!used.has(m.asset.id) && !done.has(m.req.id)) { used.add(m.asset.id); done.add(m.req.id); out.push(m); }
  return out;
}
const tagFor = s => ({Idle: 'idle', 'In use': 'ok', Reserved: 'bl', Flagged: 'flagd', Accepted: 'ok', 'Purchase may proceed': 'bl', 'In transit': 'bl', Delivered: 'ok'}[s] || '');
const tag = s => `<span class="tag ${tagFor(s)}">${esc(s)}</span>`;
const statusOf = r => r.status !== 'Open' ? r.status : best(r) ? 'Flagged' : 'Purchase may proceed';
const opts = (a, sel, all) => (all ? `<option value="">${all}</option>` : '') + a.map(([v, t]) => `<option value="${v}" ${v === sel ? 'selected' : ''}>${esc(t)}</option>`).join('');
const TY = GL.TYPES.map(t => [t.id, t.name]), SI = GL.SITES.map(s => [s.id, s.name]), OR = GL.orgs.map(o => [o, o]);
const table = (heads, rows, cls = 'stack') => `<div class="tablew"><table class="${cls}"><thead><tr>${heads.map(h => `<th scope="col"${h[0] === '#' ? ' class="num"' : ''}>${h.replace('#', '') || '<span class="sr">Action</span>'}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${heads[i].replace('#', '')}"${heads[i] === '' ? ' class="act"' : heads[i][0] === '#' ? ' class="num"' : ''}>${heads[i] === '' ? c : `<span>${c}</span>`}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const bars = (m, showUp) => `<div class="fb">${GL.FACTORS.map(f => { const v = Math.round(m.f[f.k] * 100); return `<div class="${showUp && GL.learned().includes(f.k) ? 'up' : ''}"><span>${f.name}</span><i style="--w:${v}%"></i><b>${v}</b></div>`; }).join('')}<div><span>Data confidence</span><i style="--w:${m.asset.quality}%;--c:var(--ink)"></i><b>${m.asset.quality}</b></div></div>`;

const Y = '#f7bd24', K = '#20262b', wheel = (x, r) => `<circle cx="${x}" cy="${46 - r}" r="${r}" fill="${K}"/><circle cx="${x}" cy="${46 - r}" r="${r * .4}" fill="#fff"/>`, track = (x, w) => `<rect x="${x}" y="35" width="${w}" height="11" rx="5.5" fill="${K}"/>`;
const ICON = {
  gen: `<path d="M8 14h60v24H8Z" fill="#667a55"/><path d="M6 11h64v4H6Z" fill="${K}"/><path d="M14 20h18v2H14Zm0 5h18v2H14Zm0 5h18v2H14Z" fill="${K}"/><path d="M42 19h12v14H42Z" fill="#fff"/>${wheel(24, 5)}${wheel(54, 5)}`,
  exc: `<path d="M40 24C36 14 30 8 24 7L10 9l-6 26 5 2L15 14l9-1c5 2 8 8 12 17Z" fill="${Y}"/><path d="M4 33l8 3 2 7-10 2-2-3Z" fill="${K}"/>${track(32, 38)}<path d="M38 33V15h12l3 8h17v10Z" fill="${Y}"/><path d="M41 18h7v9h-7Z" fill="#fff"/>`,
  doz: `<path d="M3 20c4 6 4 18 0 25l5 1V19Z" fill="${K}"/><path d="M6 36h18v3H6Z" fill="${K}"/><path d="M20 34V22h20l3-12h15v24Z" fill="${Y}"/><path d="M45 14h9v9H43Z" fill="#fff"/>${track(16, 48)}`,
  grd: `<path d="M8 26 46 18v5L10 30Z" fill="${Y}"/><path d="M44 33V8h12v12h15v13Z" fill="${Y}"/><path d="M47 11h6v10h-6Z" fill="#fff"/><path d="M24 30l8 11h3l-7-12Z" fill="${K}"/>${wheel(11, 6)}${wheel(50, 6)}${wheel(65, 6)}`,
  ldr: `<path d="M2 24h14l4 12-6 6H4Z" fill="${K}"/><path d="M14 34 34 18l3 4-20 16Z" fill="${Y}"/><path d="M32 34V22h8V9h14v12h17v13Z" fill="${Y}"/><path d="M43 12h8v9h-8Z" fill="#fff"/>${wheel(35, 8)}${wheel(62, 8)}`,
  bho: `<path d="M2 28h10l4 8-6 6H3Z" fill="${K}"/><path d="M12 36 28 24l3 4-17 11Z" fill="${Y}"/><path d="M26 34V20h10V8h14v14h6v12Z" fill="${Y}"/><path d="M39 11h8v9h-8Z" fill="#fff"/><path d="M54 28 62 9l12 14-2 14h-3l1-13-7-9-5 15Z" fill="${Y}"/><path d="M66 36h8v6h-8Z" fill="${K}"/>${wheel(31, 6)}${wheel(50, 8)}`,
  skd: `<path d="M4 34h14l2 8H4Z" fill="${K}"/><path d="M18 40 46 14l14 2v5l-13-1-26 24Z" fill="#d99a0b"/><path d="M24 36V10h20l4 6h12v20Z" fill="${Y}"/><path d="M28 14h13v12H28Z" fill="#fff"/>${wheel(32, 7)}${wheel(54, 7)}`,
  fkl: `<path d="M14 4h4v40h-4ZM2 40h14v4H2Z" fill="${K}"/><path d="M22 36V26h8V8h20v14h18v14Z" fill="${Y}"/><path d="M34 12h12v11H34Z" fill="#fff"/><path d="M18 30h8v3h-8Z" fill="${K}"/>${wheel(31, 8)}${wheel(60, 8)}`
};
const icon = t => `<svg viewBox="0 0 76 50" aria-hidden="true">${ICON[t]}</svg>`;

function map(ms, sel) {
  const need = new Set(S.reqs.filter(r => r.status === 'Open').map(r => r.site)), z = innerWidth < 640 ? 1.5 : 1;
  return `<svg class="map" viewBox="34 10 916 585" role="group" aria-label="Map of 13 sample sites"><path d="${GL.MAP.fill}" fill="#fff"/><path d="${GL.MAP.inner}" fill="none" stroke="#d3d9d8" stroke-width="1.2"/>`
    + ms.map(m => `<path d="${GL.route(m.asset.site, m.req.site)}" fill="none" stroke="#0a56a6" stroke-width="${3 * z}" opacity=".8"/>`).join('')
    + GL.SITES.map(s => { const n = GL.ASSETS.filter(a => a.site === s.id && a.status === 'Idle').length, on = sel === s.id; return `<g tabindex="0" role="button" data-site="${s.id}" aria-label="${esc(s.name)}: ${n} idle${need.has(s.id) ? ', has an open purchase request' : ''}"><circle cx="${s.x}" cy="${s.y}" r="${15 * z}" fill="${on ? K : Y}" stroke="${need.has(s.id) ? '#ad2a1c' : K}" stroke-width="${need.has(s.id) ? 5 : 2.5}"/><text x="${s.x}" y="${s.y + 6 * z}" text-anchor="middle" font-family="Barlow Semi Condensed,Arial" font-weight="700" font-size="${17 * z}" fill="${on ? '#fff' : K}">${n}</text></g>`; }).join('') + '</svg>';
}

/* ---------- views ---------- */
const V = {};
V.dashboard = {n: 'Dashboard', r() {
  const p = plan(), idle = GL.ASSETS.filter(a => a.status === 'Idle'), sum = p.reduce((s, m) => s + m.avoided, 0), open = S.reqs.filter(r => r.status === 'Open'), sel = S.siteSel && site(S.siteSel);
  const here = sel ? GL.ASSETS.filter(a => a.site === sel.id) : [];
  return `<h1>Dashboard</h1><p class="sub">Every participating site on one index. Numbers on the map are idle items. A red ring means that site has an open purchase request. Blue lines are the matches the AI proposes.</p>
  <div class="figs"><div><b>${GL.ASSETS.length}</b><span>equipment records at ${GL.SITES.length} sites, ${GL.orgs.length} organizations</span></div><div><b>${idle.length}</b><span>idle and not declared excess</span></div><div><b>${p.length} of ${open.length}</b><span>open purchase requests with an idle match</span></div><div><b>${moneyK(sum)}</b><span>purchases that could be avoided, after freight</span></div></div>
  <div class="split"><div><div class="box">${map(p, S.siteSel)}</div>
  ${sel ? `<div class="note"><h2 class="h3">${esc(sel.name)}, ${sel.state}</h2><p>${plural(here.length, 'record')}, ${here.filter(a => a.status === 'Idle').length} idle. Longest idle: ${(m => m ? esc(type(m.type).name) + ', ' + m.idle + ' days' : 'none')(here.filter(a => a.status === 'Idle').sort((a, b) => b.idle - a.idle)[0])}. <button class="link" data-go="equipment" data-org="${sel.org}">See the equipment</button></p></div>` : '<p class="small" style="margin-top:10px">Select a site for its records.</p>'}
  <div class="dlog"><h2 style="margin-top:30px">What has happened</h2><ul class="list" style="margin-top:12px">${S.log.slice(0, 5).map(l => `<li><b>${esc(l[0])}</b><br><span class="small">${esc(l[1])}</span></li>`).join('')}</ul></div></div>
  <div><h2>Requests to look at first</h2><ul class="list" style="margin-top:12px">${p.slice(0, 5).map(m => `<li><div class="row"><div><b>${esc(type(m.req.type).name)}</b><br>${esc(site(m.req.site).name)}<br><span class="small">Idle match at ${esc(site(m.asset.site).name)}, ${m.mi.toLocaleString()} miles</span></div><button class="btn s" data-review="${m.req.id}" aria-label="Review ${m.req.id}">Review</button></div></li>`).join('') || '<li>Every request has been handled. Start the demo over to see them again.</li>'}</ul></div></div>`;
}};

V.ask = {n: 'Ask GovLeaseAI', r() {
  const a = GL.ask(S.askQ || 'all'), ex = ['idle excavators near Houston', 'dozers idle more than 60 days', 'what does NASA have', 'loaders within 400 miles of Fort Hood', 'purchase requests at Fort Bliss', 'how many idle generators does the Army have'], show = a.rows.slice(0, 15);
  return `<h1>Ask GovLeaseAI</h1><p class="sub">Search every site in plain language. It finds records and shows how it read your question. It does not score matches or approve anything.</p>
  <form id="askf" class="fields"><div style="flex:3 1 300px"><label for="askq">Your question</label><input id="askq" value="${esc(S.askQ)}" autocomplete="off"></div><button class="btn">Search</button></form>
  <div class="chips">${ex.map(x => `<button class="chip" data-ask="${esc(x)}">${esc(x)}</button>`).join('')}</div>
  <div class="note">${a.understood ? 'Read as: ' + a.chips.map(c => `<b>${esc(c)}</b>`).join(', ') + '.' : 'No equipment type, place, status or organization recognized, so this shows everything. Try “idle generators near Houston”.'}</div>
  <h2 aria-live="polite">${a.f.count ? 'Answer: ' + a.rows.length : plural(a.rows.length, 'record') + ' found'}</h2>
  ${!a.rows.length ? '<p style="margin-top:10px">Nothing fits all of that. Widen the distance or drop a filter.</p>' : a.f.kind === 'requests'
    ? table(['Request', 'Item', 'Site', 'Urgency', '#Cost'], show.map(r => [r.id, esc(type(r.type).name), esc(site(r.site).name), r.urgency, money(r.cost)]))
    : table(['Record', 'Item', 'Site', 'Status', '#Idle', ...(a.f.near ? ['#Distance'] : [])], show.map(r => [`<button class="link" data-asset="${r.id}">${r.id}</button>`, esc(type(r.type).name), esc(site(r.site).name), tag(r.status), r.idle ? r.idle + ' days' : 'No', ...(a.f.near ? [r.dist + ' mi'] : [])]))}
  ${a.rows.length > 15 ? `<p class="small" style="margin-top:10px">Showing the first 15 of ${a.rows.length}.</p>` : ''}`;
}};

V.equipment = {n: 'Equipment', r() {
  const f = S.f, rows = GL.ASSETS.filter(a => (!f.type || a.type === f.type) && (!f.org || site(a.site).org === f.org) && (!f.status || a.status === f.status) && (!f.q || (a.id + type(a.type).name + site(a.site).name).toLowerCase().includes(f.q.toLowerCase()))).sort((a, b) => b.idle - a.idle);
  return `<h1>Equipment</h1><p class="sub">One list across every organization. Open a record to see its details and who is asking to buy one.</p>
  <div class="fields"><div><label for="e-q">Search</label><input id="e-q" data-f="q" value="${esc(f.q)}" placeholder="ID, item or site"></div><div><label for="e-t">Item</label><select id="e-t" data-f="type">${opts(TY, f.type, 'All items')}</select></div><div><label for="e-o">Organization</label><select id="e-o" data-f="org">${opts(OR, f.org, 'All organizations')}</select></div><div><label for="e-s">Status</label><select id="e-s" data-f="status">${opts(['Idle', 'In use', 'In maintenance', 'Reserved'].map(x => [x, x]), f.status, 'All statuses')}</select></div></div>
  <p id="e-n" class="small" aria-live="polite">${plural(rows.length, 'record')}</p>
  ${table(['Item', 'Site', 'Status', '#Idle', '#Hours', 'Condition', ''], rows.slice(0, 40).map(a => [`<span class="eq">${icon(a.type)}<span><b>${esc(type(a.type).name)}</b><br><span class="small">${a.id}, supply class ${type(a.type).fsc}</span></span></span>`, `${esc(site(a.site).name)}<br><span class="small">${site(a.site).org}</span>`, tag(a.status), a.idle ? a.idle + ' days' : 'No', a.hours.toLocaleString(), a.cond, `<button class="btn ghost s" data-asset="${a.id}" aria-label="Open ${a.id}">Open</button>`]))}
  ${rows.length > 40 ? '<p class="small" style="margin-top:10px">Showing the 40 idle longest. Filter to see the rest.</p>' : ''}`;
}};

function parse(raw) {
  const s = ' ' + raw.toLowerCase().replace(/[^a-z0-9.\- ]/g, ' ').replace(/\s+/g, ' ') + ' ', out = [];
  let t = GL.TYPES.flatMap(t => t.words.map(w => [w, t.id])).sort((a, b) => b[0].length - a[0].length).find(([w]) => s.includes(w))?.[1], how = '';
  for (const w in S.words) if (s.includes(w)) { t = S.words[w]; how = ' (learned from your correction)'; }
  const st = GL.SITES.find(x => x.alias.some(a => s.includes(a)) || s.includes(x.name.toLowerCase().replace('fort', 'ft')) || (x.id === 'norfolk' && s.includes('norfolk')));
  const stat = / idle | not used | parked | unused /.test(s) ? 'Idle' : / in use | operational | op /.test(s) ? 'In use' : / nmc| maint|repair/.test(s) ? 'In maintenance' : '';
  const ser = raw.match(/SER(?:IAL)?\s*#?\s*([A-Z0-9-]+)/i), use = raw.match(/\d[\d,]*\s*HRS|SINCE\s+\w+|LAST DISPATCH\s+[\w ]+/i);
  out.push(['Equipment type', t ? type(t).name + how : '', 40], ['Site', st?.name || '', 22], ['Status', stat, 18], ['Usage', use?.[0] || '', 12], ['Serial number', ser?.[1] || '', 8]);
  const c = out.reduce((a, x) => a + (x[1] ? x[2] : 0), 0);
  return {out, c, v: c >= 75 ? 'Added to the index' : c >= 50 ? 'Needs a quick check' : 'Set aside for a person'};
}
const parsed = () => { const p = parse(S.raw); return `<div class="row" style="align-items:center"><div><b style="font:700 44px/1 var(--head)">${p.c}</b> <span class="small">confidence out of 100</span></div><span class="tag ${p.c >= 75 ? 'ok' : p.c >= 50 ? 'idle' : 'flagd'}">${p.v}</span></div><ul class="checks" style="margin-top:12px">${p.out.map(x => `<li class="${x[1] ? '' : 'no'}"><b>${x[0]}:</b> ${x[1] ? esc(x[1]) : 'not found'}</li>`).join('')}</ul>`; };
V.normalization = {n: 'Normalization', r() {
  return `<h1>Normalization</h1><p class="sub">Records arrive messy. Each one is read, scored for confidence, and either added to the index or set aside. Nothing weak is trusted quietly.</p>
  <div class="split"><div><h2>Read a messy record</h2><label for="rawt" style="font-weight:600;display:block;margin:12px 0 6px">Type a made-up record</label><textarea id="rawt" rows="3">${esc(S.raw)}</textarea><div class="chips">${RAW.map((x, i) => `<button class="chip" data-raw="${i}">${esc(x.split(',')[0])}</button>`).join('')}</div><div class="box"><div class="in" id="parsed" aria-live="polite">${parsed()}</div></div></div>
  <div><h2>Set aside for a person</h2><p style="margin:8px 0 12px">Accept a suggestion and the platform reads that wording correctly from then on. Try it: accept the first one, then read “PWR UNIT 500KW” again.</p><ul class="list">${S.queue.map(q => `<li><p class="hash" style="margin:0 0 8px">${esc(q.raw)}</p><p>${q.issue}</p>${q.done ? `<p style="margin-top:8px"><span class="tag ${q.done === 'yes' ? 'ok' : ''}">${q.done === 'yes' ? 'Learned' : 'Sent to manual review'}</span></p>` : `<p style="margin-top:6px"><b>Suggestion:</b> ${q.tip}</p><div class="btns" style="margin-top:10px"><button class="btn s" data-q="${q.id}" data-a="yes">Accept</button><button class="btn ghost s" data-q="${q.id}" data-a="no">Review by hand</button></div>`}</li>`).join('')}</ul></div></div>`;
}};

V.matching = {n: 'Matching Engine', r() {
  const r = S.reqs.find(x => x.id === S.pickReq) || S.reqs[0], ms = GL.matches(r, S.skip).slice(0, 6), t = type(r.type), L = GL.learned(), done = r.status !== 'Open';
  return `<h1>Matching Engine</h1><p class="sub">Every idle item is scored against the request on five factors, then adjusted for how much its data can be trusted. A person accepts or declines. Declining teaches the engine.</p>
  <div class="fields"><div style="flex:0 1 520px"><label for="m-r">Purchase request</label><select id="m-r">${opts(S.reqs.map(x => [x.id, `${type(x.type).name}, ${site(x.site).name}`]), r.id)}</select></div></div>
  <div class="note"><div class="eq">${icon(r.type)}<div><h2 class="h3">${esc(t.name)} for ${esc(site(r.site).name)}</h2><p>${r.id}. ${esc(r.purpose)}. ${r.urgency} urgency. New purchase estimate ${money(r.cost)}.</p></div></div></div>
  ${L.length ? `<p style="margin-bottom:14px"><b>What it has learned:</b> ${L.map(k => GL.FACTORS.find(f => f.k === k).name.toLowerCase()).join(' and ')} now count${L.length === 1 ? 's' : ''} for more. <button class="link" id="unlearn">Clear what it learned</button></p>` : ''}
  ${done ? `<p class="note"><b>This request is closed.</b> ${esc(r.status)}. <button class="link" data-go="financial">Open the transfer</button></p>` : ms.length ? ms.map((m, i) => `<article class="cand ${i ? '' : 'first'}"><div class="row"><div class="eq">${icon(m.asset.type)}<div><h2 class="h3">${i ? '' : 'Best match: '}${esc(site(m.asset.site).name)}</h2><p>${esc(type(m.asset.type).name)}${m.same ? '' : ', a possible substitute'}${m.cross ? '. Crosses organizations' : ''}</p></div></div><div style="text-align:right;flex:none"><div class="sc">${m.total}</div><span class="small">of 100</span></div></div>
   <div class="facts2"><span><b>${m.asset.idle} days</b> idle</span><span><b>${m.mi.toLocaleString()} miles</b> away</span><span><b>${money(m.freight)}</b> freight</span><span><b>${money(m.avoided)}</b> avoided</span><span>${m.asset.cond} condition</span></div>
   <details ${i ? '' : 'open'}><summary>Why it scored ${m.total}</summary>${bars(m, true)}</details>
   <div class="btns" style="margin-top:12px"><button class="btn s" data-acc="${m.asset.id}">Accept and draft transfer</button><button class="btn ghost s" data-dec="${m.asset.id}">Decline</button></div><div id="why-${m.asset.id}"></div></article>`).join('') : '<p class="note">No idle match is left for this request. The purchase may proceed, with a record that the check was made.</p>'}`;
}};

V.alerts = {n: 'Procurement Alerts', r() {
  return `<h1>Procurement Alerts</h1><p class="sub">Each purchase request is checked against the idle pool before funds are obligated. If there is a match, the contracting officer is told first.</p>
  <h2>Send in a purchase request</h2><form id="newr" class="fields" style="margin-top:12px"><div><label for="n-t">Item</label><select id="n-t">${opts(TY, 'gen')}</select></div><div><label for="n-s">Needed at</label><select id="n-s">${opts(SI, 'hood')}</select></div><div><label for="n-c">Estimated cost</label><input id="n-c" inputmode="numeric" value="${type('gen').cost}"></div><button class="btn">Check it</button></form>
  <div class="sec"><h2>Purchase requests</h2>${table(['Request', 'Item', 'Needed at', 'Result', 'Best idle match', '#Avoided', ''], S.reqs.map(r => { const m = best(r), st = statusOf(r); return [r.id, esc(type(r.type).name), esc(site(r.site).name), tag(st), r.status !== 'Open' ? 'Closed' : m ? `${esc(site(m.asset.site).name)}, ${m.mi.toLocaleString()} mi` : 'None', r.status === 'Open' && m ? money(m.avoided) : '', r.status === 'Open' && m ? `<button class="btn ghost s" data-review="${r.id}" aria-label="Review ${r.id}">Review</button>` : '']; }))}</div>`;
}};

const STEPS = ['Match accepted', 'Package drafted', 'Funding checked', 'Routed', 'Official signs', 'Moved', 'Settled'];
const dod = o => ['Army', 'Marine Corps', 'Navy', 'Air Force', 'USACE'].includes(o);
V.financial = {n: 'Financial Workflow', r() {
  if (!S.transfers.length) { const m = plan()[0]; if (m) { S.transfers.push({m, step: 0, sample: true}); S.openT = m.req.id; } }
  const t = S.transfers.find(x => x.m.req.id === S.openT) || S.transfers[0]; if (!t) return '<h1>Financial Workflow</h1><p class="sub">No transfers yet. Accept a match in the Matching Engine to start one.</p>';
  const m = t.m, a = site(m.asset.site), b = site(m.req.site), both = dod(a.org) && dod(b.org), doc = both ? 'Military Interdepartmental Purchase Request (MIPR)' : 'Interagency agreement and order';
  const body = [
    () => `<div class="paper"><h2>Match accepted</h2><p>${esc(type(m.asset.type).name)} from ${esc(a.name)} to ${esc(b.name)}, score ${m.total}. The purchase request ${m.req.id} is on hold.</p></div>`,
    () => `<div class="paper"><h2>Draft: ${doc}</h2><p class="small">Filled in by the AI from the two records. Nothing has been sent.</p><dl>${[['Lending site', a.name], ['Receiving site', b.name], ['Item', type(m.asset.type).name + ', ' + m.asset.id], ['Term', '180 days, renewable'], ['Receiving site pays', money(m.freight) + ' for freight'], ['Priority recall', 'The lender may recall the item for mission need'], ['Condition at release', 'Photo, diagnostic and checklist evidence attached'], ['Damage', 'Settled against the receiving site on the evidence']].map(x => `<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl></div>`,
    () => `<div class="paper"><h2>Funding rules checked</h2><ul class="checks"><li>The right kind of funds for freight and repair</li><li>Funds are current for the period of the loan</li><li>Amount is within the approving official's authority</li><li>${both ? 'Reimbursement follows the MIPR process' : 'Authority for an interagency order is cited'}</li></ul><p class="small" style="margin-top:12px">These checks help the resource manager. They do not replace the resource manager.</p></div>`,
    () => `<div class="paper"><h2>Routed for review</h2><ul class="checks"><li>Property officer, ${esc(a.name)}</li><li>Resource manager, ${esc(a.name)}</li><li>Property officer, ${esc(b.name)}</li><li class="no">Approving official: waiting</li></ul></div>`,
    () => `<div class="stopbox"><h2>Stopped. An authorized official must decide.</h2><p style="margin:10px 0 16px">The platform cannot go past this point. The official reads the package, then signs or declines. In use, this is a digital signature with the official's own credential.</p><div class="btns"><button class="btn" id="t-sign">Sign as the official (demo)</button><button class="btn ghost" id="t-no">Decline the transfer</button></div></div>`,
    () => `<div class="paper"><h2>Moved</h2><ul class="checks"><li>Condition recorded and hashed at ${esc(a.name)}</li><li>${m.mi.toLocaleString()} miles by contracted carrier</li><li>Condition checked again at ${esc(b.name)}: no difference</li><li>Hand receipt signed</li></ul></div>`,
    () => `<div class="paper"><h2>Settled</h2><p>${esc(b.name)} has the ${esc(type(m.asset.type).short.toLowerCase())} it needed. The purchase was not made.</p><div class="figs" style="margin:18px 0 0;grid-template-columns:repeat(3,minmax(0,1fr))"><div><b>${money(m.req.cost)}</b><span>not spent on a new one</span></div><div><b>${money(m.freight)}</b><span>paid for freight</span></div><div><b>${money(m.avoided)}</b><span>avoided</span></div></div></div>`
  ][t.step]();
  return `<h1>Financial Workflow</h1><p class="sub">From accepted match to settled transfer in seven steps. The platform drafts and checks. At step five it stops for a signature.</p>
  ${S.transfers.length > 1 ? `<div class="chips">${S.transfers.map(x => `<button class="chip" data-t="${x.m.req.id}" aria-pressed="${x === t}">${esc(type(x.m.req.type).short)} to ${esc(site(x.m.req.site).name)}</button>`).join('')}</div>` : ''}
  <p><b>${esc(type(m.asset.type).name)}</b>, ${esc(a.name)} to ${esc(b.name)}${t.sample ? ' <span class="small">(sample transfer)</span>' : ''}</p>
  <ol class="stepper">${STEPS.map((s, i) => `<li class="${i < t.step ? 'done' : i === t.step ? 'now' : ''} ${i === 4 ? 'halt' : ''}" ${i === t.step ? 'aria-current="step"' : ''}><span>${s}</span></li>`).join('')}</ol>${body}
  <div class="btns" style="margin-top:18px">${t.step > 0 && t.step < 5 ? '<button class="btn ghost" id="t-back">Back</button>' : ''}${t.step !== 4 && t.step < 6 ? '<button class="btn" id="t-next">Next step</button>' : ''}${t.step === 6 ? '<button class="btn" data-go="cost">See the cost avoidance</button>' : ''}</div>`;
}};

const SHIPS = [['doz', 'ellsworth', 'sill', 100], ['ldr', 'norfolk', 'lejeune', 60], ['skd', 'bliss', 'cesw', 25]];
V.transportation = {n: 'Transportation', r() {
  const own = S.transfers.filter(t => t.step >= 5).map(t => [t.m.asset.type, t.m.asset.site, t.m.req.site, t.step === 6 ? 100 : 45, true]), rows = [...own, ...SHIPS];
  return `<h1>Transportation</h1><p class="sub">Once an official signs, the move is tracked to the hand receipt. Transfers you sign in this demo appear at the top.</p>
  <ul class="list">${rows.map(r => { const mi = miles(r[1], r[2]); return `<li><div class="eq">${icon(r[0])}<div><div class="row"><div><b>${esc(type(r[0]).name)}</b>${r[4] ? ' <span class="tag bl">Yours</span>' : ''}<br>${esc(site(r[1]).name)} to ${esc(site(r[2]).name)}</div>${tag(r[3] === 100 ? 'Delivered' : 'In transit')}</div><div class="fb" style="margin-top:8px"><div style="grid-template-columns:1fr auto"><i style="--w:${r[3]}%;--c:${r[3] === 100 ? 'var(--ok)' : 'var(--blue)'}"></i><span>${Math.round(mi * r[3] / 100).toLocaleString()} of ${mi.toLocaleString()} miles</span></div></div></div></div></li>`; }).join('')}</ul>`;
}};

const PARTS = ['Tracks or tires', 'Hydraulic lines', 'Engine compartment', 'Cab and glass', 'Fluid levels', 'Safety equipment', 'Diagnostic codes', 'Attachments'];
async function sha(t) { try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); } catch { let h = 5381n; for (const c of t) h = (h * 33n ^ BigInt(c.charCodeAt(0))) & ((1n << 256n) - 1n); return h.toString(16).padStart(64, '0'); } }
const evidence = (a, dmg) => JSON.stringify({asset: a.id, hours: a.hours, parts: PARTS.map(p => [p, dmg.has(p) ? 'Damaged' : 'Good'])});
V.condition = {n: 'Condition Tracking', r() {
  const idle = GL.ASSETS.filter(a => a.status === 'Idle').slice(0, 14), a = GL.ASSETS.find(x => x.id === S.condAsset) || idle[0];
  return `<h1>Condition Tracking</h1><p class="sub">Condition is recorded when an item leaves and again when it returns. Each record gets a SHA-256 fingerprint. Change anything and the fingerprint changes. These are computed live in your browser.</p>
  <div class="fields"><div style="flex:0 1 460px"><label for="c-a">Item</label><select id="c-a">${opts(idle.map(x => [x.id, `${type(x.type).name}, ${site(x.site).name}`]), a.id)}</select></div></div>
  <div class="split" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr))"><div><h2>When it left</h2><ul class="checks" style="margin-top:8px">${PARTS.map(p => `<li>${p}: good</li>`).join('')}</ul><p style="margin-top:14px"><b>Fingerprint</b></p><p class="hash" id="h1">Computing</p></div>
  <div><h2>When it came back</h2><p style="margin:6px 0">Mark something as damaged and watch what happens.</p><ul class="toggles">${PARTS.map(p => `<li><span>${p}</span><button class="sw" data-part="${p}" aria-pressed="${S.damage.has(p)}">${S.damage.has(p) ? 'Damaged' : 'Good'}</button></li>`).join('')}</ul><p style="margin-top:14px"><b>Fingerprint</b></p><p class="hash" id="h2">Computing</p></div></div>
  <div id="cmp" class="note" aria-live="polite"></div>`;
}, async after() {
  const a = GL.ASSETS.find(x => x.id === S.condAsset) || GL.ASSETS.find(a => a.status === 'Idle'), [x, y] = await Promise.all([sha(evidence(a, new Set())), sha(evidence(a, S.damage))]); if (!$('h1')) return;
  $('h1').textContent = x; $('h2').textContent = y;
  $('cmp').innerHTML = x === y ? '<h2 class="h3">The fingerprints match</h2><p>Nothing changed. The transfer settles with no dispute.</p>' : `<h2 class="h3">The fingerprints do not match</h2><p>Different on return: <b>${[...S.damage].map(esc).join(', ')}</b>. Both property officers get the same evidence. <button class="link" data-go="adjudication">See how damage is settled</button></p>`;
}};

V.adjudication = {n: 'Damage Adjudication', r() {
  return `<h1>Damage Adjudication</h1><p class="sub">A sample case. A dozer lent by Fort Hood to Fort Bliss comes back from 87 days of work with a ruptured hydraulic line.</p>
  <ol class="time"><li><h2 class="h3">Before it left</h2><p>The hand receipt holder took six photos, read the machine's diagnostics and completed a checklist. Hydraulic pressure 3,200 psi. The record was fingerprinted.</p></li>
  <li><h2 class="h3">On arrival</h2><p>Fort Bliss repeated the check. It matched, so custody passed with no argument about who had what.</p></li>
  <li><h2 class="h3">On return</h2><p>The return record did not match. Three things differed: a photo of the return line, pressure at 2,100 psi, and the checklist entry for hydraulics.</p></li>
  <li><h2 class="h3">Both property officers were told at the same time</h2><p>Each received the same before-and-after evidence, with an estimated repair of $4,200. The platform shows the difference. It does not decide who pays.</p>
   <div class="chips"><button class="chip" data-agree="1" aria-pressed="${S.agree}">They agree</button><button class="chip" data-agree="0" aria-pressed="${!S.agree}">They disagree</button></div></li>
  <li><h2 class="h3">${S.agree ? 'Settled' : 'Sent up both chains of command'}</h2><p>${S.agree ? 'Fort Bliss accepted the $4,200 repair. It was added to the existing funds-transfer document, so no new paperwork was needed.' : 'The next level in each chain gets the same evidence package and decides. The lender is not billed while it is open.'}</p></li>
  <li><h2 class="h3">The record follows the borrower</h2><p>${S.agree ? 'The condition history for Fort Bliss drops slightly, so it ranks a little lower next time. Clean returns bring it back.' : 'Nothing changes in the condition history until someone decides.'}</p></li></ol>
  <div class="sec"><h2>Was the loan still worth it?</h2><div class="hb" style="margin-top:14px"><div><span>New dozer</span><i style="--w:100%;--c:var(--red)"></i><b>$365,000</b></div><div><span>Freight and repair</span><i style="--w:3%;--c:var(--ok)"></i><b>$10,650</b></div></div><p class="small" style="margin-top:12px">Sample figures: $6,450 freight for 579 road miles and the $4,200 repair.</p></div>`;
}};

V.cost = {n: 'Cost Avoidance', r() {
  const p = plan(), tot = a => a.reduce((s, m) => s + m.avoided, 0), acc = S.transfers.filter(t => !t.sample || t.step > 4).map(t => t.m), fin = S.transfers.filter(t => t.step === 6).map(t => t.m), all = tot(p) + tot(acc), by = {};
  for (const m of [...p, ...acc]) by[m.req.type] = (by[m.req.type] || 0) + m.avoided;
  const mx = Math.max(...Object.values(by), 1), pc = v => Math.max(all ? v / all * 100 : 0, v ? 1 : 0);
  return `<h1>Cost Avoidance</h1><p class="sub">Avoided cost is the price of a new item minus freight. Each idle item is counted once, and a dollar counts as avoided only after an official signs and the item is delivered.</p>
  <div class="hb"><div><span>Identified by the AI</span><i style="--w:${pc(all)}%"></i><b>${moneyK(all)}</b></div><div><span>Accepted by a person</span><i style="--w:${pc(tot(acc))}%;--c:var(--blue)"></i><b>${moneyK(tot(acc))}</b></div><div><span>Delivered and settled</span><i style="--w:${pc(tot(fin))}%;--c:var(--ok)"></i><b>${moneyK(tot(fin))}</b></div></div>
  ${fin.length ? '' : '<p class="note">Nothing is settled yet. Accept a match and sign its transfer to move money down this chart. <button class="link" data-go="matching">Go to the Matching Engine</button></p>'}
  <div class="sec"><h2>Identified, by type of equipment</h2><div class="hb">${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div><span>${esc(type(k).name)}</span><i style="--w:${v / mx * 100}%"></i><b>${moneyK(v)}</b></div>`).join('')}</div></div>
  <div class="sec"><h2>Match by match</h2>${table(['Request', 'From', 'To', '#New cost', '#Freight', '#Avoided'], [...acc, ...p].map(m => [`${esc(type(m.req.type).short)}<br><span class="small">${m.req.id}</span>`, esc(site(m.asset.site).name), esc(site(m.req.site).name), money(m.req.cost), money(m.freight), money(m.avoided)]))}</div>`;
}};

const DOE = 'https://www.energy.gov/sites/default/files/2026-08/OSBP%20Acquisition%20Forecast%20Public%20Version%20for%20Web%202026-08-18.csv';
V.signals = {n: 'Real Federal Signals', r() {
  return `<h1>Real Federal Signals</h1><p class="sub">This page is not made up. In-use property records are not public, but purchase plans are. One department's public forecast shows how often similar equipment is bought office by office.</p>
  <h2>Department of Energy acquisition forecast, August 18, 2026</h2><p style="margin:6px 0 14px">Equipment lines planned separately by two power administrations. <a href="${DOE}">Open the source file (CSV)</a></p>
  ${table(['Office', 'Planned item', 'Planned for', 'Forecast value'], [['Western Area Power Administration', 'Excavator, Casper', 'November 2026', '$250K to $7.5M'], ['Western Area Power Administration', 'Two mini excavators with attachments', 'December 2026', '$250K to $7.5M'], ['Western Area Power Administration', 'Two skid steer units', 'December 2026', '$250K to $7.5M'], ['Western Area Power Administration', 'Urgent rental of a drill rig and supporting equipment', 'December 2026', '$25K to $250K'], ['Western Area Power Administration', 'Bulldozer, Shiprock Field Office', 'January 2027', '$250K to $7.5M'], ['Southwestern Power Administration', 'Six aerial bucket trucks', 'February 2027', '$250K to $7.5M']])}
  <p class="note">Each line may be fully justified. The question GovLeaseAI answers is the one a forecast cannot: was a serviceable one already sitting idle somewhere else that week?</p>
  <h2>Look up other agencies</h2><ul class="list" style="margin-top:12px"><li><a href="https://www.gsa.gov/small-business/forecast-of-contracting-opportunities">Governmentwide forecast of contracting opportunities, GSA</a></li><li><a href="https://gsaauctions.gov">GSA Auctions, where surplus property is sold</a></li></ul>
  <p class="small" style="margin-top:16px">Forecast checked December 24, 2026. This page has no live link to any Government system.</p>`;
}};

/* ---------- actions ---------- */
function show(focus) {
  let id = location.hash.slice(1); if (!V[id]) id = 'dashboard';
  $('side').innerHTML = '<ul>' + Object.entries(V).map(([k, v]) => `<li><a href="#${k}" ${k === id ? 'aria-current="page"' : ''}>${v.n}</a></li>`).join('') + '</ul>';
  view.innerHTML = V[id].r(); V[id].after?.(); document.title = V[id].n + ', GovLeaseAI demo';
  const cur = document.querySelector('.side [aria-current]'); if (innerWidth <= 860 && cur) cur.parentNode.parentNode.scrollLeft = cur.offsetLeft - 60;
  if (focus) { scrollTo(0, 0); view.focus({preventScroll: true}); }
}
const go = id => { if (location.hash === '#' + id) show(true); else location.hash = id; };
addEventListener('hashchange', () => { $('toast').hidden = true; show(true); });

function openAsset(id) {
  const a = GL.ASSETS.find(x => x.id === id), t = type(a.type), want = S.reqs.filter(r => r.status === 'Open' && a.status === 'Idle').map(r => GL.score(r, a)).filter(m => m && m.total >= GL.FLOOR && m.req.site !== a.site).sort((x, y) => y.total - x.total);
  $('dlg').innerHTML = `<div class="hd"><div><h2 id="dlg-h">${esc(t.name)}</h2><p>${a.id}, ${esc(site(a.site).name)}</p></div><button class="x" data-close>Close</button></div><div class="bd"><div class="eq" style="grid-template-columns:120px 1fr"><svg viewBox="0 0 76 50" style="width:120px;height:79px" aria-hidden="true">${ICON[a.type]}</svg><div>${tag(a.status)}${a.idle ? ` for ${a.idle} days` : ''}<br>${a.cond} condition, ${a.hours.toLocaleString()} hours</div></div>
  <div class="paper" style="border:0;padding:8px 0"><dl>${[['Supply class', t.fsc], ['Replacement cost', money(t.cost)], ['Source', GL.SOURCES[site(a.site).org]], ['Data confidence', a.quality + ' of 100'], ['Use over the last 90 days', a.util + '%']].map(x => `<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl></div>
  <h3 style="margin-top:14px">Who is asking to buy one</h3>${want.length ? `<ul class="list" style="margin-top:8px">${want.slice(0, 3).map(m => `<li class="row"><span>${esc(site(m.req.site).name)}, ${m.mi.toLocaleString()} miles, score ${m.total}</span><button class="link" data-review="${m.req.id}">Review</button></li>`).join('')}</ul>` : `<p>${a.status === 'Idle' ? 'No open request fits it right now.' : 'It is not idle, so it is not offered.'}</p>`}</div>`;
  $('dlg').showModal();
}

document.addEventListener('click', e => {
  const b = e.target.closest('button,[data-site],a'); if (!b) return; const d = b.dataset;
  if (d.close !== undefined) $('dlg').close();
  else if (d.asset) openAsset(d.asset);
  else if (d.review) { S.pickReq = d.review; if ($('dlg').open) $('dlg').close(); go('matching'); }
  else if (d.go) { if (d.org) S.f = {q: '', type: '', org: d.org, status: ''}; go(d.go); }
  else if (d.site) { S.siteSel = S.siteSel === d.site ? null : d.site; show(); document.querySelector(`[data-site="${d.site}"]`)?.focus({preventScroll: true}); }
  else if (d.ask) { S.askQ = d.ask; show(); }
  else if (d.raw) { S.raw = RAW[d.raw]; $('rawt').value = S.raw; $('parsed').innerHTML = parsed(); }
  else if (d.q) { const q = S.queue.find(x => x.id === d.q); q.done = d.a; if (d.a === 'yes') { S.words[q.word] = q.to; log('Learned a new wording', q.tip); toast('Learned. That wording is now read correctly.'); } show(); }
  else if (d.acc) { const r = S.reqs.find(x => x.id === S.pickReq), m = GL.score(r, GL.ASSETS.find(a => a.id === d.acc)); S.transfers = S.transfers.filter(t => !t.sample); S.transfers.unshift({m, step: 0}); S.openT = r.id; r.status = 'Accepted'; log('Match accepted', `${type(r.type).name}, ${site(m.asset.site).name} to ${site(r.site).name}`); go('financial'); }
  else if (d.dec) { $('why-' + d.dec).innerHTML = `<p style="margin:14px 0 0"><b>Why?</b> Your reason changes how the next ones are ranked.</p><div class="chips">${[['far', 'Too far away'], ['spec', 'Wrong specification'], ['cond', 'Condition concerns'], ['need', 'The owner needs it back soon']].map(x => `<button class="chip" data-why="${x[0]}" data-id="${d.dec}">${x[1]}</button>`).join('')}</div>`; $('why-' + d.dec).querySelector('button').focus(); }
  else if (d.why) { const a = GL.ASSETS.find(x => x.id === d.id); GL.learn(d.why, a.site); S.skip.add(S.pickReq + a.id); log('Match declined', b.textContent + '. The ranking was adjusted.'); toast('Declined. The list has been ranked again.'); show(); }
  else if (b.id === 'unlearn') { GL.unlearn(); S.skip.clear(); show(); }
  else if (d.t) { S.openT = d.t; show(); }
  else if (['t-next', 't-back', 't-sign', 't-no'].includes(b.id)) {
    const t = S.transfers.find(x => x.m.req.id === S.openT) || S.transfers[0], r = S.reqs.find(x => x.id === t.m.req.id);
    if (b.id === 't-next') t.step++; if (b.id === 't-back') t.step--;
    if (b.id === 't-sign') { t.step = 5; r.status = 'Accepted'; log('Official signed', `${type(t.m.asset.type).name} released by ${site(t.m.asset.site).name}`); }
    if (b.id === 't-no') { S.transfers = S.transfers.filter(x => x !== t); r.status = 'Open'; S.skip.add(r.id + t.m.asset.id); S.pickReq = r.id; log('Official declined', 'The request went back to matching'); toast('Declined. The request is back in matching.'); go('matching'); return; }
    if (t.step === 6) log('Transfer settled', money(t.m.avoided) + ' avoided'); show(); (document.querySelector('#t-next,#t-sign,[data-go=cost]') || view).focus({preventScroll: true});
  }
  else if (d.part) { S.damage.has(d.part) ? S.damage.delete(d.part) : S.damage.add(d.part); show(); document.querySelector(`[data-part="${d.part}"]`).focus({preventScroll: true}); }
  else if (d.agree) { S.agree = d.agree === '1'; show(); document.querySelector(`[data-agree="${d.agree}"]`).focus({preventScroll: true}); }
  else if (b.id === 'reset') { GL.unlearn(); S = fresh(); go('dashboard'); toast('The demo has been reset.'); }
  else if (b.id === 'tour') tour(0); else if (d.tour) tour(+d.tour);
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset?.site) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', {bubbles: true})); } if (e.key === 'Escape' && !$('tourbox').hidden) tour(-1); });
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'askf') { S.askQ = $('askq').value.trim(); show(); $('askq').focus({preventScroll: true}); }
  if (e.target.id === 'newr') {
    const cost = Math.max(1000, Math.min(5e6, +$('n-c').value.replace(/[^\d.]/g, '') || type($('n-t').value).cost)), r = {id: 'DEMO-PR-' + (2041 + S.reqs.length), type: $('n-t').value, site: $('n-s').value, urgency: 'High', purpose: 'Entered in this demo', cost, status: 'Open'};
    S.reqs.unshift(r); const m = best(r); log('Purchase request checked', `${type(r.type).name} for ${site(r.site).name}: ${m ? 'flagged' : 'no match'}`); show(); toast(m ? `Flagged. One is idle at ${site(m.asset.site).name}.` : 'No idle match. The purchase may proceed.');
  }
});
document.addEventListener('input', e => {
  if (e.target.id === 'rawt') { S.raw = e.target.value; $('parsed').innerHTML = parsed(); }
  if (e.target.dataset?.f === 'q') { S.f.q = e.target.value; const p = e.target.selectionStart; show(); const i = $('e-q'); i.focus({preventScroll: true}); i.setSelectionRange(p, p); }
});
document.addEventListener('change', e => {
  const t = e.target; if (t.id === 'm-r') { S.pickReq = t.value; show(); $('m-r').focus(); }
  else if (t.id === 'c-a') { S.condAsset = t.value; S.damage.clear(); show(); $('c-a').focus(); }
  else if (t.id === 'n-t') $('n-c').value = type(t.value).cost;
  else if (t.dataset.f && t.dataset.f !== 'q') { S.f[t.dataset.f] = t.value; const id = t.id; show(); $(id).focus({preventScroll: true}); }
});

/* ---------- tour ---------- */
const TOUR = [
  ['dashboard', 'One picture of every site', 'Each unit normally sees only its own property book. Here 13 sample sites from nine organizations share one index. Red rings are sites about to buy. Blue lines are the idle items that could fill the need.'],
  ['ask', 'Ask in plain language', 'Type what a property officer would say out loud. The page shows how it read the question, so nothing is hidden.'],
  ['equipment', 'One equipment list', 'Filter by item, organization or status. Open a record to see who is asking to buy one.'],
  ['normalization', 'Messy records are expected', 'Each record gets a confidence score. Weak ones wait for a person. Accept a suggestion here and the platform reads that wording correctly from then on.'],
  ['matching', 'Ranked, with reasons', 'Five factors, shown openly. Decline a match, give a reason, and watch the list rank again. That is the learning loop.'],
  ['alerts', 'Caught before the money moves', 'Send in a purchase request of your own. It is checked against the idle pool on the spot.'],
  ['financial', 'It stops for a signature', 'The AI drafts the package and checks the funding rules. At step five it halts. Only an authorized official can go on.'],
  ['transportation', 'Tracked to the hand receipt', 'Any transfer you sign shows up here.'],
  ['condition', 'Evidence at both ends', 'Mark a part as damaged. The fingerprint changes at once, and the page names what is different.'],
  ['adjudication', 'The lender is protected', 'A worked example of damage on return, from detection to settlement.'],
  ['cost', 'Counted honestly', 'Identified, accepted and settled are kept apart. Each idle item is counted once.'],
  ['signals', 'Real purchase plans', 'The only page with real data: public forecast lines, linked to their source.']
];
function tour(i) {
  const x = $('tourbox'); if (i < 0 || i >= TOUR.length) { x.hidden = true; $('tour').focus({preventScroll: true}); return; }
  const [id, h, p] = TOUR[i]; if (location.hash !== '#' + id) location.hash = id;
  x.innerHTML = `<div class="row"><span class="cnt">${i + 1} of ${TOUR.length}</span><button class="plain" data-tour="-1">End the tour</button></div><h2>${h}</h2><p>${p}</p><div class="btns">${i ? `<button class="plain" data-tour="${i - 1}">Back</button>` : '<span></span>'}<button class="btn yellow" id="tnext" data-tour="${i + 1}">${i === TOUR.length - 1 ? 'Finish' : 'Next'}</button></div>`;
  x.hidden = false; setTimeout(() => $('tnext')?.focus({preventScroll: true}), 60);
}
S = fresh(); show();
if (location.hash === '#tour') tour(0);
}
