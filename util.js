/* MessPulse: shared helpers (namespace MP). */
window.MP = window.MP || {};
(function (MP) {
  const ICONS = {
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    pulse: '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    building: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
    sliders: '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    edit: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    trend: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
    nav: '<polygon points="3 11 22 2 13 21 11 13 3 11"/>',
    wifioff: '<path d="M12 20h.01"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/><path d="M5 12.859a10 10 0 0 1 5.17-2.69"/><path d="M19 12.859a10 10 0 0 0-2.007-1.523"/><path d="M2 8.82a15 15 0 0 1 4.177-2.643"/><path d="M22 8.82a15 15 0 0 0-11.288-3.764"/><path d="m2 2 20 20"/>',
    chevd: '<path d="m6 9 6 6 6-6"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    list: '<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M8 6h13"/>',
    menu: '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
    eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>'
  };
  MP.icon = (n, cls) => `<svg class="i ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
  MP.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  MP.uid = (p) => (p || 'id') + Math.random().toString(36).slice(2, 9);
  MP.$ = (s, r) => (r || document).querySelector(s);
  MP.$$ = (s, r) => [...(r || document).querySelectorAll(s)];

  const pad = (n) => String(n).padStart(2, '0');
  MP.dateKey = (d) => { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  MP.addDays = (key, n) => { const d = new Date(key + 'T12:00:00'); d.setDate(d.getDate() + n); return MP.dateKey(d); };
  MP.fmtTime = (ts) => new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  MP.fmtDate = (d) => (d || new Date()).toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' });
  MP.dayParts = (key) => { const d = new Date(key + 'T12:00:00'); return { wd: d.toLocaleDateString([], { weekday: 'short' }), n: d.getDate(), full: d.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'short' }) }; };
  MP.ago = (ts) => {
    const m = Math.floor((Date.now() - ts) / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return m + ' min ago';
    const h = Math.floor(m / 60);
    return h < 24 ? h + ' h ago' : Math.floor(h / 24) + ' d ago';
  };
  MP.greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good Morning!' : h < 17 ? 'Good Afternoon!' : 'Good Evening!'; };
  MP.initials = (n) => String(n || '?').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  MP.toast = (msg, kind) => {
    const box = MP.$('#toasts'); if (!box) return;
    const t = document.createElement('div');
    t.className = 'toast ' + (kind || '');
    t.innerHTML = MP.icon(kind === 'bad' ? 'alert' : 'check') + '<span>' + MP.esc(msg) + '</span>';
    box.appendChild(t);
    setTimeout(() => t.remove(), 3600);
  };

  /* modal sheet. opts: {title, body(html), actions:[{label,cls,act}], onclose} */
  MP.modal = (opts) => {
    MP.closeModal(true);
    const o = MP.$('#overlay');
    o.innerHTML = `<div class="scrim" data-scrim><div class="sheet" role="dialog" aria-modal="true" aria-label="${MP.esc(opts.title)}">
      <div class="row between" style="margin-bottom:12px"><h2 style="font-size:1.25rem">${MP.esc(opts.title)}</h2>
      <button class="iconbtn" data-act="modal-close" aria-label="Close">${MP.icon('x')}</button></div>
      <div class="stack">${opts.body || ''}</div></div></div>`;
    MP._modal = opts;
    const f = o.querySelector('input,select,textarea,button.btn');
    if (f && opts.focus !== false) setTimeout(() => f.focus(), 30);
  };
  MP.closeModal = (silent) => {
    const o = MP.$('#overlay'); if (o) o.innerHTML = '';
    const m = MP._modal; MP._modal = null;
    if (!silent && m && m.onclose) m.onclose();
    if (!silent && MP.flushPending) MP.flushPending();
  };
  /* in-page confirmation (browser confirm() is unavailable in the viewer) */
  MP.confirm = (title, text, label, onYes, danger) => {
    MP.modal({ title, focus: false, body: `<p class="muted">${MP.esc(text)}</p>
      <div class="row wrap" style="justify-content:flex-end"><button class="btn ghost" data-act="modal-close">Cancel</button>
      <button class="btn ${danger ? 'danger' : ''}" data-act="confirm-yes">${MP.esc(label)}</button></div>` });
    MP._yes = onYes;
  };
  MP.busy = () => {
    const a = document.activeElement;
    return !!MP._modal || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));
  };

  /* action delegation: modules register MP.acts[name] = (el, event) => {} */
  MP.acts = {
    'modal-close': () => MP.closeModal(),
    'confirm-yes': () => { const f = MP._yes; MP._yes = null; MP.closeModal(true); if (f) f(); if (MP.flushPending) MP.flushPending(); }
  };
  MP.forms = {};
  MP.inputs = {};
  document.addEventListener('click', (e) => {
    if (e.target.matches && e.target.matches('[data-scrim]')) return MP.closeModal();
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const fn = MP.acts[el.dataset.act];
    if (fn) { e.preventDefault(); fn(el, e); }
  });
  document.addEventListener('submit', (e) => {
    const f = e.target.closest('[data-form]');
    if (!f) return;
    e.preventDefault();
    const fn = MP.forms[f.dataset.form];
    if (fn) fn(f, Object.fromEntries(new FormData(f).entries()));
  });
  document.addEventListener('input', (e) => {
    const el = e.target.closest('[data-input]');
    if (el && MP.inputs[el.dataset.input]) MP.inputs[el.dataset.input](el);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && MP._modal) MP.closeModal(); });
})(window.MP);
