/* Router, app shell, realtime refresh */
(function (MP) {
  const I = MP.icon;
  const NAV = {
    student: [['student', 'Status', 'pulse'], ['student-menu', 'Menu', 'utensils'], ['student-history', 'History', 'trend'], ['account', 'Account', 'user']],
    staff: [['kitchen', 'Overview', 'pulse'], ['kitchen-menu', 'Menu', 'utensils'], ['kitchen-log', 'Log', 'list'], ['account', 'Account', 'user']]
  };
  MP.shell = (u, route, html) => {
    const nav = NAV[u.role === 'student' ? 'student' : 'staff'];
    const cur = route === 'account' ? 'account' : route;
    return `<div class="demo-bar">${I('alert')}<span>Prototype · crowd figures are demonstration data${MP.store.persisted() ? '' : ' · changes not saved'}</span></div>
      <div class="main"><div class="content">${html}</div></div>
      <nav class="bnav" aria-label="Primary">${nav.map((n) => `<a href="#${n[0]}" ${cur === n[0] ? 'aria-current="page"' : ''}>${I(n[2])}<span>${n[1]}</span></a>`).join('')}</nav>`;
  };
  const PUBLIC = ['home', 'login', 'register'];
  const STAFF = ['kitchen', 'kitchen-menu', 'kitchen-log'];
  let last = null, pending = false;

  MP.render = () => {
    const app = MP.$('#app'); if (!app) return;
    let r = (location.hash || '#home').slice(1).split('?')[0] || 'home';
    const u = MP.me();
    if (!MP.views[r]) r = u ? MP.home(u) : 'home';
    if (!PUBLIC.includes(r) && !u) { r = 'login'; }
    else if (u && ['login', 'register'].includes(r)) r = MP.home(u);
    else if (u && STAFF.includes(r) && u.role === 'student') { MP.toast('Kitchen tools are for staff accounts only.', 'bad'); r = 'student'; }
    else if (u && u.role !== 'admin' && r.indexOf('admin-') === 0) { MP.toast('Administrator access only.', 'bad'); r = MP.home(u); }
    else if (u && u.role !== 'student' && r.indexOf('student-') === 0) r = MP.home(u);
    if (location.hash !== '#' + r) { history.replaceState(null, '', '#' + r); }
    const y = app.scrollTop;
    try { app.innerHTML = MP.views[r](u); }
    catch (e) { console.error(e); app.innerHTML = `<div class="lwrap"><div class="authpage"><div class="card stack"><h2>Something went wrong</h2><p class="muted">This screen could not load. Reload the page, or reset the demo data.</p><button class="btn" data-act="reset-demo">Reset demo data</button></div></div></div>`; }
    app.scrollTop = last === r ? y : 0; last = r; pending = false;
  };
  MP.flushPending = () => { if (pending && !MP.busy()) MP.render(); };
  MP.acts['reset-demo'] = () => { MP.store.reset(); MP.logout(); MP.go('home'); };

  const later = () => { if (MP.busy()) pending = true; else MP.render(); };
  MP.store.subscribe(later);
  window.addEventListener('hashchange', () => MP.render());
  document.addEventListener('focusout', () => setTimeout(() => MP.flushPending(), 60));
  setInterval(() => { if (document.visibilityState === 'visible') later(); }, 30000);
  MP.render();
})(window.MP);
