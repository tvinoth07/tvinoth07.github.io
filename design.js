/* ==========================================================================
   design.js — the v3 interaction layer on top of script.js
   hero HUD · signal-lamp cursor · magnetic buttons · Ctrl+K search ·
   instrument gauges for the About numbers · case-study sheet behaviour
   ========================================================================== */
(() => {
  const D = window.PORTFOLIO;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer:fine)").matches;

  /* ---------- hero HUD: the profile at a glance, styled like a cab display ---------- */
  const hud = $("#hxHud");
  if (hud) {
    const m = D.heroMeta || { items: [] };
    const since = (m.items[0] || "").split(/\s*[–-]\s*/)[0];
    const rows = [
      ["SINCE", since],
      ["EXPERIENCE", m.items[1]],
      ["PROJECTS", (m.items[2] || "").replace(/\s*Projects?/i, "")],
      ["SAFETY LEVEL", m.tag],
    ].filter((r) => r[1]);
    hud.innerHTML = `
      <div class="hud-h mono"><span><i class="hud-lamp"></i>SIGNAL · CLEAR</span><b id="hudClock">--:--:--</b></div>
      <dl>${rows.map(([k, v]) => `<div><dt class="mono">${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
      <div class="hud-bar" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>`;
    const clk = $("#hudClock");
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: "Asia/Kolkata" });
    const tick = () => { if (!document.hidden) clk.textContent = fmt.format(new Date()) + " IST"; };
    tick(); setInterval(tick, 1000);
  }

  /* ---------- About: numbers sit inside instrument rings that sweep in ---------- */
  $$("#stats > div").forEach((d, i) => {
    d.classList.add("gauge-stat");
    d.insertAdjacentHTML("afterbegin", `<svg class="gs-ring" viewBox="0 0 120 120" aria-hidden="true">
      <circle class="gs-track" cx="60" cy="60" r="52"/><circle class="gs-ticks" cx="60" cy="60" r="44"/>
      <circle class="gs-fill" cx="60" cy="60" r="52" style="--gd:${0.25 + i * 0.15}s"/></svg>`);
  });
  $$("#highlights > div").forEach((d, i) => d.insertAdjacentHTML("afterbegin", `<span class="hl-n mono">${pad(i + 1)}</span>`));

  /* ---------- signal-lamp cursor (mouse only) ---------- */
  if (fine && !still) {
    const dot = document.createElement("div"), ring = document.createElement("div");
    dot.className = "cur-dot"; ring.className = "cur-ring"; ring.innerHTML = "<span class=\"mono\"></span>";
    document.body.append(dot, ring);
    const lab = ring.firstChild;
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, shown = false;
    addEventListener("pointermove", (e) => {
      x = e.clientX; y = e.clientY;
      if (!shown) { shown = true; rx = x; ry = y; document.documentElement.classList.add("cur-on"); }
      const t = e.target.closest?.("a,button,[role=button],input,textarea,label,.card");
      const view = e.target.closest?.(".proj,.card");
      ring.classList.toggle("hot", !!t && !view);
      ring.classList.toggle("view", !!view);
      lab.textContent = view ? "VIEW" : "";
      dot.classList.toggle("txt", !!e.target.closest?.("input,textarea"));
    }, { passive: true });
    document.addEventListener("pointerleave", () => { shown = false; document.documentElement.classList.remove("cur-on"); });
    addEventListener("pointerdown", () => ring.classList.add("down"));
    addEventListener("pointerup", () => ring.classList.remove("down"));
    const loop = () => {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
      dot.style.transform = `translate3d(${x}px,${y}px,0)`;
      ring.style.transform = `translate3d(${rx.toFixed(1)}px,${ry.toFixed(1)}px,0)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------- magnetic buttons ---------- */
  if (fine && !still) {
    const mags = $$(".btn,.info,.pill,.kbtn,.theme-btn,.ex-btn,.fh-badge,.ftop");
    mags.forEach((el) => {
      el.classList.add("mag");
      el.addEventListener("pointermove", (e) => {
        const b = el.getBoundingClientRect();
        const mx = (e.clientX - b.left - b.width / 2) * 0.28, my = (e.clientY - b.top - b.height / 2) * 0.34;
        el.style.translate = `${mx.toFixed(1)}px ${my.toFixed(1)}px`;
      });
      el.addEventListener("pointerleave", () => (el.style.translate = ""));
    });
  }

  /* ---------- project tiles: light follows the pointer, image drifts the other way ---------- */
  document.addEventListener("pointermove", (e) => {
    const t = e.target.closest?.(".proj.bx");
    if (!t || still) return;
    const b = t.getBoundingClientRect();
    const px = (e.clientX - b.left) / b.width - 0.5, py = (e.clientY - b.top) / b.height - 0.5;
    t.style.setProperty("--px", px.toFixed(3));
    t.style.setProperty("--py", py.toFixed(3));
  }, { passive: true });

  /* ---------- Ctrl+K: jump to any section or open any project ---------- */
  const secs = $$("main section[id]").map((s) => ({ kind: "Section", title: s.dataset.title || s.id, go: () => jump(s) }));
  const projs = D.projects.map((p, i) => ({ kind: p.category, title: p.title, sub: p.tech.slice(0, 3).join(" · "), go: () => openP(i) }));
  const extra = [
    { kind: "Action", title: "Switch light / dark theme", go: () => $("#themeBtn").click() },
    { kind: "Action", title: "Play the intro", go: () => $("#playIntro").click() },
    { kind: "Action", title: "Copy my email", go: () => navigator.clipboard?.writeText((D.contact || {}).email || "") },
  ];
  const ALL = [...secs, ...projs, ...extra];
  const jump = (el) => {
    const a = $(`.links a[href="#${el.id}"]`);
    if (a) a.click(); else el.scrollIntoView({ behavior: still ? "auto" : "smooth" });
  };
  const openP = (i) => { const c = $(`#exTrack .card[data-i="${i}"]`) || $(`.proj[data-i="${i}"]`); c && c.click(); };

  const pal = document.createElement("div");
  pal.className = "cmdk"; pal.setAttribute("aria-hidden", "true");
  pal.innerHTML = `<div class="cmdk-box" role="dialog" aria-modal="true" aria-label="Search the site">
      <label class="cmdk-in"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>
        <input id="cmdkQ" placeholder="Search projects, sections, actions…" autocomplete="off" spellcheck="false" />
        <kbd class="mono">ESC</kbd></label>
      <ul class="cmdk-list" id="cmdkList" role="listbox"></ul>
      <div class="cmdk-foot mono"><span>↑ ↓ move</span><span>↵ open</span><span>${ALL.length} items</span></div>
    </div>`;
  document.body.appendChild(pal);
  const q = $("#cmdkQ"), list = $("#cmdkList");
  let shown = [], sel = 0;
  const render = () => {
    const s = q.value.trim().toLowerCase();
    shown = ALL.filter((x) => !s || (x.title + " " + x.kind + " " + (x.sub || "")).toLowerCase().includes(s)).slice(0, 40);
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    list.innerHTML = shown.length ? shown.map((x, k) => `<li role="option" data-k="${k}" class="${k === sel ? "on" : ""}" aria-selected="${k === sel}">
        <span class="ck-kind mono">${esc(x.kind)}</span><b>${esc(x.title)}</b>${x.sub ? `<small class="mono">${esc(x.sub)}</small>` : ""}<i>↵</i></li>`).join("")
      : `<li class="none mono">No match for “${esc(q.value)}”</li>`;
    const on = $("li.on", list); on && on.scrollIntoView({ block: "nearest" });
  };
  const openPal = () => { pal.classList.add("open"); pal.setAttribute("aria-hidden", "false"); q.value = ""; sel = 0; render(); setTimeout(() => q.focus(), 30); };
  const closePal = () => { pal.classList.remove("open"); pal.setAttribute("aria-hidden", "true"); };
  const run = (k) => { const x = shown[k]; if (!x) return; closePal(); setTimeout(x.go, 120); };
  $("#cmdBtn")?.addEventListener("click", openPal);
  q.addEventListener("input", () => { sel = 0; render(); });
  list.addEventListener("click", (e) => { const li = e.target.closest("li[data-k]"); li && run(+li.dataset.k); });
  list.addEventListener("pointermove", (e) => {
    const li = e.target.closest("li[data-k]"); if (!li || +li.dataset.k === sel) return;
    sel = +li.dataset.k; $$("li", list).forEach((l) => l.classList.toggle("on", l === li));
  });
  pal.addEventListener("click", (e) => e.target === pal && closePal());
  addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); pal.classList.contains("open") ? closePal() : openPal(); return; }
    if (!pal.classList.contains("open")) return;
    if (e.key === "Escape") { e.stopImmediatePropagation(); closePal(); }
    else if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(shown.length - 1, sel + 1); render(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, sel - 1); render(); }
    else if (e.key === "Enter") { e.preventDefault(); run(sel); }
  }, true);


  /* ---------- Expertise: on wide screens the four stations slide past while the section stays pinned ---------- */
  const expo = $("#expertise"), roots = $("#roots");
  if (expo && roots) {
    $$(".root", roots).forEach((r, i) => r.insertAdjacentHTML("beforeend", `<span class="root-big" aria-hidden="true">${pad(i + 1)}</span>`));
    const inner = document.createElement("div");
    inner.className = "pin-in";
    while (expo.firstChild) inner.appendChild(expo.firstChild);
    expo.appendChild(inner);
    const n = $$(".root", roots).length;
    inner.insertAdjacentHTML("beforeend", `<div class="pin-prog mono" aria-hidden="true"><span>STATION <b id="pinNo">01</b> / ${pad(n)}</span><i><u id="pinBar"></u></i><span>KEEP SCROLLING ↓</span></div>`);
    const mq = matchMedia("(min-width:1101px)");
    let dist = 0, on = false;
    const measure = () => {
      on = mq.matches && !still;
      expo.classList.toggle("pin", on);
      if (!on) { expo.style.height = ""; roots.style.transform = ""; return; }
      roots.style.transform = "";
      dist = Math.max(0, roots.scrollWidth + roots.offsetLeft * 2 - inner.clientWidth);
      expo.style.height = innerHeight + dist + "px";
      update();
    };
    const update = () => {
      if (!on) return;
      const p = Math.min(1, Math.max(0, -expo.getBoundingClientRect().top / Math.max(1, dist)));
      roots.style.transform = `translate3d(${(-p * dist).toFixed(1)}px,0,0)`;
      $("#pinBar").style.width = (p * 100).toFixed(1) + "%";
      let k = 0;
      $$(".root", roots).forEach((r, i) => {
        const b = r.getBoundingClientRect();
        if (b.left < innerWidth * 0.92) { r.classList.add("in"); }
        if (b.left < innerWidth * 0.5) k = i;
        r.classList.toggle("now", b.left < innerWidth * 0.62 && b.right > innerWidth * 0.3);
      });
      $("#pinNo").textContent = pad(k + 1);
    };
    addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
    addEventListener("resize", measure);
    mq.addEventListener("change", measure);
    measure();
    setTimeout(measure, 1200);
  }

  /* ---------- Skills: pick a group and its skills orbit a hub, joined by lines ---------- */
  const skg = $("#skGrid");
  if (skg) {
    const groups = $$(".sk-card", skg).map((c) => ({
      name: $(".sk-h b", c).textContent, icon: $(".sk-ic", c).innerHTML,
      items: $$(".sk-chips span", c).map((x) => x.textContent),
    }));
    const total = groups.reduce((a, g) => a + g.items.length, 0);
    const box = document.createElement("div");
    box.className = "skx reveal in";
    box.innerHTML = `
      <div class="skx-tabs" role="tablist">${groups.map((g, i) => `
        <button role="tab" aria-selected="${!i}" data-g="${i}"><span class="skx-ic">${g.icon}</span><b>${esc(g.name)}</b><small class="mono">${pad(g.items.length)}</small><i class="skx-t"></i></button>`).join("")}
        <p class="skx-sum mono">${total} SKILLS · ${groups.length} GROUPS</p>
      </div>
      <div class="skx-stage" aria-live="polite">
        <svg class="skx-lines" aria-hidden="true"></svg>
        <span class="skx-ring r1"></span><span class="skx-ring r2"></span>
        <div class="skx-hub"><span class="skx-ic"></span><b></b><small class="mono"></small></div>
        <div class="skx-nodes"></div>
      </div>`;
    skg.after(box);
    skg.hidden = true;
    const stage = $(".skx-stage", box), lines = $(".skx-lines", box), nodes = $(".skx-nodes", box), hub = $(".skx-hub", box);
    let cur = 0, timer = 0, auto = !still;
    const show = (gi) => {
      cur = gi;
      const g = groups[gi];
      $$(".skx-tabs button", box).forEach((b, i) => { b.setAttribute("aria-selected", i === gi); b.classList.remove("run"); });
      $(".skx-ic", hub).innerHTML = g.icon; $("b", hub).textContent = g.name; $("small", hub).textContent = `${pad(g.items.length)} SKILLS`;
      hub.classList.remove("pop"); void hub.offsetWidth; hub.classList.add("pop");
      const W = stage.clientWidth, H = stage.clientHeight, cx = W / 2, cy = H / 2, n = g.items.length;
      const wide = W > 520;
      const R = Math.min(W * 0.4, H * 0.42 * (wide ? 1.15 : 1));
      nodes.innerHTML = g.items.map((t, i) => {
        const a = -Math.PI / 2 + (i / n) * Math.PI * 2 + (gi % 2 ? Math.PI / n : 0);
        const r = R * (n > 6 && i % 2 ? 0.74 : 1);
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * (wide ? 0.78 : 0.92);
        return `<span class="skx-node" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;--k:${i}">${esc(t)}</span>`;
      }).join("");
      lines.setAttribute("viewBox", `0 0 ${W} ${H}`);
      lines.innerHTML = $$(".skx-node", nodes).map((nd, i) => {
        const x = parseFloat(nd.style.left), y = parseFloat(nd.style.top);
        return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" style="--k:${i}" pathLength="1"/>`;
      }).join("");
      if (auto) { const b = $$(".skx-tabs button", box)[gi]; void b.offsetWidth; b.classList.add("run"); }
    };
    const next = () => { if (auto && !document.hidden && box.classList.contains("seen")) show((cur + 1) % groups.length); };
    $(".skx-tabs", box).addEventListener("click", (e) => {
      const b = e.target.closest("button[data-g]"); if (!b) return;
      auto = false; clearInterval(timer); show(+b.dataset.g);
    });
    new IntersectionObserver(([e]) => box.classList.toggle("seen", e.isIntersecting), { threshold: 0.25 }).observe(box);
    show(0);
    if (auto) timer = setInterval(next, 4200);
    addEventListener("resize", () => show(cur));
  }

  /* ---------- case-study sheet: mark it so the CSS can lay it out as a full page ---------- */
  const mb = $("#modalBody");
  if (mb) new MutationObserver(() => {
    const isProj = !!$(".gal, .techs", mb) && !$(".chip", mb);
    $("#modal").classList.toggle("case", isProj);
    if (isProj) $(".modal-card").scrollTop = 0;
  }).observe(mb, { childList: true });

  /* ---------- Play Intro: a scene-by-scene demo reel (script.js calls DemoReel.start) ----------
     Every scene is drawn from the time t into it, so pause, skip and replay stay exact. */
  (() => {
    const intro = $("#intro");
    const scenes = D.demo || [];
    if (!intro || !scenes.length) return;

    const DUR = { open: 4200, years: 4200, kavach: 4600, speeds: 8400, tests: 7800, certify: 6400, tools: 5200, end: 8000 };
    const dur = (s) => DUR[s.type] || 4500;
    const total = scenes.reduce((a, s) => a + dur(s), 0);
    const c01 = (x) => Math.max(0, Math.min(1, x));
    const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
    const mmss = (ms) => { const s = Math.floor(ms / 1000); return pad(Math.floor(s / 60)) + ":" + pad(s % 60); };
    const chips = (list, base) => `<div class="dm-chips">${(list || []).map((c, i) => `<span class="dm-chip rv" style="--d:${base + i * 120}">${esc(c)}</span>`).join("")}</div>`;
    const sig = (lit) => `<div class="dm-sig rv" style="--d:0" data-l="${lit}"><i class="r"></i><i class="y"></i><i class="g"></i></div>`;

    /* speedometer: 0–140 km/h over 240°, a green mark on each trial speed */
    const MAXV = 140, CX = 120, CY = 124, R = 92;
    const ang = (v) => -120 + (240 * v) / MAXV;
    const P = (a, r) => [CX + r * Math.sin((a * Math.PI) / 180), CY - r * Math.cos((a * Math.PI) / 180)].map((n) => n.toFixed(1));
    const dial = (speeds) => {
      const [x1, y1] = P(-120, R), [x2, y2] = P(120, R);
      const arc = `M${x1} ${y1} A${R} ${R} 0 1 1 ${x2} ${y2}`;
      let tk = "";
      for (let v = 0; v <= MAXV; v += 10) {
        const a = ang(v), maj = v % 20 === 0, [ax, ay] = P(a, R - 13), [bx, by] = P(a, R - (maj ? 25 : 19));
        tk += `<line class="sp-tk${maj ? "" : " mi"}" x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}"/>`;
        if (maj) { const [lx, ly] = P(a, R - 37); tk += `<text class="sp-lb" x="${lx}" y="${(+ly + 3).toFixed(1)}">${v}</text>`; }
      }
      const mk = speeds.map((v, i) => { const [mx, my] = P(ang(v), R + 12); return `<circle class="sp-mk" data-i="${i}" cx="${mx}" cy="${my}" r="4.5"/>`; }).join("");
      return `<svg viewBox="0 0 240 240" aria-hidden="true"><defs><linearGradient id="spG" x1="0" x2="1"><stop offset="0" stop-color="#7f1d1d"/><stop offset="1" stop-color="#ef4444"/></linearGradient></defs>
        <circle class="sp-bez" cx="${CX}" cy="${CY}" r="114"/><path class="sp-arc" d="${arc}"/>
        <path class="sp-fill" d="${arc}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>${tk}${mk}
        <line class="sp-needle" x1="${CX}" y1="${CY}" x2="${CX}" y2="${CY - R + 22}"/><circle class="sp-hub" cx="${CX}" cy="${CY}" r="8"/></svg>`;
    };
    /* needle path: climb to each trial speed, hold it, then the next */
    const speedAt = (t, list) => {
      let x = t - 1000;
      if (x < 0) return { v: 0, k: -1, hold: false };
      for (let k = 0; k < list.length; k++) {
        const from = k ? list[k - 1] : 0;
        if (x < 700) return { v: from + (list[k] - from) * ease(x / 700), k: k - 1, hold: false };
        x -= 700;
        if (x < 750) return { v: list[k], k, hold: true };
        x -= 750;
      }
      return { v: list[list.length - 1], k: list.length - 1, hold: false };
    };

    /* collision trials: steady approach, then KAVACH brakes to a stop short of danger */
    const TA = 1500, TB = (0.9 * TA) / 0.55;
    const travel = (tt) => (tt <= 0 ? 0 : tt < TA ? (0.55 * tt) / TA : tt < TA + TB ? 0.55 + 0.45 * (1 - (1 - (tt - TA) / TB) ** 2) : 1);
    const LAYOUT = [
      { a: [0, 54] },                       // SPAD: stops before the red signal
      { a: [0, 27], b: [80, 53] },          // head-on: both brake, a gap stays
      { a: [0, 50], b: [78, 78] },          // rear-end: the train ahead stands still
    ];

    const view = {
      open: (s) => `<div class="sc-in sc-open">${sig("r")}
        <p class="dm-kick rv" style="--d:200">${esc(s.kicker)}</p>
        <h2 class="dm-name" aria-label="${esc(D.fullName)}">${[...D.fullName.toUpperCase()].map((c, i) => `<span style="--i:${i}">${c === " " ? "&nbsp;" : esc(c)}</span>`).join("")}</h2>
        <p class="dm-small rv" style="--d:1700">${esc(s.small)}</p></div>`,
      years: (s) => `<div class="sc-in"><b class="dm-big rv" style="--d:0">${esc(s.big)}</b>
        <p class="dm-small rv" style="--d:250">${esc(s.small)}</p>
        <div class="dm-line rv" style="--d:500"><span>${esc(s.from)}</span><div class="dm-track"><i></i><em></em></div><span>${esc(s.to)}</span></div></div>`,
      kavach: (s) => `<div class="sc-in sc-kavach"><div class="dm-rings"><span></span><span></span><span></span></div>
        <b class="dm-big rv" style="--d:0">${esc(s.big)}</b><p class="dm-small rv" style="--d:250">${esc(s.small)}</p>${chips(s.chips, 700)}</div>`,
      speeds: (s) => `<div class="sc-in sc-speeds"><div class="sp-txt">
          <p class="dm-kick rv" style="--d:0">${esc(s.kicker)}</p><b class="dm-big sm rv" style="--d:150">${esc(s.big)}</b>
          <p class="dm-small left rv" style="--d:300">${esc(s.small)}</p>
          <div class="sp-ladder">${s.speeds.map((v, i) => `<div class="sp-step rv" style="--d:${500 + i * 90}"><b>${v}</b><small>KM/H</small><i>TESTED ✓</i></div>`).join("")}</div></div>
        <div class="sp-dial rv" style="--d:200">${dial(s.speeds)}<div class="sp-read"><b class="sp-v">0</b><small>KM/H</small><em class="sp-tag">READY</em></div></div></div>`,
      tests: (s) => `<div class="sc-in sc-tests"><p class="dm-kick rv" style="--d:0">${esc(s.kicker)}</p><b class="dm-big sm rv" style="--d:120">${esc(s.big)}</b>
        <div class="ts-grid">${s.tests.map((x, i) => `<div class="ts-card rv" style="--d:${300 + i * 150}">
          <div class="ts-h"><span class="mono">${pad(i + 1)}</span><b>${esc(x.t)}</b><small>${esc(x.s)}</small></div>
          <div class="ts-track"><i class="ts-rail"></i>${i === 0 ? '<i class="ts-sig"></i>' : ""}<i class="ts-loco a"></i>${LAYOUT[i]?.b ? `<i class="ts-loco b${i === 2 ? " stand" : ""}"></i>` : ""}</div>
          <div class="ts-st mono">STANDBY</div></div>`).join("")}</div>
        <p class="dm-small rv" style="--d:900">${esc(s.small)}</p>${chips(s.chips, 1100)}<span class="dm-note mono rv" style="--d:1300">${esc(s.note || "")}</span></div>`,
      certify: (s) => `<div class="sc-in sc-cert"><p class="dm-kick rv" style="--d:0">${esc(s.kicker)}</p><b class="dm-big sm rv" style="--d:120">${esc(s.big)}</b>
        <div class="ct-grid">
          <div class="ct-col rv" style="--d:300"><h4>TEST PLANS</h4>${s.plans.map((p) => `<div class="ct-row"><b>${esc(p.t)}</b><span>${esc(p.s)}</span></div>`).join("")}</div>
          <div class="ct-col rv" style="--d:450"><h4>INTEROPERABILITY · IRISET</h4><div class="ct-oem">${s.partners.map((p) => `<span>${esc(p)}</span>`).join("")}</div>
            <p class="ct-sm">Station and loco installations for cross-vendor testing</p></div>
          <div class="ct-col rv" style="--d:600"><h4>FIELD RECORD</h4>${s.stats.map((x) => `<div class="ct-stat"><b data-v="${x.v}" data-suf="${esc(x.suf || "")}">${x.v ? 0 : "ZERO"}</b><span>${esc(x.l)}</span></div>`).join("")}</div>
        </div></div>`,
      tools: (s) => {
        const t = (D.projects || []).map((p) => `<span>${esc(p.title)}</span>`), h = Math.ceil(t.length / 2);
        const row = (a, cls, d) => `<div class="dm-marq${cls} rv" style="--d:${d}"><div>${a.join("")}${a.join("")}</div></div>`;
        return `<div class="sc-in"><b class="dm-big rv" style="--d:0">${esc(s.big)}</b><p class="dm-small rv" style="--d:250">${esc(s.small)}</p>
          ${row(t.slice(0, h), " first", 500)}${row(t.slice(h), " rev", 650)}</div>`;
      },
      end: (s) => `<div class="sc-in">${sig("g")}<b class="dm-big rv" style="--d:150">${esc(s.big)}</b><p class="dm-small rv" style="--d:350">${esc(s.small)}</p>
        <div class="dm-btns rv" style="--d:600"><button class="dm-b pri" data-go="#projects">See projects ↗</button><button class="dm-b" data-go="#contact">Let's talk</button><button class="dm-b ghost" data-a="replay">↺ Replay</button></div>
        <p class="dm-count mono rv" style="--d:900">CONTINUING TO ABOUT IN <b>8</b>S</p></div>`,
    };

    const tick = {
      open: (el, t) => { $(".dm-sig", el).dataset.l = t < 800 ? "r" : t < 1500 ? "y" : "g"; },
      years: (el, t) => { $(".dm-track", el).style.setProperty("--p", ease(c01((t - 900) / 2400)).toFixed(4)); },
      speeds: (el, t, s) => {
        const { v, k, hold } = speedAt(t, s.speeds);
        $(".sp-needle", el).setAttribute("transform", `rotate(${ang(v).toFixed(2)} ${CX} ${CY})`);
        $(".sp-fill", el).setAttribute("stroke-dashoffset", (1 - v / MAXV).toFixed(4));
        $(".sp-v", el).textContent = Math.round(v);
        $$(".sp-step", el).forEach((e, i) => { e.classList.toggle("hit", i <= k); e.classList.toggle("now", hold && i === k); });
        $$(".sp-mk", el).forEach((e, i) => e.classList.toggle("hit", i <= k));
        $(".sp-tag", el).textContent = k < 0 ? "READY" : k >= s.speeds.length - 1 && !hold ? `ALL ${s.speeds.length} SPEEDS ✓` : `TRIAL ${k + 1} / ${s.speeds.length} ✓`;
      },
      tests: (el, t) => {
        $$(".ts-card", el).forEach((c, i) => {
          const tt = t - 900 - i * 450, f = travel(tt), L = LAYOUT[i];
          $(".ts-loco.a", c).style.setProperty("--x", L.a[0] + (L.a[1] - L.a[0]) * f);
          const b = $(".ts-loco.b", c);
          if (b) b.style.setProperty("--x", L.b[0] + (L.b[1] - L.b[0]) * f);
          const st = tt <= 0 ? "" : tt < TA ? "run" : tt < TA + TB ? "brake" : "safe";
          if (c.dataset.st !== st) {
            c.dataset.st = st;
            $(".ts-st", c).textContent = { "": "STANDBY", run: "APPROACHING", brake: "KAVACH BRAKING", safe: "STOPPED SAFE ✓" }[st];
          }
        });
      },
      certify: (el, t) => {
        const p = ease(c01((t - 1000) / 1500));
        $$(".ct-stat b", el).forEach((b) => { const v = +b.dataset.v; if (v) b.textContent = Math.round(v * p) + b.dataset.suf; });
      },
      end: (el, t, s) => { $(".dm-count b", el).textContent = Math.max(1, Math.ceil((dur(s) - t) / 1000)); },
    };

    const icon = {
      prev: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h2v14H6zM20 5v14L9 12z"/></svg>',
      next: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 5h2v14h-2zM4 5v14l11-7z"/></svg>',
      pause: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>',
      play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l13-8z"/></svg>',
    };

    let root = null, els = [], segs = [], idx = 0, t = 0, paused = false, raf = 0, last = 0, onEnd = null;
    const build = () => {
      root = document.createElement("div");
      root.className = "dm";
      root.innerHTML = `<div class="dm-bg" aria-hidden="true"></div>
        <div class="dm-top mono"><span class="dm-rec"><i></i>DEMO REEL</span><span class="dm-sc"></span></div>
        <div class="dm-stage">${scenes.map((s, i) => `<section class="sc sc-t-${s.type}" data-i="${i}" aria-hidden="true">${(view[s.type] || view.years)(s)}</section>`).join("")}</div>
        <div class="dm-ctl">
          <button class="dm-ic" data-a="prev" aria-label="Previous scene">${icon.prev}</button>
          <button class="dm-ic dm-play" data-a="play" aria-label="Pause">${icon.pause}</button>
          <button class="dm-ic" data-a="next" aria-label="Next scene">${icon.next}</button>
          <div class="dm-segs">${scenes.map((s, i) => `<button class="dm-seg" data-s="${i}" style="flex:${dur(s)}" aria-label="Scene ${i + 1}: ${esc(s.label)}"><i><em></em></i><span class="mono">${esc(s.label)}</span></button>`).join("")}</div>
          <span class="dm-time mono">00:00 / ${mmss(total)}</span>
        </div>`;
      intro.appendChild(root);
      els = $$(".sc", root);
      segs = $$(".dm-seg", root);
      root.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b || !raf) return;
        if (b.dataset.s) go(+b.dataset.s);
        else if (b.dataset.go) finish($(b.dataset.go));
        else if (b.dataset.a === "play") setPaused(!paused);
        else if (b.dataset.a === "prev") go(t > 1500 ? idx : idx - 1);
        else if (b.dataset.a === "next") idx < scenes.length - 1 ? go(idx + 1) : finish();
        else if (b.dataset.a === "replay") go(0);
      });
      addEventListener("keydown", (e) => {
        if (!raf || !intro.classList.contains("open")) return;
        if (e.key === " ") { e.preventDefault(); setPaused(!paused); }
        else if (e.key === "ArrowRight") idx < scenes.length - 1 ? go(idx + 1) : finish();
        else if (e.key === "ArrowLeft") go(idx - 1);
      });
    };
    const setPaused = (p) => {
      paused = p;
      root.classList.toggle("paused", p);
      const b = $(".dm-play", root);
      b.innerHTML = p ? icon.play : icon.pause;
      b.setAttribute("aria-label", p ? "Play" : "Pause");
    };
    const draw = () => { const s = scenes[idx]; tick[s.type]?.(els[idx], t, s); };
    const go = (i) => {
      idx = Math.max(0, Math.min(scenes.length - 1, i));
      t = 0;
      els.forEach((el, j) => {
        if (j === idx) { el.classList.remove("on"); void el.offsetWidth; el.classList.add("on"); }
        else el.classList.remove("on");
        el.setAttribute("aria-hidden", j === idx ? "false" : "true");
        if (j === idx) $$(".ts-card", el).forEach((c) => { c.dataset.st = "x"; });
      });
      $(".dm-sc", root).textContent = `SCENE ${pad(idx + 1)} / ${pad(scenes.length)} · ${String(scenes[idx].label).toUpperCase()}`;
      draw();
    };
    const ui = () => {
      segs.forEach((s, j) => {
        s.classList.toggle("cur", j === idx);
        $("em", s).style.transform = `scaleX(${j < idx ? 1 : j > idx ? 0 : c01(t / dur(scenes[idx])).toFixed(4)})`;
      });
      const done = scenes.slice(0, idx).reduce((a, s) => a + dur(s), 0) + t;
      $(".dm-time", root).textContent = `${mmss(done)} / ${mmss(total)}`;
    };
    const loop = (now) => {
      const dt = Math.min(100, now - last);
      last = now;
      if (!paused) {
        t += dt;
        if (t >= dur(scenes[idx])) {
          if (idx < scenes.length - 1) go(idx + 1);
          else { finish(); return; }
        }
      }
      draw(); ui();
      raf = requestAnimationFrame(loop);
    };
    const finish = (to) => { const f = onEnd; f && f(to); };

    window.DemoReel = {
      start(end) {
        onEnd = end;
        if (!root) build();
        cancelAnimationFrame(raf);
        intro.classList.add("demo");
        setPaused(false);
        go(0); ui();
        last = performance.now();
        raf = requestAnimationFrame(loop);
        setTimeout(() => $(".dm-play", root)?.focus({ preventScroll: true }), 60);
      },
      stop() {
        cancelAnimationFrame(raf); raf = 0;
        if (root) setPaused(false);
      },
    };
  })();
})();
