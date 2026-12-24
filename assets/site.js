/* Landing page behaviour: menu, sample purchase request, contact email. */
{
  const $ = id => document.getElementById(id), menu = $('menu'), nav = $('nav');
  menu?.addEventListener('click', () => { const o = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', o); menu.textContent = o ? 'Close' : 'Menu'; });
  nav?.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('open'); menu.setAttribute('aria-expanded', false); menu.textContent = 'Menu'; } });

  /* Sample purchase request */
  if ($('tmap')) {
    const T = $('t-type'), S = $('t-site'), {esc, money} = GL;
    T.innerHTML = GL.TYPES.map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join('');
    S.innerHTML = GL.SITES.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('');
    T.value = 'exc'; S.value = 'hood';
    const draw = () => {
      const t = GL.type(T.value), here = GL.site(S.value), req = {id: 'YOU', type: t.id, site: here.id, cost: t.cost};
      const all = GL.matches(req).filter(m => m.same), best = all[0], shown = all.slice(0, 5);
      const idleAt = {}; for (const m of all) (idleAt[m.asset.site] ??= []).push(m);
      const left = here.x > 760;
      $('tmap').innerHTML = `<path d="${GL.MAP.fill}" fill="#fff"/><path d="${GL.MAP.inner}" fill="none" stroke="#d3d9d8" stroke-width="1.2"/>`
        + shown.slice().reverse().map(m => `<path d="${GL.route(m.asset.site, here.id)}" fill="none" stroke="${m === best ? '#0a56a6' : '#9db8cf'}" stroke-width="${m === best ? 5 : 2.5}" ${m === best ? '' : 'stroke-dasharray="7 6"'}/>`).join('')
        + GL.SITES.filter(s => s.id !== here.id).map(s => { const n = idleAt[s.id]?.length; return `<circle cx="${s.x}" cy="${s.y}" r="${n ? 11 : 6}" fill="${n ? '#f7bd24' : '#b9bfbc'}" stroke="${n ? '#20262b' : '#fff'}" stroke-width="${n ? 3 : 2}"/>`; }).join('')
        + (best ? label(best.asset.site, GL.site(best.asset.site).name, 'Idle ' + best.asset.idle + ' days', here) : '')
        + `<circle cx="${here.x}" cy="${here.y}" r="14" fill="#fff" stroke="#ad2a1c" stroke-width="6"/>` + label(here.id, here.name, 'Purchase request', best && GL.site(best.asset.site), true);
      $('tmap').setAttribute('aria-label', best ? `Map: ${here.name} needs a ${t.short.toLowerCase()}. The best idle match is at ${GL.site(best.asset.site).name}, ${best.mi} miles away.` : `Map: no idle ${t.short.toLowerCase()} found.`);
      $('t-out').innerHTML = best ? `<p class="verdict hit">Hold the purchase. ${all.length === 1 ? 'One is' : all.length + ' are'} sitting idle.</p>
        <p>The best match is a ${esc(t.name)} at <b>${esc(GL.site(best.asset.site).name)}</b>, ${best.asset.cond.toLowerCase()} condition, idle for ${best.asset.idle} days.</p>
        <div class="nums"><div><b>${GL.moneyK(best.avoided)}</b><span>avoided after freight</span></div><div><b>${best.mi.toLocaleString()} mi</b><span>to ${esc(here.name)}</span></div><div><b>${best.total}</b><span>match score out of 100</span></div></div>
        <div class="why">${GL.FACTORS.map(f => `<div><span>${f.name}</span><i style="--w:${Math.round(best.f[f.k] * 100)}%"><span class="sr">${Math.round(best.f[f.k] * 100)} of 100</span></i></div>`).join('')}</div>
        ${all.length > 1 ? `<div class="others"><b>Next best</b><ul>${all.slice(1, 4).map(m => `<li><span>${esc(GL.site(m.asset.site).name)}, idle ${m.asset.idle} days</span><b>${m.total}</b></li>`).join('')}</ul></div>` : ''}
        <a class="btn" href="demo.html#matching">See the full workflow in the demo</a>`
        : `<p class="verdict">Nothing idle matches this one.</p><p>No sample site has an idle ${esc(t.name)} right now, so the purchase goes ahead with a record that the check was made. Try another type or site.</p>`;
    };
    const label = (id, a, b, other, red) => {
      const s = GL.site(id); let right = s.x < 700; if (other && Math.abs(other.y - s.y) < 70 && Math.abs(other.x - s.x) < 330) right = s.x === other.x ? red : s.x > other.x; if (s.x > 790) right = false; if (s.x < 180) right = true;
      const z = $('tmap').clientWidth < 480 ? 1.55 : 1, w = (Math.max(a.length, b.length) * 10.6 + 24) * z, near = other && Math.hypot(other.x - s.x, other.y - s.y) < 130, dy = near ? (red ? 34 : -34) * z : 0, x = Math.max(56, Math.min(934 - w, right ? s.x + 22 : s.x - 22 - w)), y = s.y - 27 * z + dy;
      return `<g><rect x="${x}" y="${y}" width="${w}" height="${54 * z}" rx="3" fill="${red ? '#ad2a1c' : '#20262b'}"/><text x="${x + 11 * z}" y="${y + 23 * z}" font-family="Barlow Semi Condensed,Arial Narrow,Arial" font-weight="700" font-size="${21 * z}" fill="#fff">${GL.esc(a)}</text><text x="${x + 11 * z}" y="${y + 44 * z}" font-family="Barlow,Arial" font-weight="500" font-size="${18 * z}" fill="#fff">${GL.esc(b)}</text></g>`;
    };
    T.onchange = S.onchange = draw; draw(); let was = innerWidth < 560; addEventListener('resize', () => { if (was !== (was = innerWidth < 560)) draw(); });
  }

  /* Contact: composes an email in the visitor's own mail app. Nothing is sent from this page. */
  $('ask')?.addEventListener('submit', e => {
    e.preventDefault();
    const v = i => $(i).value.trim(), subject = `GovLeaseAI: ${v('f-want')} (${v('f-org')})`;
    const body = `Mr. Raji,\n\nI would like: ${v('f-want')}\n\nOrganization: ${v('f-org')}\n${v('f-msg') ? 'Equipment: ' + v('f-msg') + '\n' : ''}\n${v('f-name')}`;
    const full = `To: iar@izymovers.com\nSubject: ${subject}\n\n${body}`;
    $('done').hidden = $('copy').hidden = false;
    $('done').textContent = 'Your email app should open with this message. It is not sent until you send it. If nothing opened, copy the text.\n\n' + full;
    $('copy').onclick = async () => { try { await navigator.clipboard.writeText(full); $('copy').textContent = 'Copied'; } catch { const r = document.createRange(); r.selectNodeContents($('done')); getSelection().removeAllRanges(); getSelection().addRange(r); $('copy').textContent = 'Selected, now copy it'; } };
    location.href = `mailto:iar@izymovers.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}
