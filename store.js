/* MessPulse data layer.
   Demo backend: localStorage. Every function below maps onto one Firestore/Supabase call,
   so a real backend can replace this file without touching the views. */
(function (MP) {
  const KEY = 'messpulse.v1';
  const MIN = 60000;
  MP.MEALS = [
    { id: 'breakfast', name: 'Breakfast', from: '07:30', to: '09:30' },
    { id: 'lunch', name: 'Lunch', from: '12:30', to: '14:30' },
    { id: 'snacks', name: 'Snacks', from: '16:30', to: '18:00' },
    { id: 'dinner', name: 'Dinner', from: '19:30', to: '21:30' }
  ];
  let S = null, persist = true;
  const subs = new Set();

  /* demo-only password hash. A real backend must use its own auth service. */
  function hash(s) {
    let a = 0xdeadbeef, b = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
  }
  const EMOJI = [[/poha|upma|idli|dosa|paratha|puri|chilla|sandwich|toast/i, '🥞'], [/egg|omelette/i, '🍳'], [/tea|chai|coffee/i, '☕'], [/milk|lassi|shake|juice/i, '🥛'], [/rice|biryani|pulao|khichdi/i, '🍚'], [/dal|rajma|chole|sambar|kadhi|curry|paneer|sabzi|aloo|gobi|chicken/i, '🍛'], [/roti|chapati|naan|phulka/i, '🫓'], [/salad|raita|curd/i, '🥗'], [/samosa|pakora|vada|bhaji|noodles|momo|pasta|maggi/i, '🥟'], [/gulab|kheer|halwa|jalebi|ice|sweet|cake/i, '🍮'], [/fruit|banana|apple/i, '🍌']];
  MP.foodIcon = (n) => { for (const [r, e] of EMOJI) if (r.test(n)) return e; return '🍽️'; };

  const MENU = {
    breakfast: ['Poha|Boiled Eggs|Masala Tea', 'Aloo Paratha|Curd|Chai', 'Idli|Sambar|Coconut Chutney', 'Upma|Banana|Milk', 'Chole Bhature|Lassi', 'Masala Dosa|Sambar|Tea', 'Puri Bhaji|Jalebi|Chai'],
    lunch: ['Rajma|Jeera Rice|Roti|Salad', 'Dal Tadka|Aloo Gobi|Roti|Rice', 'Kadhi Pakora|Rice|Roti|Raita', 'Paneer Butter Masala|Roti|Rice', 'Chole|Rice|Roti|Boondi Raita', 'Veg Biryani|Raita|Papad', 'Dal Makhani|Mix Veg|Naan|Rice'],
    snacks: ['Samosa|Tea', 'Veg Sandwich|Chai', 'Pakora|Tea', 'Maggi|Coffee', 'Bread Pakora|Chai', 'Veg Momos|Tea', 'Dahi Vada|Chai'],
    dinner: ['Dal Fry|Mix Veg|Roti|Rice', 'Egg Curry|Roti|Rice|Salad', 'Paneer Bhurji|Roti|Dal|Rice', 'Chicken Curry|Roti|Rice|Gulab Jamun', 'Khichdi|Kadhi|Papad', 'Veg Pulao|Raita|Dal', 'Aloo Matar|Roti|Rice|Kheer']
  };
  function seedMenu(today) {
    const out = {};
    for (let d = -1; d < 7; d++) {
      const key = MP.addDays(today, d), idx = ((new Date(key + 'T12:00:00').getDay()) + 6) % 7;
      out[key] = [];
      MP.MEALS.forEach((m) => MENU[m.id][idx].split('|').forEach((n) => out[key].push({ id: MP.uid('f'), meal: m.id, name: n, available: true, img: '' })));
    }
    return out;
  }
  function seedHistory(waits) {
    const now = Date.now(), n = 10, out = [];
    for (let i = n; i >= 1; i--) {
      const base = waits, w = Math.max(1, Math.round(base + Math.sin(i * 1.7) * 3 + (i % 3) - 1));
      out.push({ ts: now - i * 14 * MIN, wait: w });
    }
    return out;
  }
  function seed() {
    const now = Date.now(), today = MP.dateKey();
    const halls = [{ id: 'h1', name: 'Boys Hostel Mess', active: true }, { id: 'h2', name: 'Girls Hostel Mess', active: true }, { id: 'h3', name: 'Central University Mess', active: true }];
    const waits = { h1: 3, h2: 9, h3: 18 }, ago = { h1: 4, h2: 7, h3: 2 };
    const st = {}, hist = {}, menu = {}, intents = {};
    halls.forEach((h) => {
      st[h.id] = { wait: waits[h.id], updatedAt: now - ago[h.id] * MIN, source: 'demo', by: 'Demonstration data' };
      hist[h.id] = seedHistory(waits[h.id]).concat([{ ts: st[h.id].updatedAt, wait: waits[h.id] }]);
      menu[h.id] = seedMenu(today);
      intents[h.id] = Array.from({ length: { h1: 5, h2: 9, h3: 16 }[h.id] }, (_, i) => ({ uid: 'sample' + i, ts: now - (i % 20) * MIN }));
    });
    return {
      v: 1, halls, status: st, history: hist, menu, intents, obs: {}, reads: {},
      th: { lowMax: 5, modMax: 12, highMin: 15, staleMin: 30, intentMin: 30 },
      users: [
        { id: 'u1', name: 'Aarav Sharma', email: 'student@demo.edu', pw: hash('demo1234'), role: 'student' },
        { id: 'u2', name: 'Meera Kitchen', email: 'staff@demo.edu', pw: hash('staff1234'), role: 'staff' },
        { id: 'u3', name: 'Campus Admin', email: 'admin@demo.edu', pw: hash('admin1234'), role: 'admin' }
      ],
      notes: [{ id: 'n0', ts: now - 40 * MIN, text: 'Welcome to MessPulse. All crowd figures here are demonstration data.' }]
    };
  }
  function load() {
    try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; persist = false; }
    if (!S || S.v !== 1) S = seed();
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { persist = false; }
  }
  function emit() { subs.forEach((f) => { try { f(); } catch (e) { console.error(e); } }); }
  const api = (MP.store = {});
  api.persisted = () => persist;
  api.get = () => S;
  api.subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
  api.update = (fn) => { fn(S); save(); emit(); };
  api.reset = () => { S = seed(); save(); emit(); };
  api.hash = hash;
  window.addEventListener('storage', (e) => { if (e.key === KEY) { load(); emit(); } });
  load(); save();
  MP.MIN = MIN;
})(window.MP);
