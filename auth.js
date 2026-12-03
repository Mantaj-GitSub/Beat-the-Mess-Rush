/* Login, registration, account */
(function (MP) {
  const I = MP.icon, E = MP.esc;
  MP.views = MP.views || {};
  const authShell = (title, sub, body) => `<div class="lwrap"><div class="authpage">
    <a class="logo" href="#home"><span class="mark">${I('pulse')}</span>MessPulse</a>
    <div class="card authcard stack"><div><h1 style="font-size:1.6rem">${title}</h1><p class="muted" style="margin-top:4px">${sub}</p></div>${body}</div>
    <button class="btn ghost sm" data-act="go" data-to="home">${I('home')} Back to home</button></div></div>`;

  MP.views.login = () => authShell('Welcome back', 'Log in to see how busy your mess is right now.', `
    <form class="stack" data-form="login" novalidate>
      <div class="field"><label for="le">Email</label><input class="in" id="le" name="email" type="email" autocomplete="username" inputmode="email" required></div>
      <div class="field"><label for="lp">Password</label><input class="in" id="lp" name="pw" type="password" autocomplete="current-password" required></div>
      <div class="err" id="autherr" role="alert"></div>
      <button class="btn block" type="submit">Log in</button>
    </form>
    <div class="stack" style="gap:8px"><div class="eyebrow">Try a demo account</div>
      <div class="demochips">
        <button type="button" data-act="demo" data-e="student@demo.edu" data-p="demo1234">Student</button>
        <button type="button" data-act="demo" data-e="staff@demo.edu" data-p="staff1234">Kitchen staff</button>
        <button type="button" data-act="demo" data-e="admin@demo.edu" data-p="admin1234">Administrator</button>
      </div><p class="hint">Demo accounts only. Passwords are stored in this browser.</p></div>
    <p class="small muted" style="text-align:center">New student? <a href="#register">Create an account</a></p>`);

  MP.views.register = () => authShell('Create student account', 'We keep only your name and email. Staff accounts are created by an administrator.', `
    <form class="stack" data-form="register" novalidate>
      <div class="field"><label for="rn">Full name</label><input class="in" id="rn" name="name" autocomplete="name" required></div>
      <div class="field"><label for="re">Email</label><input class="in" id="re" name="email" type="email" autocomplete="username" inputmode="email" required></div>
      <div class="field"><label for="rp">Password</label><input class="in" id="rp" name="pw" type="password" autocomplete="new-password" required><span class="hint">At least 8 characters.</span></div>
      <div class="err" id="autherr" role="alert"></div>
      <button class="btn block" type="submit">Create account</button>
    </form>
    <p class="hint">${I('shield')} Your name is never shown to other students. Heading-to-mess signals appear only as a total.</p>
    <p class="small muted" style="text-align:center">Already registered? <a href="#login">Log in</a></p>`);

  const fail = (m) => { const e = MP.$('#autherr'); if (e) e.textContent = m; };
  MP.forms.login = (f, v) => {
    if (!v.email || !v.pw) return fail('Enter your email and password.');
    const u = MP.login(v.email, v.pw);
    if (!u) return fail('Email or password is incorrect.');
    MP.toast('Welcome, ' + u.name.split(' ')[0] + '.'); MP.go(MP.home(u));
  };
  MP.forms.register = (f, v) => {
    if (!v.name.trim()) return fail('Enter your name.');
    if (!/^\S+@\S+\.\S+$/.test(v.email)) return fail('Enter a valid email address.');
    if (v.pw.length < 8) return fail('Password needs at least 8 characters.');
    const r = MP.register(v.name, v.email, v.pw);
    if (r.error) return fail(r.error);
    MP.toast('Account created. Welcome to MessPulse.'); MP.go('student');
  };
  MP.acts.demo = (el) => { MP.$('#le').value = el.dataset.e; MP.$('#lp').value = el.dataset.p; MP.$('#lp').focus(); };

  /* account page (all roles) */
  const ROLE = { student: 'Student', staff: 'Kitchen staff', admin: 'Administrator' };
  MP.views.account = (u) => MP.shell(u, 'account', `
    <div class="topbar"><h1>Account</h1></div>
    <div class="card stack"><div class="row"><span class="avatar" style="width:56px;height:56px;font-size:1.1rem">${E(MP.initials(u.name))}</span>
      <div class="grow"><b style="font-family:var(--font-d);color:var(--head)">${E(u.name)}</b><div class="small muted" style="overflow-wrap:anywhere">${E(u.email)}</div></div><span class="tag">${ROLE[u.role]}</span></div>
      <form class="stack" data-form="profile"><div class="field"><label for="pn">Display name</label><input class="in" id="pn" name="name" value="${E(u.name)}" required></div>
      <button class="btn soft" type="submit">Save name</button></form></div>
    ${u.role !== 'student' ? `<div class="card stack"><h3>Student view</h3><p class="muted small">See what students see. Arrival signals are turned off in this preview.</p><button class="btn ghost" data-act="go" data-to="student">${I('eye')} Open student view</button></div>` : ''}
    <div class="card stack"><h3>Privacy</h3><p class="muted small">MessPulse stores your name, email and role. Arrival signals are anonymous totals and expire automatically. Crowd figures in this demo are sample data.</p>
      ${u.role === 'student' ? `<button class="btn ghost danger-t" data-act="del-me" style="color:var(--bad-ink)">${I('trash')} Delete my account</button>` : ''}</div>
    <button class="btn ghost" data-act="logout">${I('logout')} Log out</button>`);
  MP.forms.profile = (f, v) => {
    const n = v.name.trim(); if (!n) return MP.toast('Name cannot be empty.', 'bad');
    const u = MP.me(); MP.store.update((d) => { d.users.find((x) => x.id === u.id).name = n; }); MP.toast('Name updated.');
  };
  MP.acts.logout = () => MP.confirm('Log out?', 'You will need to log in again to see crowd status.', 'Log out', () => { MP.logout(); MP.toast('Logged out.'); MP.go('home'); });
  MP.acts['del-me'] = () => MP.confirm('Delete your account?', 'Your name, email and any arrival signal are removed from this demo.', 'Delete account', () => {
    const u = MP.me(); MP.logout();
    MP.store.update((d) => { d.users = d.users.filter((x) => x.id !== u.id); Object.keys(d.intents).forEach((h) => { d.intents[h] = d.intents[h].filter((i) => i.uid !== u.id); }); });
    MP.toast('Account deleted.'); MP.go('home');
  }, true);
})(window.MP);
