/* Student views: dashboard, full menu, history */
(function (MP) {
  const I = MP.icon, E = MP.esc;
  MP.views = MP.views || {};
  let day = null, query = '';
  const SRC = { demo: 'Demonstration data', staff: 'Updated by kitchen staff', admin: 'Set by administrator' };
  const TR = { rising: ['Rising', 'More people are arriving'], steady: ['Steady', 'No big change recently'], easing: ['Easing', 'Queue is shrinking'] };

  MP.statusCard = (hallId) => {
    const s = MP.statusFor(hallId), th = MP.store.get().th;
    if (!s) return `<div class="empty">${I('wifioff')}<b>Status unavailable</b><span>No crowd data has been published for this mess yet.</span></div>`;
    const sh = s.shown, label = sh === 'stale' ? 'Not live · Data out of date' : sh === 'pending' ? 'Status definition pending' : MP.SHORT[sh] + ' – ' + MP.LABEL[sh];
    const msg = sh === 'pending' ? 'Waiting times of ' + th.modMax + '–' + th.highMin + ' min have no crowd category yet.' : MP.MSG[sh];
    return `<section class="status ${sh}" aria-label="Live crowd status">
      <svg class="ecg" viewBox="0 0 230 60" aria-hidden="true"><path d="M0 34H62l10-6 12 24 16-46 14 40 10-12h106"/></svg>
      <div class="lbl"><span class="pulse"></span><span>${E(label)}</span></div>
      <div class="wait"><b>${s.wait}</b><span>min ${sh === 'stale' ? 'last reported' : 'wait'}</span></div>
      <div class="msg">${E(msg)}</div>
      <div class="meta"><span>${I('clock')} Updated ${MP.ago(s.updatedAt)} · ${MP.fmtTime(s.updatedAt)}</span><span>${I('pin')} ${E(SRC[s.source] || 'Staff update')}</span></div></section>`;
  };

  MP.dayStrip = (sel, act) => `<div class="days" role="group" aria-label="Choose a day">${MP.menuDays().map((k, i) => { const p = MP.dayParts(k); return `<button class="day" data-act="${act}" data-d="${k}" aria-pressed="${k === sel}"><span class="small">${i === 0 ? 'Today' : p.wd}</span><b>${p.n}</b></button>`; }).join('')}</div>`;

  MP.menuBlock = (hall, d) => {
    const items = MP.menuFor(hall, d), ms = MP.mealState();
    if (!items.length) return `<div class="empty">${I('utensils')}<b>No menu for this day yet</b><span>Kitchen staff have not published it. Check back later.</span></div>`;
    return MP.MEALS.map((m) => {
      const list = items.filter((x) => x.meal === m.id), isToday = d === MP.dateKey();
      const tag = isToday && ms.open && ms.open.id === m.id ? '<span class="tag ok">Serving now</span>' : isToday && ms.next.id === m.id && !ms.tomorrow ? '<span class="tag warn">Up next</span>' : '';
      return `<div class="meal"><div class="meal-h"><h3>${m.name} <span class="small muted" style="font-weight:500">${MP.f12(m.from)}–${MP.f12(m.to)}</span></h3>${tag}</div>
        ${list.length ? `<div class="items">${list.map((x) => `<div class="item ${x.available ? '' : 'out'}"><div class="thumb">${x.img ? `<img src="${E(x.img)}" alt="${E(x.name)}">` : MP.foodIcon(x.name)}</div>
          <div class="grow"><div class="nm">${E(x.name)}</div></div><span class="tag ${x.available ? 'ok' : 'off'}">${x.available ? 'Available' : 'Unavailable'}</span></div>`).join('')}</div>` : '<p class="small muted">Nothing listed for this meal yet.</p>'}</div>`;
    }).join('');
  };

  const hallBtn = (u, hall) => `<button class="hallbtn" data-act="hall-picker" aria-haspopup="dialog">${I('pin')}<span class="grow">${E(hall ? hall.name : 'Choose a mess')}</span><span class="tag">Demo location</span>${I('chevd')}</button>`;

  MP.views.student = (u) => {
    const hid = MP.selHall(u), hall = MP.hall(hid), th = MP.store.get().th;
    if (!day || MP.menuDays().indexOf(day) < 0) day = MP.dateKey();
    const s = MP.statusFor(hid), ms = MP.mealState(), on = MP.hasIntent(hid, u.id), tr = MP.trend(hid), unread = MP.unread(u.id);
    const wt = MP.WAITTXT(th);
    const operating = hall && hall.active ? (ms.open ? 'Open · ' + ms.open.name : 'Between meals') : 'Closed';
    const opSub = ms.open ? 'until ' + MP.f12(ms.open.to) : 'Reopens ' + MP.f12(ms.next.from);
    return MP.shell(u, 'student', `
      <div class="topbar"><div class="grow"><div class="greet">${MP.greeting()} · ${MP.fmtDate()}</div><h1>${E(u.name.split(' ')[0])}</h1></div>
        <button class="iconbtn" data-act="notes" aria-label="Notifications${unread ? ', ' + unread + ' unread' : ''}">${I('bell')}${unread ? `<span class="dot">${unread}</span>` : ''}</button>
        <button class="iconbtn" data-act="go" data-to="account" aria-label="Profile">${I('user')}</button></div>
      ${hallBtn(u, hall)}
      ${s && s.stale ? `<div class="banner bad" role="alert">${I('wifioff')}<span><b>Not live.</b> This was last updated ${MP.ago(s.updatedAt)}, so it may no longer match the queue. Ask staff or look before you walk over.</span></div>` : ''}
      ${hall && !hall.active ? `<div class="banner">${I('alert')}<span>This mess is marked inactive by the administrator.</span></div>` : ''}
      ${MP.statusCard(hid)}
      <div class="scale" aria-label="What each colour means">${['low', 'moderate', 'pending', 'high'].map((k) => `<div class="${s && !s.stale && s.level === k ? 'on' : ''}">${k === 'pending' ? 'Pending' : MP.SHORT[k]}<br><span style="font-weight:500">${wt[k]}</span></div>`).join('')}</div>
      ${u.role === 'student' ? `<div class="stack" style="gap:8px"><button class="btn block heading-btn ${on ? 'on' : ''}" data-act="intent" aria-pressed="${on}">${I(on ? 'check' : 'nav')} ${on ? "You're on your way · Tap to cancel" : "I'm Heading to Mess"}</button>
        <p class="hint" style="text-align:center">Optional and anonymous. Shown to kitchen staff only as a total, and not an attendance record.</p></div>` : `<div class="banner info">${I('eye')}<span>Staff preview. The heading-to-mess button is hidden here.</span></div>`}
      <div class="stats">
        <div class="stat"><div class="eyebrow">Mess status</div><div class="v" style="font-size:1.1rem">${operating}</div><div class="s">${opSub}</div></div>
        <div class="stat"><div class="eyebrow">Next meal</div><div class="v" style="font-size:1.1rem">${ms.next.name}</div><div class="s">${ms.tomorrow ? 'Tomorrow ' : ''}${MP.f12(ms.next.from)}</div></div>
        <div class="stat"><div class="eyebrow">Crowd trend</div><div class="v" style="font-size:1.1rem">${TR[tr][0]}</div><div class="s">${TR[tr][1]}</div></div>
        <div class="stat"><div class="eyebrow">Last update</div><div class="v" style="font-size:1.1rem">${s ? MP.fmtTime(s.updatedAt) : 'None'}</div><div class="s">${s ? MP.ago(s.updatedAt) : 'No data'}</div></div></div>
      <div class="card"><div class="sec-h"><h2 style="font-size:1.2rem">${day === MP.dateKey() ? "Today's menu" : 'Menu'}</h2><span class="small muted">${MP.dayParts(day).full}</span></div>
        ${MP.dayStrip(day, 'pick-day')}<div style="margin-top:12px">${MP.menuBlock(hid, day)}</div></div>
      <p class="small muted" style="text-align:center">Demo build: crowd figures are sample data, not live measurements.</p>`);
  };

  MP.views['student-menu'] = (u) => {
    const hid = MP.selHall(u); if (!day || MP.menuDays().indexOf(day) < 0) day = MP.dateKey();
    return MP.shell(u, 'student-menu', `<div class="topbar"><h1>Menu</h1></div>${hallBtn(u, MP.hall(hid))}
      <div class="card">${MP.dayStrip(day, 'pick-day')}<div class="sec-h" style="margin:14px 0 10px"><h3>${MP.dayParts(day).full}</h3></div>${MP.menuBlock(hid, day)}</div>`);
  };

  MP.lineChart = (hist) => {
    const pts = hist.slice(-12); if (pts.length < 2) return '<div class="empty">' + I('trend') + '<span>Not enough history yet.</span></div>';
    const W = 320, H = 170, L = 30, R = 10, T = 14, B = 26, max = Math.max(20, Math.ceil(Math.max(...pts.map((p) => p.wait)) / 10) * 10);
    const x = (i) => L + (i * (W - L - R)) / (pts.length - 1), y = (v) => T + (1 - v / max) * (H - T - B);
    const line = pts.map((p, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p.wait).toFixed(1)).join('');
    const grid = [0, 1, 2, 3, 4].map((k) => { const v = (max / 4) * k; return `<line class="grid-l" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${Math.round(v)}</text>`; }).join('');
    const last = pts[pts.length - 1];
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Waiting time history in minutes">${grid}
      <path class="area" d="${line}L${x(pts.length - 1)} ${y(0)}L${x(0)} ${y(0)}Z"/><path class="ln" d="${line}"/>
      <circle cx="${x(pts.length - 1)}" cy="${y(last.wait)}" r="5" fill="var(--secondary)" stroke="var(--surface)" stroke-width="2"/>
      <text x="${L}" y="${H - 6}">${MP.fmtTime(pts[0].ts)}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${MP.fmtTime(last.ts)}</text></svg>`;
  };
  MP.historyList = (hid, n) => (MP.store.get().history[hid] || []).slice(-n).reverse().map((h) => { const l = MP.levelFor(h.wait); return `<div class="li"><span class="pill ${l}">${l === 'pending' ? 'Pending' : MP.SHORT[l]}</span><div class="grow"><b class="num">${h.wait} min wait</b></div><span class="small muted num">${MP.fmtTime(h.ts)}</span></div>`; }).join('');
  MP.views['student-history'] = (u) => {
    const hid = MP.selHall(u);
    return MP.shell(u, 'student-history', `<div class="topbar"><h1>Crowd history</h1></div>${hallBtn(u, MP.hall(hid))}
      <div class="card"><div class="sec-h"><h3>Waiting time (minutes)</h3><span class="tag warn">Includes demo data</span></div>${MP.lineChart(MP.store.get().history[hid] || [])}</div>
      <div class="card"><h3 style="margin-bottom:6px">Recent updates</h3><div class="list">${MP.historyList(hid, 10) || '<p class="muted small">No updates yet.</p>'}</div></div>`);
  };

  /* actions */
  MP.acts['pick-day'] = (el) => { day = el.dataset.d; MP.render(); };
  MP.acts.intent = () => {
    const u = MP.me(), hid = MP.selHall(u), on = MP.hasIntent(hid, u.id);
    MP.setIntent(hid, u.id, !on);
    MP.toast(on ? 'Signal cancelled.' : 'Thanks. Kitchen staff see this as an anonymous total.');
  };
  const hallList = () => {
    const u = MP.me(), cur = MP.selHall(u), q = query.trim().toLowerCase();
    const list = MP.store.get().halls.filter((h) => h.active && h.name.toLowerCase().includes(q));
    return list.length ? list.map((h) => { const s = MP.statusFor(h.id), k = s ? s.shown : 'stale'; return `<button class="hallopt" data-act="pick-hall" data-id="${h.id}" aria-pressed="${h.id === cur}"><div class="grow"><b>${E(h.name)}</b><div class="small muted">Demo location</div></div><span class="pill ${k === 'stale' || k === 'pending' ? '' : k}">${s ? (k === 'stale' ? 'Not live' : k === 'pending' ? 'Pending' : MP.SHORT[k]) : 'No data'}</span></button>`; }).join('') : `<div class="empty">${I('search')}<span>No mess matches "${E(query)}".</span></div>`;
  };
  MP.acts['hall-picker'] = () => { query = ''; MP.modal({ title: 'Choose your mess', focus: false, body: `<div class="field"><label class="sr" for="hs">Search messes</label><input class="in" id="hs" data-input="hallsearch" placeholder="Search dining halls" autocomplete="off"></div><div class="stack" id="hall-list" style="gap:8px">${hallList()}</div>` }); };
  MP.inputs.hallsearch = (el) => { query = el.value; MP.$('#hall-list').innerHTML = hallList(); };
  MP.acts['pick-hall'] = (el) => { MP.setHall(MP.me(), el.dataset.id); MP.closeModal(true); MP.render(); MP.toast('Showing ' + MP.hall(el.dataset.id).name + '.'); };
  MP.acts.notes = () => {
    const u = MP.me(), seen = MP.store.get().reads[u.id] || 0, list = MP.store.get().notes;
    MP.modal({ title: 'Notifications', focus: false, onclose: () => MP.render(), body: list.length ? `<div class="list">${list.map((n) => `<div class="li" style="align-items:flex-start"><span style="margin-top:2px;color:var(--secondary)">${I('bell')}</span><div class="grow"><div>${E(n.text)}</div><div class="small muted">${MP.ago(n.ts)}${n.ts > seen ? ' · New' : ''}</div></div></div>`).join('')}</div>` : `<div class="empty">${I('bell')}<span>No notifications yet.</span></div>` });
    MP.markRead(u.id);
  };
})(window.MP);
