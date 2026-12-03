/* Administrator views: halls, users, thresholds */
(function (MP) {
  const I = MP.icon, E = MP.esc;
  MP.views = MP.views || {};
  const ROLES = { student: 'Student', staff: 'Kitchen staff', admin: 'Administrator' };
  const tabs = (cur) => `<div class="seg" role="group" aria-label="Admin sections">${[['admin-halls', 'Halls'], ['admin-users', 'Users'], ['admin-rules', 'Thresholds']].map((t) => `<button data-act="go" data-to="${t[0]}" aria-pressed="${cur === t[0]}">${t[1]}</button>`).join('')}</div>`;
  const shell = (u, cur, html) => `<div class="demo-bar">${I('alert')}<span>Prototype · demonstration data</span></div><div class="main"><div class="content"><div class="topbar"><h1>Administration</h1><button class="iconbtn" data-act="logout" aria-label="Log out">${I('logout')}</button></div>${tabs(cur)}${html}</div></div>`;

  MP.views['admin-halls'] = (u) => shell(u, 'admin-halls', `
    <form class="card row wrap" data-form="addhall" style="align-items:flex-end"><div class="field grow"><label for="hn">New dining hall</label><input class="in" id="hn" name="name" maxlength="40" placeholder="e.g. North Block Mess" required></div><button class="btn" type="submit">${I('plus')} Add</button></form>
    <div class="card"><div class="list">${MP.store.get().halls.map((h) => `<div class="li"><div class="grow"><b>${E(h.name)}</b><div class="small muted">${h.active ? 'Active' : 'Inactive'} · Demo location</div></div>
      <button class="switch" role="switch" aria-checked="${h.active}" aria-label="${E(h.name)} active" data-act="hall-active" data-id="${h.id}"></button>
      <button class="iconbtn" data-act="hall-rename" data-id="${h.id}" aria-label="Rename ${E(h.name)}">${I('edit')}</button>
      <button class="iconbtn" data-act="hall-del" data-id="${h.id}" aria-label="Delete ${E(h.name)}">${I('trash')}</button></div>`).join('')}</div></div>`);

  MP.views['admin-users'] = (u) => shell(u, 'admin-users', `
    <button class="btn" data-act="add-staff">${I('plus')} Add staff account</button>
    <div class="card"><div class="list">${MP.store.get().users.map((x) => `<div class="li"><span class="avatar">${E(MP.initials(x.name))}</span><div class="grow"><b>${E(x.name)}${x.id === u.id ? ' (you)' : ''}</b><div class="small muted" style="overflow-wrap:anywhere">${E(x.email)}</div></div>
      <select class="in" style="width:auto;min-height:40px" data-input="role" data-id="${x.id}" aria-label="Role for ${E(x.name)}" ${x.id === u.id ? 'disabled' : ''}>${Object.keys(ROLES).map((r) => `<option value="${r}" ${x.role === r ? 'selected' : ''}>${ROLES[r]}</option>`).join('')}</select>
      ${x.id === u.id ? '' : `<button class="iconbtn" data-act="user-del" data-id="${x.id}" aria-label="Remove ${E(x.name)}">${I('trash')}</button>`}</div>`).join('')}</div></div>`);

  MP.views['admin-rules'] = (u) => { const t = MP.store.get().th; return shell(u, 'admin-rules', `
    <form class="card stack" data-form="rules"><p class="muted small">Waiting times between the moderate limit and the high start show as "Status definition pending" until you decide how to classify them.</p>
      ${[['lowMax', 'Low crowd: under (min)'], ['modMax', 'Moderate crowd: up to (min)'], ['highMin', 'High crowd: over (min)'], ['staleMin', 'Mark data stale after (min)'], ['intentMin', 'Heading-to-mess signal lasts (min)']].map((f) => `<div class="field"><label for="${f[0]}">${f[1]}</label><input class="in num" id="${f[0]}" name="${f[0]}" type="number" min="1" inputmode="numeric" value="${t[f[0]]}"></div>`).join('')}
      <div class="err" id="ruleerr" role="alert"></div><button class="btn" type="submit">Save thresholds</button></form>
    <button class="btn ghost" data-act="reset-all">${I('refresh')} Reset demo data</button>`); };

  MP.forms.addhall = (f, v) => { if (!v.name.trim()) return; MP.addHall(v.name.trim()); MP.toast('Dining hall added.'); };
  MP.acts['hall-active'] = (el) => { const h = MP.hall(el.dataset.id); MP.store.update(() => { h.active = !h.active; }); MP.toast(h.name + (h.active ? ' is active.' : ' is inactive.')); };
  MP.acts['hall-rename'] = (el) => { const h = MP.hall(el.dataset.id); MP.modal({ title: 'Rename hall', body: `<form class="stack" data-form="rename"><input type="hidden" name="id" value="${h.id}"><div class="field"><label for="rn2">Name</label><input class="in" id="rn2" name="name" value="${E(h.name)}" required></div><button class="btn" type="submit">Save</button></form>` }); };
  MP.forms.rename = (f, v) => { if (!v.name.trim()) return; MP.closeModal(true); MP.store.update(() => { MP.hall(v.id).name = v.name.trim(); }); MP.toast('Renamed.'); };
  MP.acts['hall-del'] = (el) => { const h = MP.hall(el.dataset.id); if (MP.store.get().halls.length < 2) return MP.toast('Keep at least one dining hall.', 'bad'); MP.confirm('Delete ' + h.name + '?', 'Its menu and status history are removed.', 'Delete hall', () => { MP.deleteHall(h.id); MP.toast('Hall deleted.'); }, true); };
  MP.inputs.role = (el) => { MP.store.update((d) => { d.users.find((x) => x.id === el.dataset.id).role = el.value; }); MP.toast('Role updated.'); };
  MP.acts['user-del'] = (el) => { const x = MP.store.get().users.find((y) => y.id === el.dataset.id); MP.confirm('Remove ' + x.name + '?', 'This account can no longer log in.', 'Remove', () => { MP.store.update((d) => { d.users = d.users.filter((y) => y.id !== x.id); }); MP.toast('Account removed.'); }, true); };
  MP.acts['add-staff'] = () => MP.modal({ title: 'Add staff account', body: `<form class="stack" data-form="addstaff"><div class="field"><label for="sn">Name</label><input class="in" id="sn" name="name" required></div><div class="field"><label for="se">Email</label><input class="in" id="se" name="email" type="email" required></div><div class="field"><label for="sp">Temporary password</label><input class="in" id="sp" name="pw" type="text" minlength="8" required></div><div class="err" id="sterr" role="alert"></div><button class="btn" type="submit">Create account</button></form>` });
  MP.forms.addstaff = (f, v) => {
    const email = v.email.trim().toLowerCase(), e = MP.$('#sterr');
    if (v.pw.length < 8) return (e.textContent = 'Password needs at least 8 characters.');
    if (MP.store.get().users.some((x) => x.email === email)) return (e.textContent = 'That email is already registered.');
    MP.closeModal(true); MP.store.update((d) => d.users.push({ id: MP.uid('u'), name: v.name.trim(), email, pw: MP.store.hash(v.pw), role: 'staff' })); MP.toast('Staff account created.');
  };
  MP.forms.rules = (f, v) => { const m = MP.setThresholds(v); if (m) MP.$('#ruleerr').textContent = m; else MP.toast('Thresholds saved.'); };
  MP.acts['reset-all'] = () => MP.confirm('Reset demo data?', 'All halls, menus, accounts and history return to the sample set.', 'Reset', () => { MP.store.reset(); MP.logout(); MP.go('home'); }, true);
})(window.MP);
