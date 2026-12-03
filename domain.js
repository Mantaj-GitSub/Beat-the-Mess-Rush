/* MessPulse domain logic: status rules, menus, intents, auth, admin operations. */
(function (MP) {
  const st = MP.store, MIN = MP.MIN;
  const S = () => st.get();
  const LABEL = { low: 'Low crowd', moderate: 'Moderate crowd', high: 'High crowd', pending: 'Status definition pending', stale: 'Not live' };
  const MSG = { low: 'Great time to visit!', moderate: 'Moderate crowd. Plan accordingly.', high: 'Mess is busy. Consider visiting later.', pending: 'This waiting time sits in a range the project has not classified yet.', stale: 'This information is out of date. Check the queue yourself.' };
  MP.LABEL = LABEL; MP.MSG = MSG;
  MP.SHORT = { low: 'Green', moderate: 'Yellow', high: 'Red', pending: 'Pending', stale: 'Stale' };
  MP.WAITTXT = (th) => ({ low: 'Under ' + th.lowMax + ' min', moderate: th.lowMax + '–' + th.modMax + ' min', pending: th.modMax + '–' + th.highMin + ' min', high: 'Over ' + th.highMin + ' min' });

  MP.levelFor = (w, th) => { th = th || S().th; return w < th.lowMax ? 'low' : w <= th.modMax ? 'moderate' : w > th.highMin ? 'high' : 'pending'; };
  MP.presetWait = { low: 3, moderate: 9, high: 18 };
  MP.hall = (id) => S().halls.find((h) => h.id === id);
  MP.activeHalls = () => S().halls.filter((h) => h.active);

  MP.statusFor = (id) => {
    const s = S().status[id]; if (!s) return null;
    const stale = Date.now() - s.updatedAt > S().th.staleMin * MIN;
    const level = MP.levelFor(s.wait);
    return { wait: s.wait, level, shown: stale ? 'stale' : level, stale, updatedAt: s.updatedAt, source: s.source, by: s.by, minsAgo: Math.floor((Date.now() - s.updatedAt) / MIN) };
  };
  MP.trend = (id) => {
    const h = S().history[id] || []; if (h.length < 2) return 'steady';
    const d = h[h.length - 1].wait - h[h.length - 2].wait;
    return d >= 2 ? 'rising' : d <= -2 ? 'easing' : 'steady';
  };
  MP.setStatus = (id, wait, user) => {
    wait = Math.round(Number(wait));
    if (!isFinite(wait) || wait < 0 || wait > 90) return false;
    st.update((d) => {
      const before = MP.levelFor(d.status[id] ? d.status[id].wait : 0, d.th), after = MP.levelFor(wait, d.th), now = Date.now();
      d.status[id] = { wait, updatedAt: now, source: 'staff', by: user ? user.name : 'Staff' };
      (d.history[id] = d.history[id] || []).push({ ts: now, wait });
      d.history[id] = d.history[id].slice(-80);
      if (before !== after) d.notes.unshift({ id: MP.uid('n'), ts: now, hall: id, text: MP.hall(id).name + ' is now: ' + LABEL[after] + ' (about ' + wait + ' min).' });
      d.notes = d.notes.slice(0, 40);
    });
    return true;
  };
  MP.refreshStamp = (id, user) => { const s = S().status[id]; if (s) MP.setStatus(id, s.wait, user); };

  /* arrival intentions: anonymous aggregate, expire after intentMin */
  MP.intentCount = (id) => (S().intents[id] || []).filter((i) => Date.now() - i.ts < S().th.intentMin * MIN).length;
  MP.hasIntent = (id, uid) => (S().intents[id] || []).some((i) => i.uid === uid && Date.now() - i.ts < S().th.intentMin * MIN);
  MP.setIntent = (id, uid, on) => st.update((d) => {
    const list = (d.intents[id] || []).filter((i) => i.uid !== uid && Date.now() - i.ts < d.th.intentMin * MIN);
    if (on) list.push({ uid, ts: Date.now() });
    d.intents[id] = list;
  });

  /* sample projection for the next 30 minutes. A model of demo data, not a measurement. */
  MP.projection = (id) => {
    const s = MP.statusFor(id); if (!s) return [];
    const seed = id.split('').reduce((a, c) => a + c.charCodeAt(0), 0), tr = MP.trend(id);
    const base = 6 + s.wait * 1.6, ints = MP.intentCount(id), out = [];
    for (let i = 0; i <= 6; i++) {
      const f = tr === 'rising' ? 1 + 0.05 * i : tr === 'easing' ? 1 - 0.035 * i : 1;
      const v = base * f * (1 + 0.1 * Math.sin(i * 1.3 + seed)) + (i > 0 ? (ints / 6) * (1.2 - i * 0.12) : 0);
      out.push({ label: i === 0 ? 'Now' : '+' + i * 5, min: i * 5, value: Math.max(1, Math.round(v)) });
    }
    return out;
  };
  MP.demandLevel = (arr) => { const avg = arr.slice(1).reduce((a, b) => a + b.value, 0) / Math.max(1, arr.length - 1); return avg < 14 ? 'Low' : avg < 26 ? 'Moderate' : 'High'; };

  /* meal timing */
  const mins = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const f12 = (t) => { const [h, m] = t.split(':').map(Number); return (h % 12 || 12) + ':' + String(m).padStart(2, '0') + ' ' + (h < 12 ? 'AM' : 'PM'); };
  MP.f12 = f12;
  MP.mealState = () => {
    const n = new Date(), cur = n.getHours() * 60 + n.getMinutes();
    const open = MP.MEALS.find((m) => cur >= mins(m.from) && cur < mins(m.to));
    let next = MP.MEALS.find((m) => mins(m.from) > cur), tomorrow = false;
    if (!next) { next = MP.MEALS[0]; tomorrow = true; }
    return { open, next, tomorrow };
  };

  /* menus */
  MP.menuFor = (hall, day) => ((S().menu[hall] || {})[day] || []);
  MP.addItem = (hall, day, it) => st.update((d) => {
    d.menu[hall] = d.menu[hall] || {}; (d.menu[hall][day] = d.menu[hall][day] || []).push({ id: MP.uid('f'), meal: it.meal, name: it.name, available: it.available !== false, img: it.img || '' });
  });
  MP.editItem = (hall, day, id, patch) => st.update((d) => { const it = ((d.menu[hall] || {})[day] || []).find((x) => x.id === id); if (it) Object.assign(it, patch); });
  MP.deleteItem = (hall, day, id) => st.update((d) => { if (d.menu[hall] && d.menu[hall][day]) d.menu[hall][day] = d.menu[hall][day].filter((x) => x.id !== id); });
  MP.copyDay = (hall, from, to) => st.update((d) => { d.menu[hall][to] = (d.menu[hall][from] || []).map((x) => Object.assign({}, x, { id: MP.uid('f') })); });
  MP.menuDays = () => { const t = MP.dateKey(); return Array.from({ length: 7 }, (_, i) => MP.addDays(t, i)); };

  /* notifications */
  MP.unread = (uid) => S().notes.filter((n) => n.ts > (S().reads[uid] || 0)).length;
  MP.markRead = (uid) => st.update((d) => { d.reads[uid] = Date.now(); });
  MP.note = (text, hall) => st.update((d) => { d.notes.unshift({ id: MP.uid('n'), ts: Date.now(), hall, text }); d.notes = d.notes.slice(0, 40); });

  /* queue observations: staff log the real wait to check the estimate */
  MP.addObs = (hall, observed, by) => st.update((d) => {
    (d.obs[hall] = d.obs[hall] || []).push({ ts: Date.now(), observed, estimated: d.status[hall].wait, by }); d.obs[hall] = d.obs[hall].slice(-30);
  });
  MP.accuracy = (hall) => {
    const o = (S().obs[hall] || []).slice(-5); if (!o.length) return null;
    return { n: o.length, avg: Math.round((o.reduce((a, x) => a + Math.abs(x.observed - x.estimated), 0) / o.length) * 10) / 10 };
  };

  /* session + auth */
  let mem = null;
  const SK = 'messpulse.session';
  MP.me = () => {
    let id = mem; try { id = localStorage.getItem(SK) || mem; } catch (e) {}
    return S().users.find((u) => u.id === id) || null;
  };
  const setSess = (id) => { mem = id; try { id ? localStorage.setItem(SK, id) : localStorage.removeItem(SK); } catch (e) {} };
  MP.login = (email, pw) => {
    const u = S().users.find((x) => x.email === String(email).trim().toLowerCase());
    if (!u || u.pw !== st.hash(pw)) return null;
    setSess(u.id); return u;
  };
  MP.logout = () => setSess(null);
  MP.register = (name, email, pw) => {
    email = String(email).trim().toLowerCase(); name = String(name).trim();
    if (S().users.some((u) => u.email === email)) return { error: 'An account with this email already exists.' };
    const u = { id: MP.uid('u'), name, email, pw: st.hash(pw), role: 'student' };
    st.update((d) => d.users.push(u)); setSess(u.id); return { user: u };
  };
  MP.home = (u) => (u.role === 'admin' ? 'admin-halls' : u.role === 'staff' ? 'kitchen' : 'student');
  MP.selHall = (u) => {
    let id = null; try { id = localStorage.getItem('messpulse.hall.' + u.id); } catch (e) {}
    const ok = (x) => x && MP.hall(x) && MP.hall(x).active;
    return ok(id) ? id : (MP.activeHalls()[0] || S().halls[0] || {}).id;
  };
  MP.setHall = (u, id) => { try { localStorage.setItem('messpulse.hall.' + u.id, id); } catch (e) {} };

  /* admin */
  MP.addHall = (name) => st.update((d) => {
    const id = MP.uid('h'), src = d.halls[0] && d.menu[d.halls[0].id];
    d.halls.push({ id, name, active: true });
    d.status[id] = { wait: 4, updatedAt: Date.now(), source: 'admin', by: 'Administrator' };
    d.history[id] = [{ ts: Date.now(), wait: 4 }]; d.intents[id] = []; d.obs[id] = [];
    d.menu[id] = {}; if (src) Object.keys(src).forEach((k) => { d.menu[id][k] = src[k].map((x) => Object.assign({}, x, { id: MP.uid('f') })); });
  });
  MP.deleteHall = (id) => st.update((d) => { d.halls = d.halls.filter((h) => h.id !== id); ['status', 'history', 'menu', 'intents', 'obs'].forEach((k) => delete d[k][id]); });
  MP.setThresholds = (t) => {
    const n = { lowMax: +t.lowMax, modMax: +t.modMax, highMin: +t.highMin, staleMin: +t.staleMin, intentMin: +t.intentMin };
    if (Object.values(n).some((v) => !isFinite(v) || v < 1)) return 'All values must be positive numbers.';
    if (!(n.lowMax <= n.modMax && n.modMax <= n.highMin)) return 'Boundaries must rise in order: low limit, moderate limit, high start.';
    if (n.staleMin < 5) return 'Stale-data limit must be at least 5 minutes.';
    st.update((d) => { d.th = n; }); return '';
  };
})(window.MP);
