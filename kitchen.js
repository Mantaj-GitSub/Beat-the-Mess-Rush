/* Kitchen staff views: overview, menu management, log */
(function (MP) {
  const I = MP.icon, E = MP.esc;
  MP.views = MP.views || {};
  let sel = 0, kday = null, pendingImg;
  const LV = { low: ['Low crowd', 'var(--ok)'], moderate: ['Moderate crowd', 'var(--warn)'], high: ['High crowd', 'var(--bad)'] };

  const hallSelect = (u) => { const hid = MP.selHall(u); return `<div class="field"><label for="kh">Dining hall</label><select class="in" id="kh" data-input="khall">${MP.store.get().halls.map((h) => `<option value="${h.id}" ${h.id === hid ? 'selected' : ''}>${E(h.name)}${h.active ? '' : ' (inactive)'}</option>`).join('')}</select></div>`; };
  MP.inputs.khall = (el) => { MP.setHall(MP.me(), el.value); MP.render(); };

  function barChart(arr) {
    const W = 320, H = 190, L = 28, R = 8, T = 34, B = 28, max = Math.ceil(Math.max(...arr.map((a) => a.value)) / 10) * 10 + 10;
    const bw = (W - L - R) / arr.length, y = (v) => T + (1 - v / max) * (H - T - B);
    const grid = [0, 1, 2, 3].map((k) => { const v = (max / 3) * k; return `<line class="grid-l" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 5}" y="${y(v) + 4}" text-anchor="end">${Math.round(v)}</text>`; }).join('');
    const bars = arr.map((a, i) => { const x = L + i * bw + bw * 0.16, w = bw * 0.68; return `<rect class="bar ${i === 0 ? 'now' : ''} ${i === sel ? 'sel' : ''}" data-act="bar" data-i="${i}" x="${x}" y="${y(a.value)}" width="${w}" height="${y(0) - y(a.value)}" rx="5" tabindex="0" role="button" aria-label="${a.label === 'Now' ? 'Now' : 'In ' + a.min + ' minutes'}: about ${a.value} students"/><text x="${x + w / 2}" y="${H - 8}" text-anchor="middle">${a.label}</text>`; }).join('');
    const s = arr[sel], cx = L + sel * bw + bw / 2, tx = Math.min(Math.max(cx, L + 40), W - R - 40);
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Expected student arrivals per 5 minutes over the next 30 minutes">${grid}${bars}
      <rect class="tipbox" x="${tx - 38}" y="4" width="76" height="22" rx="8"/><text class="tiptxt" x="${tx}" y="19" text-anchor="middle">${s.value} students</text></svg>`;
  }
  MP.acts.bar = (el) => { sel = +el.dataset.i; MP.render(); };

  function insights(hid, arr) {
    const tr = MP.trend(hid), lvl = MP.demandLevel(arr), pct = Math.round(((arr[6].value - arr[0].value) / arr[0].value) * 100);
    const prep = { High: 'Check that serving trays and counters are stocked for the next half hour.', Moderate: 'Keep an eye on popular items. A top-up may be needed.', Low: 'Current preparation looks enough. Avoid cooking extra to limit waste.' }[lvl];
    const staff = { High: 'An extra person at the counter might shorten the queue.', Moderate: 'Counter staffing is probably fine. Look again in about 10 minutes.', Low: 'No sign that more staff are needed.' }[lvl];
    return [['trend', 'Expected arrivals', pct > 8 ? 'Arrivals may rise by about ' + pct + '% over the next 30 minutes.' : pct < -8 ? 'Arrivals may ease by about ' + Math.abs(pct) + '% over the next 30 minutes.' : 'Arrivals look about the same for the next 30 minutes.'],
      ['pulse', 'Demand trend', 'Recent updates show demand is ' + tr + '.'], ['utensils', 'Preparation attention', prep], ['users', 'Staffing', staff]]
      .map((r) => `<div class="insight">${I(r[0])}<div><b>${r[1]}</b><div class="muted small">${r[2]}</div></div></div>`).join('');
  }

  MP.views.kitchen = (u) => {
    const hid = MP.selHall(u), s = MP.statusFor(hid), arr = MP.projection(hid), th = MP.store.get().th;
    if (!s) return MP.shell(u, 'kitchen', `<div class="topbar"><h1>Kitchen Operations Dashboard</h1></div>${hallSelect(u)}<div class="empty">${I('wifioff')}<b>No status yet</b></div>`);
    const total = arr.slice(1).reduce((a, b) => a + b.value, 0), ints = MP.intentCount(hid), acc = MP.accuracy(hid);
    const lv = s.level, lvTxt = lv === 'pending' ? 'Status definition pending' : LV[lv][0];
    return MP.shell(u, 'kitchen', `
      <div class="topbar"><div class="grow"><div class="greet">${MP.fmtDate()}</div><h1 style="font-size:1.35rem">Kitchen Operations Dashboard</h1></div></div>
      ${hallSelect(u)}
      ${s.stale ? `<div class="banner bad" role="alert">${I('wifioff')}<span>Students see this as <b>Not live</b> because it was last updated ${MP.ago(s.updatedAt)}. Update or confirm it below.</span></div>` : ''}
      <div class="stats">
        <div class="stat"><div class="eyebrow">Crowd level</div><div class="v" style="font-size:1.05rem;margin-top:8px"><span class="pill ${lv}">${E(lvTxt)}</span></div><div class="s">${s.stale ? 'Not live' : 'Shown to students'}</div></div>
        <div class="stat"><div class="eyebrow">Est. arrivals</div><div class="v">${total}</div><div class="s">next 30 min · sample estimate</div></div>
        <div class="stat"><div class="eyebrow">Expected demand</div><div class="v">${MP.demandLevel(arr)}</div><div class="s">${ints} heading-to-mess signals</div></div>
        <div class="stat"><div class="eyebrow">Waiting time</div><div class="v">${s.wait}<small> min</small></div><div class="s">Updated ${MP.ago(s.updatedAt)}</div></div></div>
      <div class="card"><div class="sec-h"><h2 style="font-size:1.1rem">30-minute demand trend</h2><span class="tag warn">Sample</span></div>
        ${barChart(arr)}<p class="hint" style="margin-top:6px">Students per 5 minutes. This is a sample projection, not a measurement. Heading-to-mess signals are anonymous and self-reported (${ints} now).</p></div>
      <div class="card stack"><div class="sec-h" style="margin:0"><h2 style="font-size:1.1rem">Update crowd status</h2></div>
        <div class="ctrl" role="group" aria-label="Set crowd level">${['low', 'moderate', 'high'].map((k) => `<button data-act="preset" data-k="${k}" aria-pressed="${!s.stale && lv === k}"><i style="background:${LV[k][1]}"></i>${LV[k][0].replace(' crowd', '')}<span class="small muted" style="font-weight:500">${MP.WAITTXT(th)[k]}</span></button>`).join('')}</div>
        <form class="stack" data-form="setwait"><div class="field"><label for="wt">Estimated waiting time (minutes)</label>
          <div class="stepper"><button type="button" data-act="step" data-d="-1" aria-label="One minute less">−</button><input class="in num" id="wt" name="wait" type="number" min="0" max="90" inputmode="numeric" value="${s.wait}"><button type="button" data-act="step" data-d="1" aria-label="One minute more">+</button></div>
          <span class="hint">${th.modMax + 1}–${th.highMin} min has no category yet and will show as "Status definition pending".</span></div>
          <div class="row wrap"><button class="btn grow" type="submit">Publish update</button><button class="btn ghost" type="button" data-act="confirm-ok">${I('refresh')} Still accurate</button></div></form>
        <p class="small muted">Last updated ${MP.fmtTime(s.updatedAt)} by ${E(s.by || 'staff')}. Students see changes immediately.</p></div>
      <div class="card stack"><h2 style="font-size:1.1rem">Check against the real queue</h2>
        <form class="row wrap" data-form="obs" style="align-items:flex-end"><div class="field grow"><label for="ob">Observed wait (min)</label><input class="in num" id="ob" name="obs" type="number" min="0" max="90" inputmode="numeric" required></div><button class="btn soft" type="submit">Log check</button></form>
        <p class="small muted">${acc ? 'Last ' + acc.n + ' checks: estimates were off by ' + acc.avg + ' min on average.' : 'No checks logged yet. Compare the estimate with the actual queue now and then.'}</p></div>
      <div class="card"><h2 style="font-size:1.1rem;margin-bottom:4px">Preparation insights</h2>${insights(hid, arr)}
        <div class="banner info" style="margin-top:8px">${I('shield')}<span>Suggestions only. Nothing here changes production or staffing. Staff make the final call.</span></div></div>`);
  };

  MP.acts.preset = (el) => { const u = MP.me(), k = el.dataset.k; MP.setStatus(MP.selHall(u), MP.presetWait[k], u); MP.toast('Published: ' + LV[k][0] + '.'); };
  MP.acts.step = (el) => { const i = MP.$('#wt'); i.value = Math.min(90, Math.max(0, (+i.value || 0) + +el.dataset.d)); };
  MP.acts['confirm-ok'] = () => { const u = MP.me(); MP.refreshStamp(MP.selHall(u), u); MP.toast('Marked as still accurate.'); };
  MP.forms.setwait = (f, v) => { const u = MP.me(); MP.setStatus(MP.selHall(u), v.wait, u) ? MP.toast('Waiting time published.') : MP.toast('Enter minutes between 0 and 90.', 'bad'); };
  MP.forms.obs = (f, v) => { const n = Math.round(+v.obs); if (!isFinite(n) || n < 0 || n > 90) return MP.toast('Enter minutes between 0 and 90.', 'bad'); const u = MP.me(); MP.addObs(MP.selHall(u), n, u.name); MP.toast('Check logged.'); };

  /* menu management */
  const form = (it) => `<form class="stack" data-form="menuitem"><input type="hidden" name="id" value="${it ? it.id : ''}">
    <div class="field"><label for="mn">Food item</label><input class="in" id="mn" name="name" value="${it ? E(it.name) : ''}" maxlength="40" required></div>
    <div class="field"><label for="mm">Meal</label><select class="in" id="mm" name="meal">${MP.MEALS.map((m) => `<option value="${m.id}" ${it && it.meal === m.id ? 'selected' : ''}>${m.name}</option>`).join('')}</select></div>
    <div class="field"><label for="mi">Photo (optional)</label><input class="in" id="mi" type="file" accept="image/*" data-input="menu-img" style="padding-top:10px"></div>
    <label class="row"><input type="checkbox" name="available" ${!it || it.available ? 'checked' : ''} style="width:22px;height:22px"> Available</label>
    <div class="row wrap" style="justify-content:flex-end"><button class="btn ghost" type="button" data-act="modal-close">Cancel</button><button class="btn" type="submit">${it ? 'Save changes' : 'Add item'}</button></div></form>`;

  MP.views['kitchen-menu'] = (u) => {
    const hid = MP.selHall(u); if (!kday || MP.menuDays().indexOf(kday) < 0) kday = MP.dateKey();
    const items = MP.menuFor(hid, kday);
    return MP.shell(u, 'kitchen-menu', `<div class="topbar"><h1>Menu management</h1></div>${hallSelect(u)}${MP.dayStrip(kday, 'k-day')}
      <div class="row wrap"><button class="btn grow" data-act="add-item">${I('plus')} Add food item</button><button class="btn ghost" data-act="copy-day">Copy from…</button></div>
      <div class="card">${items.length ? MP.MEALS.map((m) => { const l = items.filter((x) => x.meal === m.id); return `<div class="meal"><div class="meal-h"><h3>${m.name}</h3><span class="small muted">${l.length} item${l.length === 1 ? '' : 's'}</span></div>
        ${l.length ? `<div class="list">${l.map((x) => `<div class="li"><div class="thumb" style="width:44px;height:44px;font-size:1.4rem">${x.img ? `<img src="${E(x.img)}" alt="">` : MP.foodIcon(x.name)}</div><div class="grow"><div style="font-weight:700;overflow-wrap:anywhere">${E(x.name)}</div><div class="small muted">${x.available ? 'Available' : 'Unavailable'}</div></div>
          <button class="switch" role="switch" aria-checked="${x.available}" aria-label="${E(x.name)} available" data-act="toggle-item" data-id="${x.id}"></button>
          <div class="rowact"><button class="iconbtn" data-act="edit-item" data-id="${x.id}" aria-label="Edit ${E(x.name)}">${I('edit')}</button><button class="iconbtn" data-act="del-item" data-id="${x.id}" aria-label="Delete ${E(x.name)}">${I('trash')}</button></div></div>`).join('')}</div>` : '<p class="small muted">Nothing listed. Add an item above.</p>'}</div>`; }).join('') : `<div class="empty">${I('utensils')}<b>No menu for ${MP.dayParts(kday).full}</b><span>Add items or copy another day's menu.</span></div>`}</div>`);
  };
  MP.acts['k-day'] = (el) => { kday = el.dataset.d; MP.render(); };
  MP.acts['add-item'] = () => { pendingImg = undefined; MP.modal({ title: 'Add food item', body: form(null) }); };
  MP.acts['edit-item'] = (el) => { pendingImg = undefined; const it = MP.menuFor(MP.selHall(MP.me()), kday).find((x) => x.id === el.dataset.id); if (it) MP.modal({ title: 'Edit food item', body: form(it) }); };
  MP.acts['toggle-item'] = (el) => { const hid = MP.selHall(MP.me()), it = MP.menuFor(hid, kday).find((x) => x.id === el.dataset.id); MP.editItem(hid, kday, el.dataset.id, { available: !it.available }); MP.toast(it.name + (it.available ? ' marked unavailable.' : ' is available again.')); };
  MP.acts['del-item'] = (el) => { const hid = MP.selHall(MP.me()), it = MP.menuFor(hid, kday).find((x) => x.id === el.dataset.id); MP.confirm('Delete ' + it.name + '?', 'It is removed from the menu students see.', 'Delete', () => { MP.deleteItem(hid, kday, it.id); MP.toast('Item deleted.'); }, true); };
  MP.forms.menuitem = (f, v) => {
    const hid = MP.selHall(MP.me()), name = v.name.trim(); if (!name) return;
    const patch = { name, meal: v.meal, available: v.available === 'on' }; if (pendingImg !== undefined) patch.img = pendingImg;
    if (v.id) MP.editItem(hid, kday, v.id, patch); else MP.addItem(hid, kday, patch);
    MP.closeModal(true); MP.render(); MP.toast(v.id ? 'Item updated.' : 'Item added. Students see it now.');
  };
  MP.inputs['menu-img'] = (el) => {
    const file = el.files && el.files[0]; if (!file) return;
    const rd = new FileReader();
    rd.onload = () => { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'), s = 128, r = Math.min(img.width, img.height); c.width = c.height = s; c.getContext('2d').drawImage(img, (img.width - r) / 2, (img.height - r) / 2, r, r, 0, 0, s, s); pendingImg = c.toDataURL('image/jpeg', 0.7); MP.toast('Photo attached.'); }; img.onerror = () => MP.toast('That file is not a usable image.', 'bad'); img.src = rd.result; };
    rd.readAsDataURL(file);
  };
  MP.acts['copy-day'] = () => { const opts = MP.menuDays().filter((d) => d !== kday).map((d) => `<option value="${d}">${MP.dayParts(d).full}</option>`).join(''); MP.modal({ title: 'Copy menu', focus: false, body: `<form class="stack" data-form="copyday"><p class="muted small">Replaces the menu for ${MP.dayParts(kday).full}.</p><div class="field"><label for="cd">Copy from</label><select class="in" id="cd" name="from">${opts}</select></div><div class="row wrap" style="justify-content:flex-end"><button class="btn ghost" type="button" data-act="modal-close">Cancel</button><button class="btn" type="submit">Copy menu</button></div></form>` }); };
  MP.forms.copyday = (f, v) => { MP.copyDay(MP.selHall(MP.me()), v.from, kday); MP.closeModal(true); MP.render(); MP.toast('Menu copied.'); };

  MP.views['kitchen-log'] = (u) => {
    const hid = MP.selHall(u), obs = (MP.store.get().obs[hid] || []).slice(-6).reverse(), acc = MP.accuracy(hid);
    return MP.shell(u, 'kitchen-log', `<div class="topbar"><h1>Status log</h1></div>${hallSelect(u)}
      <div class="card"><div class="sec-h"><h3>Waiting time (minutes)</h3><span class="tag warn">Includes demo data</span></div>${MP.lineChart(MP.store.get().history[hid] || [])}</div>
      <div class="card"><h3 style="margin-bottom:6px">Queue checks</h3>${obs.length ? `<div class="list">${obs.map((o) => `<div class="li"><div class="grow"><b class="num">Estimated ${o.estimated} · Observed ${o.observed}</b><div class="small muted">${E(o.by)}</div></div><span class="tag ${Math.abs(o.observed - o.estimated) <= 3 ? 'ok' : 'warn'}">${o.observed - o.estimated > 0 ? '+' : ''}${o.observed - o.estimated} min</span><span class="small muted num">${MP.fmtTime(o.ts)}</span></div>`).join('')}</div><p class="small muted">${acc ? 'Average difference: ' + acc.avg + ' min' : ''}</p>` : '<p class="muted small">No queue checks yet. Log one from the overview.</p>'}</div>
      <div class="card"><h3 style="margin-bottom:6px">Recent updates</h3><div class="list">${MP.historyList(hid, 10)}</div></div>`);
  };
})(window.MP);
