/* Landing page */
(function (MP) {
  const I = MP.icon;
  let menuOpen = false;
  MP.go = (r) => { if (location.hash === '#' + r) MP.render(); else location.hash = r; };

  MP.views = MP.views || {};
  MP.views.home = () => {
    const me = MP.me();
    const cta = me ? '<button class="btn sm" data-act="go" data-to="' + MP.home(me) + '">Open dashboard</button>' : '<button class="btn sm" data-act="go" data-to="login">Login / Get Started</button>';
    return `<div class="lnav lwrap"><div class="lin">
      <a class="logo" href="#home" data-act="scroll" data-to="top"><span class="mark">${I('pulse')}</span>MessPulse</a>
      <nav aria-label="Main">
        <button data-act="scroll" data-to="top">Home</button><button data-act="scroll" data-to="how">How It Works</button><button data-act="scroll" data-to="features">Features</button>
      </nav>
      <div class="row">${cta}<button class="iconbtn menu-btn" data-act="toggle-menu" aria-label="Menu" aria-expanded="${menuOpen}">${I(menuOpen ? 'x' : 'menu')}</button></div>
    </div>${menuOpen ? `<div class="lin mobnav"><button data-act="scroll" data-to="top">Home</button><button data-act="scroll" data-to="how">How It Works</button><button data-act="scroll" data-to="features">Features</button></div>` : ''}</div>

    <section class="lwrap" id="top"><div class="lin hero">
      <div>
        <span class="pill low plain" style="margin-bottom:16px"><span class="pulse" style="width:9px;height:9px"></span>Beat the Mess Rush</span>
        <h1>Your Mess. Your Time. <em>Your Choice.</em></h1>
        <p class="sub">Skip the uncertainty. Check live crowd conditions, estimated waiting times and today's menu before heading to your campus mess.</p>
        <div class="cta">
          <button class="btn" data-act="go" data-to="${me ? MP.home(me) : 'login'}">Check Mess Status ${I('arrow')}</button>
          <button class="btn ghost" data-act="scroll" data-to="features">Explore Features</button>
        </div>
        <p class="small muted" style="margin-top:16px">${I('shield', '')} Demo build. Locations and crowd figures are sample data.</p>
      </div>
      <div aria-label="Preview of the student dashboard">
        <div class="phone"><div class="scr">
          <div class="row between"><div><div class="small muted">Good Afternoon!</div><b style="font-family:var(--font-d);color:var(--head)">Aarav</b></div><span class="avatar" style="width:34px;height:34px;font-size:.8rem">AS</span></div>
          <div class="small row" style="font-weight:700;color:var(--head)">${I('pin')} Boys Hostel Mess (demo)</div>
          <div class="mini">
            <div class="row" style="color:var(--ok-ink);font:700 .72rem var(--font-d);letter-spacing:.06em"><span class="pulse"></span> GREEN · LOW CROWD</div>
            <div class="w" style="margin-top:8px">3<span style="font-size:.9rem"> min wait</span></div>
            <div class="small" style="color:var(--ok-ink);margin-top:4px">Great time to visit!</div>
          </div>
          <div class="row2"><div class="chip"><span class="muted">Lunch</span><b>Rajma, Jeera Rice, Roti</b></div><div class="chip"><span class="muted">Updated</span><b>4 min ago</b></div></div>
          <div class="chip" style="text-align:center;background:var(--secondary);color:#fff;font-weight:700;padding:12px">I'm Heading to Mess</div>
        </div></div>
      </div>
    </div></section>

    <section class="lsec alt lwrap" id="how"><div class="lin">
      <div class="eyebrow">How it works</div><h2 style="margin-top:6px">Three quick steps</h2>
      <div class="steps">
        <div class="step"><div class="ic">${I('eye')}</div><h3>Check</h3><p class="muted">View current crowd conditions for your mess, with the time they were last updated.</p></div>
        <div class="step"><div class="ic">${I('clock')}</div><h3>Decide</h3><p class="muted">Choose the best time to visit using the waiting estimate and the crowd trend.</p></div>
        <div class="step"><div class="ic">${I('utensils')}</div><h3>Enjoy</h3><p class="muted">Spend less time waiting and cut down on the unnecessary food rush.</p></div>
      </div></div></section>

    <section class="lsec lwrap" id="features"><div class="lin">
      <div class="eyebrow">Features</div><h2 style="margin-top:6px">Made for both sides of the counter</h2>
      <div class="feat">
        <div class="col"><h3>For students</h3><ul>
          <li>${I('check')}<span>Traffic-light crowd status with a text label, never colour alone.</span></li>
          <li>${I('check')}<span>Estimated waiting time and a clear warning when data is out of date.</span></li>
          <li>${I('check')}<span>Today's menu by meal, with day-by-day browsing and availability.</span></li>
          <li>${I('check')}<span>An optional "I'm heading to mess" signal, shown only as an anonymous total.</span></li>
        </ul></div>
        <div class="col"><h3>For kitchen staff</h3><ul>
          <li>${I('check')}<span>Expected arrivals and a 30-minute demand chart.</span></li>
          <li>${I('check')}<span>One-tap crowd updates that reach students straight away.</span></li>
          <li>${I('check')}<span>Menu management: add, edit, remove and mark items unavailable.</span></li>
          <li>${I('check')}<span>Suggestions for preparation and staffing. Staff keep every decision.</span></li>
        </ul></div>
      </div>
      <div class="row wrap" style="margin-top:26px"><button class="btn" data-act="go" data-to="register">Create a student account</button><button class="btn ghost" data-act="go" data-to="login">I already have an account</button></div>
    </div></section>
    <footer class="foot lwrap"><div class="lin">MessPulse is a Design Thinking project demo. Dining halls shown are configurable sample locations.</div></footer>`;
  };
  MP.acts.go = (el) => { menuOpen = false; MP.go(el.dataset.to); };
  MP.acts['toggle-menu'] = () => { menuOpen = !menuOpen; MP.render(); };
  MP.acts.scroll = (el) => {
    menuOpen = false; MP.render();
    const t = el.dataset.to, n = t === 'top' ? document.documentElement : document.getElementById(t);
    if (n) n.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
})(window.MP);
