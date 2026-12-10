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

  /* ---------- hero: an outline copy of the name sits in front of the portrait ---------- */
  const hn = $("#heroName");
  if (hn) {
    const fr = document.createElement("div");
    fr.className = "hx-word hx-front"; fr.setAttribute("aria-hidden", "true");
    fr.innerHTML = `<div class="name">${hn.innerHTML}</div>`;
    $("#stage").after(fr);
  }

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

  /* ---------- case-study sheet: mark it so the CSS can lay it out as a full page ---------- */
  const mb = $("#modalBody");
  if (mb) new MutationObserver(() => {
    const isProj = !!$(".gal, .techs", mb) && !$(".chip", mb);
    $("#modal").classList.toggle("case", isProj);
    if (isProj) $(".modal-card").scrollTop = 0;
  }).observe(mb, { childList: true });
})();
