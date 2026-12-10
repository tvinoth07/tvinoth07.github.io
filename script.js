(() => {
  const D = window.PORTFOLIO;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement, body = document.body;

  /* ---------- accent theme ---------- */
  /* ---------- light / dark theme (dark is the default; the choice is remembered) ---------- */
  const setTheme = (t) => {
    root.dataset.theme = t;
    const b = $("#themeBtn");
    if (b) { b.setAttribute("aria-pressed", t === "light"); b.title = t === "light" ? "Switch to dark theme" : "Switch to light theme"; }
    const m = $('meta[name="theme-color"]');
    if (m) m.content = t === "light" ? "#f4f4f7" : "#07070a";
    try { localStorage.setItem("theme", t); } catch {}
  };
  setTheme(root.dataset.theme === "light" ? "light" : "dark");
  $("#themeBtn").addEventListener("click", () => {
    const next = root.dataset.theme === "light" ? "dark" : "light";
    // a soft cross-fade between the two themes where the browser supports it
    if (document.startViewTransition && !still) document.startViewTransition(() => setTheme(next));
    else setTheme(next);
    setTimeout(() => window.dispatchEvent(new Event("themechange")), 60);
  });

  const setAccent = (a) => {
    root.dataset.accent = a;
    $$("#swatches button").forEach((b) => b.classList.toggle("on", b.dataset.a === a));
    try { localStorage.setItem("accent", a); } catch {}
  };
  let saved = "crimson";
  try { saved = localStorage.getItem("accent") || saved; } catch {}
  setAccent(saved);
  $("#swatches").addEventListener("click", (e) => e.target.dataset.a && setAccent(e.target.dataset.a));

  /* ---------- auto-computed values: experience, project count, year ---------- */
  const now = new Date();
  const [sy, sm] = String(D.careerStart || "2021-12").split("-").map(Number);
  const months = Math.max(0, (now.getFullYear() - sy) * 12 + (now.getMonth() + 1 - sm));
  const yrs = Math.floor(months / 12), mo = months % 12;
  const tokens = {
    exp: mo ? `${yrs} Yrs ${mo} Mos` : `${yrs} Yrs`,
    expShort: mo ? (months / 12).toFixed(1) : String(yrs),
    expLong: mo ? `${yrs} years and ${mo} month${mo > 1 ? "s" : ""}` : `${yrs} years`,
    projects: String(D.projects.length),
    year: String(now.getFullYear()),
  };
  const fill = (v) => typeof v === "string" ? v.replace(/\{(\w+)\}/g, (m, k) => tokens[k] ?? m)
    : Array.isArray(v) ? v.map(fill)
    : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fill(x)])) : v;
  Object.assign(D, fill(D));
  D.year = tokens.year;

  $$("[data-k]").forEach((el) => (el.textContent = D[el.dataset.k] ?? ""));

  /* ---------- photo with initials fallback ---------- */
  const initials = D.fullName.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  [["#heroImg", "#heroInitials", "#portrait"], ["#aboutImg", "#aboutInitials", ".frame"]].forEach(([img, ini, box]) => {
    const i = $(img);
    $(ini).textContent = initials;
    i.onerror = () => $(box).classList.add("noimg");
    i.src = D.photo; i.alt = D.fullName;
  });

  /* ---------- hero ---------- */
  $("#heroName").innerHTML = D.heroName.split("").map((c, i) => `<span style="animation-delay:${0.25 + i * 0.07}s">${esc(c)}</span>`).join("");
  $("#heroMeta").innerHTML = `<span class="tagbox">${esc(D.heroMeta.tag)}</span>` + D.heroMeta.items.map((m) => `<span>${esc(m)}</span>`).join("");
  D.floats.forEach((f, i) => {
    const el = $(`#float${i + 1}`);
    if (el) el.innerHTML = `<i class="${f.live ? "live" : ""}"></i><span><b>${esc(f.title)}</b><small>${esc(f.sub)}</small></span>`;
  });
  $$(".float").forEach((el) => { if (!el.innerHTML) el.remove(); });

  // the red line under the name: cross-fades through each title in heroSub
  const subs = [].concat(D.heroSub || []), subEl = $("#heroSub");
  subEl.textContent = subs[0] || "";
  if (subs.length > 1 && !still) {
    let si = 0;
    setInterval(() => {
      if (document.hidden) return;
      subEl.classList.add("out");
      setTimeout(() => { si = (si + 1) % subs.length; subEl.textContent = subs[si]; subEl.classList.remove("out"); }, 520);
    }, 3600);
  }

  // smooth mouse depth: layers with data-depth drift with the pointer; a soft spotlight follows it
  const hero = $("#home"), spot = $("#spot"), layers = $$("[data-depth]");
  if (!still && matchMedia("(pointer:fine)").matches) {
    let tx = 0, ty = 0, cx = 0, cy = 0, sx = innerWidth * 0.7, sy = innerHeight * 0.4, ssx = sx, ssy = sy, on = true;
    hero.addEventListener("pointermove", (e) => {
      tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2;
      sx = e.clientX; sy = e.clientY; hero.classList.add("lit");
    });
    hero.addEventListener("pointerleave", () => { tx = ty = 0; hero.classList.remove("lit"); });
    new IntersectionObserver(([e]) => (on = e.isIntersecting)).observe(hero);
    const tick = () => {
      if (on) {
        cx += (tx - cx) * 0.05; cy += (ty - cy) * 0.05;
        ssx += (sx - ssx) * 0.08; ssy += (sy - ssy) * 0.08;
        for (const l of layers) { const d = +l.dataset.depth; l.style.translate = `${(-cx * d).toFixed(2)}px ${(-cy * d * 0.6).toFixed(2)}px`; }
        spot.style.translate = `${ssx.toFixed(1)}px ${ssy.toFixed(1)}px`;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- content lists ---------- */
  const st = (i, step = 0.08, per = 4) => `style="--d:${(i % per) * step}s"`;
  $("#highlights").innerHTML = D.highlights.map((h, i) => `<div class="reveal" ${st(i)}><b>${esc(h.title)}</b><small>${esc(h.sub)}</small></div>`).join("");
  $("#stats").innerHTML = D.stats.map((s, i) => `<div class="reveal" ${st(i)}><b data-count="${esc(s.value)}">${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join("");

  const ico = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const ROOT_IC = [
    '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
    '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
    '<path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><path d="M12 8l1.4 2.6L16 12l-2.6 1.4L12 16l-1.4-2.6L8 12l2.6-1.4z"/>',
    '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
  ];
  $("#roots").innerHTML = D.roadmap.map((r, i) => `
    <article class="root reveal" ${st(i, 0.1)}>
      <span class="stn">${ico(ROOT_IC[i % ROOT_IC.length])}</span>
      <div class="n">// ROOT ${pad(i + 1)} <i></i></div>
      <h3>${esc(r.title)}</h3><p>${esc(r.text)}</p><span class="tag">${esc(r.tag)}</span>
    </article>`).join("");

  const SK_GROUPS = [
    ["KAVACH & Railway", '<rect x="5" y="3" width="14" height="13" rx="4"/><path d="M5 10h14M8.5 21l1.5-5M15.5 21l-1.5-5"/>',
      ["KAVACH Annexure A1–D", "TDMA", "CRC-32", "RFID Tags", "Radio Modems", "Numato Relays", "Serial / UDP"]],
    ["Languages", '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>', ["C++", "C", "Python", "JavaScript", "TypeScript", "C#", "HTML", "CSS"]],
    ["Frameworks & Real-time", '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', ["React", "Vite", "FastAPI", "WebSocket", "PySide6 / Qt", "Qt 6 Widgets", "Three.js / R3F"]],
    ["Data & Infrastructure", '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
      ["MySQL 8", "PostgreSQL", "SQLite", "Docker", "Nginx", "Git", "Linux"]],
    ["Testing & Automation", '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 14h9"/>',
      ["Vitest", "Selenium", "Shell Scripting", "RPA Tools", "Postman", "OCR"]],
    ["AI & Creative", '<path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><path d="M12 8l1.4 2.6L16 12l-2.6 1.4L12 16l-1.4-2.6L8 12l2.6-1.4z"/>',
      ["Claude Code", "Prompt Engineering", "Blender"]],
  ];
  {
    const have = new Set(D.skills), used = new Set();
    const groups = SK_GROUPS.map(([name, icon, list]) => {
      const items = list.filter((x) => have.has(x)); items.forEach((x) => used.add(x));
      return { name, icon, items };
    });
    const rest = D.skills.filter((x) => !used.has(x));          // anything new in data.js still shows
    if (rest.length) groups[4].items.push(...rest);
    $("#skGrid").innerHTML = groups.filter((g) => g.items.length).map((g, i) => `
      <div class="sk-card reveal${i === 0 ? " lead" : ""}" ${st(i, 0.08, 3)}>
        <div class="sk-h"><span class="sk-ic">${ico(g.icon)}</span><b>${esc(g.name)}</b><small class="mono">${pad(g.items.length)}</small></div>
        <div class="sk-chips">${g.items.map((x) => `<span>${esc(x)}</span>`).join("")}</div>
      </div>`).join("");
  }

  const techs = (p) => `<div class="techs">${p.tech.map((t) => `<span>${esc(t)}</span>`).join("")}</div>`;
  const shotHtml = (p, cls = "") => `<div class="p-shot${cls}"><img src="${esc(p.shots[0].src)}" alt="${esc(p.title)} screenshot" loading="lazy" /><span class="mono">▣ ${p.shots.length} SCREENS</span></div>`;
  const pointsHtml = (p, n) => `<ul>${p.points.slice(0, n).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
  $("#projGrid").innerHTML = D.projects.map((p, i) => !p.featured ? "" : `
    <article class="proj bx reveal" data-i="${i}" tabindex="0" role="button" aria-label="${esc(p.title)} — case study" ${st(i, 0.08, 3)}>
      <div class="bx-media">${p.shots?.length ? `<img src="${esc(p.shots[0].src)}" alt="" loading="lazy" />` : ""}</div>
      <div class="bx-body">
        <div class="top"><span>${pad(i + 1)} / ${pad(D.projects.length)}</span><span class="cat">${esc(p.category)}</span></div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.text)}</p>
        <div class="bottom">${techs({ tech: p.tech.slice(0, 4) })}<span class="more">Case study <b>↗</b></span></div>
      </div>
      ${p.shots?.length > 1 ? `<span class="bx-shots mono">${p.shots.length} SCREENS</span>` : ""}
    </article>`).join("");

  // compact grid for the other projects, with filter chips
  const PJ_GROUP = {
    "Lab Test Platform": "kavach", "Real-Time Platform": "kavach", "Spec Q&A": "kavach", "Desktop Tool": "kavach",
    "Radio Monitor": "kavach", "Encoder · Hardware": "kavach",
    "HIL Test Bench": "test", "Test Management": "test", "Configuration": "test", "Field Testing": "test",
    "Yard Design Tool": "sim", "VDU Test Panel": "sim", "3D Simulator": "sim", "Training Simulator": "sim", "3D Animation": "sim",
  };
  const PJ_TABS = [["all", "All"], ["kavach", "KAVACH Tools"], ["test", "Testing & Field"], ["sim", "Simulators & 3D"], ["personal", "Personal"]];
  const PJ_IC = {
    kavach: '<path d="M5 12a7 7 0 0 1 14 0"/><path d="M8.5 12a3.5 3.5 0 0 1 7 0"/><path d="M12 12v9"/>',
    test: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 14h9"/>',
    sim: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
    personal: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  };
  const pjGroup = (p) => /^personal/i.test(p.category) ? "personal" : PJ_GROUP[p.category] || "test";
  const rest = D.projects.map((p, i) => ({ p, i, g: pjGroup(p) })).filter((x) => !x.p.featured);
  $("#pjGrid").innerHTML = rest.map(({ p, i, g }, k) => `
    <article class="proj pj reveal" data-i="${i}" data-g="${g}" tabindex="0" role="button" aria-label="${esc(p.title)} — details" ${st(k, 0.07, 3)}>
      <div class="pj-vis${p.shots?.length ? " shot" : ""}">
        ${p.shots?.length ? `<img src="${esc(p.shots[0].src)}" alt="" loading="lazy" />` : `<span class="pj-ic">${ico(PJ_IC[g])}</span><span class="pj-num">${pad(i + 1)}</span>`}
      </div>
      <div class="top"><span>// ${pad(i + 1)}</span><span class="cat">${esc(p.category)}</span></div>
      <h3>${esc(p.title)}</h3>
      <p>${esc(p.text)}</p>
      <div class="bottom"><div class="techs">${p.tech.slice(0, 3).map((t) => `<span>${esc(t)}</span>`).join("")}</div><span class="more">→</span></div>
    </article>`).join("");
  const pfBar = $("#pfBar");
  pfBar.innerHTML = PJ_TABS.map(([k, label]) => {
    const n = k === "all" ? rest.length : rest.filter((x) => x.g === k).length;
    return n ? `<button type="button" data-f="${k}" aria-pressed="${k === "all"}">${esc(label)} <small>${n}</small></button>` : "";
  }).join("");
  pfBar.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const f = b.dataset.f;
    $$("button", pfBar).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    $$(".pj", $("#pjGrid")).forEach((c) => {
      const on = f === "all" || c.dataset.g === f;
      c.hidden = !on;
      if (on) { c.classList.add("in"); c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop"); }
    });
  });

  // "Continue Exploring" — project cards with line icons and soft colour glows
  const ICONS = [
    '<path d="M5 12a7 7 0 0 1 14 0"/><path d="M8.5 12a3.5 3.5 0 0 1 7 0"/><path d="M12 12v9"/>',                       // radio / injector
    '<path d="M3 12h4l2-6 4 12 2-6h6"/>',                                                                               // signal decode
    '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',                         // 3D cube
    '<circle cx="11" cy="11" r="6.5"/><path d="M20.5 20.5l-4.8-4.8"/><path d="M8.5 11h5"/>',                           // spec search
    '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M9 13l-2 2 2 2M15 13l2 2-2 2"/>',                // desktop tool
    '<path d="M5 20V11M11 20V5M17 20v-6M3 20h18"/>',                                                                    // log analyzer
    '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',                                                          // object library
    '<rect x="5" y="3" width="14" height="13" rx="4"/><path d="M5 10h14M8.5 21l1.5-5M15.5 21l-1.5-5"/>',               // field / loco
    '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',                                                                           // encoder / relay
    '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/>',                                  // 3D animation
  ];
  const GLOW = ["rgba(229,9,20,.32)", "rgba(79,97,201,.34)", "rgba(147,51,170,.32)", "rgba(217,119,6,.3)", "rgba(16,163,127,.28)",
                "rgba(120,120,140,.28)", "rgba(219,39,119,.3)", "rgba(37,99,235,.3)", "rgba(234,88,12,.3)", "rgba(124,58,237,.3)"];
  const svg = (d) => `<svg viewBox="0 0 24 24">${d}</svg>`;
  $("#exSub").textContent = `${D.projects.length} PROJECTS · DRAG, SCROLL OR TAP A CARD`;
  $("#exTrack").innerHTML = D.projects.map((p, i) => `
    <button class="card${p.shots?.length ? " has-shot" : ""}" data-i="${i}" style="--h:${GLOW[i % GLOW.length]}" aria-label="${esc(p.title)} — details">
      ${p.shots?.length ? `<span class="c-shot" style="background-image:url('${esc(p.shots[0].src)}')"></span>` : ""}
      <span class="num">${pad(i + 1)}</span>
      <span class="c-top"><span class="c-ic">${svg(ICONS[i % ICONS.length])}</span>
        <span class="c-tags">${p.featured ? '<span class="c-feat">★ FEATURED</span>' : ""}<span class="c-cat">${esc(p.category.toUpperCase())}</span></span></span>
      <span class="c-body">
        ${p.org ? `<span class="c-org">${esc(p.org)}</span>` : ""}
        <span class="c-title">${esc(p.title.split(":")[0])}</span>
        <span class="c-desc">${esc(p.text)}</span>
        <span class="c-go">${svg('<path d="M5 12h14M13 6l6 6-6 6"/>')}</span>
        <span class="c-tech">${p.tech.slice(0, 4).map((t) => `<span>${esc(t)}</span>`).join("")}</span>
      </span>
    </button>`).join("");
  const ex = $("#exTrack"), exRail = $("#exRail"), exPrev = $("#exPrev"), exNext = $("#exNext");
  const EXN = D.projects.length;
  // a second copy of the cards so the row loops without a visible end
  [...ex.children].forEach((c) => { const k = c.cloneNode(true); k.setAttribute("aria-hidden", "true"); k.tabIndex = -1; ex.appendChild(k); });
  const cardW = () => (ex.firstElementChild?.offsetWidth || 300) + 18;
  const setW = () => cardW() * EXN;                       // width of one full set of cards
  // jump back one set once the row is a full card past the first set (keeps room for Prev)
  const wrap = () => { const s = setW(); if (ex.scrollLeft >= s + cardW()) ex.scrollLeft -= s; };
  const exUpdate = () => {
    const s = setW(), x = ((ex.scrollLeft % s) + s) % s, w = Math.min(100, (ex.clientWidth / s) * 100);
    $("#exCount").innerHTML = `<b>${pad((Math.round(x / cardW()) % EXN) + 1)}</b> / ${pad(EXN)}`;
    exRail.style.width = w + "%";
    exRail.style.marginLeft = Math.min((x / s) * 100, 100 - w) + "%";
  };
  // arrows step one card at a time through the loop
  let hold = 0;                                         // auto-glide waits until this time
  const exGo = (dir) => {
    const c = cardW(), s = setW();
    if (dir < 0 && ex.scrollLeft < c) ex.scrollLeft += s;
    if (dir > 0 && ex.scrollLeft + c > ex.scrollWidth - ex.clientWidth) ex.scrollLeft -= s;
    const at = dir > 0 ? Math.floor(ex.scrollLeft / c + 0.02) : Math.ceil(ex.scrollLeft / c - 0.02);
    ex.scrollTo({ left: (at + dir) * c, behavior: "smooth" });
    hold = performance.now() + 2500;
  };
  exPrev.onclick = () => exGo(-1);
  exNext.onclick = () => exGo(1);
  ex.addEventListener("scroll", () => { wrap(); exUpdate(); }, { passive: true });
  addEventListener("resize", exUpdate);

  // slow auto-glide; stops while the mouse is on the row, while dragging,
  // when the row is off screen, a project is open, or reduced motion is set
  const SPEED = 26;                                     // pixels per second
  let hover = false, seen = false, pos = 0, last = 0;
  const zone = $(".explore");
  [ex, $(".ex-ctrl")].forEach((el) => {
    el.addEventListener("mouseenter", () => (hover = true));
    el.addEventListener("mouseleave", () => (hover = false));
  });
  ex.addEventListener("touchstart", () => (hold = Infinity), { passive: true });
  ex.addEventListener("touchend", () => (hold = performance.now() + 4000), { passive: true });
  ex.addEventListener("focusin", () => (hover = true));
  ex.addEventListener("focusout", () => (hover = false));
  new IntersectionObserver(([e]) => (seen = e.isIntersecting)).observe(zone);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const glide = (t) => {
    const dt = last ? Math.min(t - last, 64) / 1000 : 0; last = t;
    const busy = hover || dragX !== null || !seen || t < hold || calm.matches || document.hidden || $("#modal").classList.contains("open");
    if (busy) pos = ex.scrollLeft;
    else {
      if (Math.abs(ex.scrollLeft - pos) > 2) pos = ex.scrollLeft;   // the user moved it
      pos += SPEED * dt;
      const s = setW(); if (pos >= s) pos -= s;
      ex.scrollLeft = pos;
    }
    requestAnimationFrame(glide);
  };
  requestAnimationFrame(glide);
  // drag to scroll with the mouse (a drag does not open the card)
  let dragX = null, dragLeft = 0, dragged = false;
  ex.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; dragX = e.clientX; dragLeft = ex.scrollLeft; dragged = false; });
  addEventListener("pointermove", (e) => {
    if (dragX === null) return;
    const dx = e.clientX - dragX;
    if (!dragged && Math.abs(dx) > 6) { dragged = true; ex.classList.add("drag"); }
    if (dragged) ex.scrollLeft = dragLeft - dx;
  });
  addEventListener("pointerup", () => {
    if (dragX === null) return;
    dragX = null;
    if (dragged) {
      const snap = Math.round(ex.scrollLeft / cardW()) * cardW();
      ex.classList.remove("drag");
      ex.scrollTo({ left: snap, behavior: "smooth" });
      hold = performance.now() + 2500;
      setTimeout(() => (dragged = false), 0);
    }
  });
  ex.addEventListener("click", (e) => { if (dragged) { e.stopPropagation(); e.preventDefault(); } }, true);
  ex.addEventListener("pointermove", (e) => {
    const c = e.target.closest(".card"); if (!c) return;
    const b = c.getBoundingClientRect();
    c.style.setProperty("--mx", e.clientX - b.left + "px"); c.style.setProperty("--my", e.clientY - b.top + "px");
  });
  requestAnimationFrame(exUpdate);

  $("#timeline").insertAdjacentHTML("beforeend", D.journey.map((j) => {
    const yr = (j.when.match(/\d{4}/) || [""])[0], cur = /present/i.test(j.when);
    return `<div class="tl-item${cur ? " cur" : ""}"><div class="box reveal">
      <span class="when">${esc(j.when)}${cur ? ' <i class="now">● NOW</i>' : ""}</span><h3>${esc(j.title)}</h3>
      <div class="where">${esc(j.where)}</div><p>${esc(j.text)}</p>
    </div><div class="tl-date reveal" aria-hidden="true"><b>${esc(yr)}</b><small class="mono">${esc(j.when.replace(/ to /i, " → ").toUpperCase())}</small></div></div>`;
  }).join(""));

  $("#certs").innerHTML = D.certifications.map((c, i) => {
    const tag = c.link ? "a" : "div", attrs = c.link ? ` href="${esc(c.link)}" target="_blank" rel="noopener"` : "";
    const sub = [c.issuer, c.year, c.link && "VERIFY ↗"].filter(Boolean).join(" · ");
    return `<${tag} class="cert reveal" ${st(i)}${attrs}><div class="ic">${ico('<circle cx="12" cy="9" r="6"/><path d="M9 14.5L8 22l4-2 4 2-1-7.5"/><path d="M9.5 9l1.8 1.8L14.8 7.5"/>')}</div><div class="ct"><h3>${esc(c.title)}</h3><small>${esc(sub)}</small></div></${tag}>`;
  }).join("");
  const ACH_IC = [
    [/police|safety|guard/i, '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/>'],
    [/cycl|rally|ride/i, '<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-7h5l3 7M10 9l2 7h-6M13 5h3"/>'],
    [/cricket|champion|sport|first/i, '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M10 17h4"/>'],
    [/danc|music|art/i, '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>'],
  ];
  const achIc = (a) => (ACH_IC.find(([re]) => re.test(a.title + " " + a.text)) || [0, '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'])[1];
  $("#ach").innerHTML = D.achievements.map((a, i) => `<div class="reveal" ${st(i)}><span class="ai">${ico(achIc(a))}</span><b>${esc(a.title)}</b><p>${esc(a.text)}</p></div>`).join("");

  $("#giant").innerHTML = (D.fullName || D.shortName).toUpperCase().split("").map((ch) => ch === " " ? '<span class="sp">&nbsp;</span>' : `<span>${esc(ch)}</span>`).join("");
  const c = D.contact;
  const links = [
    c.email && `<a href="mailto:${esc(c.email)}">✉ ${esc(c.email)}</a>`,
    c.phone && `<a href="tel:${esc(c.phone.replace(/\s/g, ""))}">☎ ${esc(c.phone)}</a>`,
    c.linkedin && `<a href="${esc(c.linkedin)}" target="_blank" rel="noopener">in LinkedIn ↗</a>`,
    c.github && `<a href="${esc(c.github)}" target="_blank" rel="noopener">⌥ GitHub ↗</a>`,
  ].filter(Boolean);
  $("#direct").innerHTML = links.join("") + `<span>📍 ${esc(D.location)}</span>`;
  if ($("#socials")) $("#socials").innerHTML = links.join("");
  $("#qc").innerHTML = `<span class="mono">OR REACH ME DIRECTLY</span><div>
    ${c.email ? `<a class="qb" href="mailto:${esc(c.email)}">${ico('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3.5 7l8.5 6 8.5-6"/>')}Email</a>` : ""}
    ${c.linkedin ? `<a class="qb" href="${esc(c.linkedin)}" target="_blank" rel="noopener">${ico('<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 10v6M8 7.5v.01M12 16v-6M12 12.5a2.5 2.5 0 0 1 5 0V16"/>')}LinkedIn</a>` : ""}
    ${c.email ? `<button class="qb" type="button" id="qcCopy">${ico('<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>')}<span>Copy email</span></button>` : ""}</div>`;
  $("#qcCopy")?.addEventListener("click", async (e) => {
    const lab = $("span", e.currentTarget);
    try { await navigator.clipboard.writeText(c.email); lab.textContent = "Copied ✓"; } catch { lab.textContent = c.email; }
    setTimeout(() => (lab.textContent = "Copy email"), 2200);
  });

  // Live Lab text
  $("#liveTitle").textContent = D.live.title;
  $("#liveSub").textContent = D.live.sub;
  $("#liveNote").textContent = D.live.note;

  /* ---------- station-board section headers: number + track line ---------- */
  {
    const order = $$("main section[id]").map((x) => x.id).filter((id) => id !== "home");
    $$(".sec > .head").forEach((h) => {
      const n = order.indexOf(h.parentElement.id) + 1;
      h.classList.add("board");
      h.insertAdjacentHTML("afterbegin", `<span class="h-num reveal" aria-hidden="true">${pad(n)}</span>`);
      h.insertAdjacentHTML("beforeend", `<span class="h-track reveal" aria-hidden="true"><i></i></span>`);
    });
  }

  /* ---------- split headings into words for the mask reveal ---------- */
  $$(".split").forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map((w, i) => `<span class="w"><i style="--i:${i}">${esc(w)}</i></span>`).join(" ");
  });

  /* ---------- side dots ---------- */
  const sections = $$("main section[id]");
  $("#dots").innerHTML = sections.map((s) => `<a href="#${s.id}" aria-label="${esc(s.dataset.title)}"><span>${esc(s.dataset.title.toUpperCase())}</span></a>`).join("");

  /* ==========================================================
     SMOOTH SCROLL — eased wheel scrolling on desktop mice/trackpads.
     Keyboard, scrollbar and touch keep native behaviour.
     ========================================================== */
  const S = { cur: scrollY, target: scrollY, raf: 0, locked: true };
  const maxY = () => root.scrollHeight - innerHeight;
  const smoothOK = !still && matchMedia("(pointer:fine)").matches;
  const tick = () => {
    S.cur += (S.target - S.cur) * 0.09;
    const done = Math.abs(S.target - S.cur) < 0.5;
    if (done) S.cur = S.target;
    scrollTo(0, S.cur);
    S.raf = done ? 0 : requestAnimationFrame(tick);
  };
  const run = () => { if (!S.raf) S.raf = requestAnimationFrame(tick); };
  const glideTo = (y) => { if (!S.raf) S.cur = scrollY; S.target = clamp(y, 0, maxY()); still ? scrollTo(0, S.target) : run(); };
  const jumpTo = (y) => { cancelAnimationFrame(S.raf); S.raf = 0; S.cur = S.target = clamp(y, 0, maxY()); scrollTo(0, S.cur); onScroll(); };
  if (smoothOK) {
    addEventListener("wheel", (e) => {
      if (S.locked || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (e.target.closest(".modal,.intro")) return;
      e.preventDefault();
      const d = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
      if (!S.raf) S.cur = S.target = scrollY;
      S.target = clamp(S.target + d, 0, maxY());
      run();
    }, { passive: false });
  }
  addEventListener("scroll", () => { if (!S.raf) S.cur = S.target = scrollY; }, { passive: true });
  const lock = (on) => { S.locked = on; body.classList.toggle("locked", on); };

  /* ---------- page-change wipe (nav, dots, logo, Let's Talk) ---------- */
  const wipe = $("#wipe");
  let busy = false;
  const yOf = (el) => (el.id === "home" ? 0 : el.getBoundingClientRect().top + scrollY);
  const goTo = (id) => {
    const el = document.getElementById(id);
    if (!el || busy) return;
    if (still) return jumpTo(yOf(el));
    busy = true;
    const idx = sections.indexOf(el);
    $("#wipeNum").textContent = idx >= 0 ? `${pad(idx + 1)} / ${pad(sections.length)}` : "";
    $("#wipeTitle").textContent = el.dataset.title || "";
    wipe.className = "wipe cover";
    setTimeout(() => {
      jumpTo(yOf(el));
      wipe.className = "wipe leave";
      setTimeout(() => { wipe.className = "wipe"; busy = false; }, 760);
    }, 820);
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href").slice(1);
    if (!id) return;
    e.preventDefault();
    $("#links").classList.remove("open");
    if (a.closest(".links,.dots,.nav")) goTo(id);
    else { const el = document.getElementById(id); el && glideTo(yOf(el)); }
  });

  /* ---------- scroll-linked effects ---------- */
  const nav = $("#nav"), stage = $("#stage"), heroLeft = $("#heroLeft"), progress = $("#progress");
  const tl = $("#timeline"), lineFill = $("#lineFill");
  let lastY = scrollY, navActive = "";
  const ind = $("#navInd");
  const moveInd = () => {
    const a = $(".links a.on");
    if (!ind) return;
    if (!a || !a.offsetWidth) { ind.style.opacity = 0; return; }
    ind.style.opacity = 1; ind.style.width = a.offsetWidth + "px"; ind.style.transform = `translateX(${a.offsetLeft}px)`;
  };
  addEventListener("resize", moveInd);
  document.fonts?.ready.then(moveInd);
  function onScroll() {
    const y = scrollY, vh = innerHeight;
    nav.classList.toggle("solid", y > 40);
    if (!$("#links").classList.contains("open")) {
      if (y > vh * 0.9 && y > lastY + 6) nav.classList.add("hide");
      else if (y < lastY - 6 || y < vh * 0.9) nav.classList.remove("hide");
    }
    lastY = y;
    progress.style.transform = `scaleX(${clamp(y / Math.max(1, maxY()), 0, 1)})`;
    if (!still && y < vh * 1.2 && innerWidth > 860) {
      const p = clamp(y / vh, 0, 1);
      stage.style.transform = `translate3d(0,${p * 140}px,0) scale(${1 + p * 0.06})`;
      heroLeft.style.transform = `translate3d(0,${-p * 90}px,0)`;
      heroLeft.style.opacity = String(clamp(1 - p * 1.3, 0, 1));
    } else if (innerWidth <= 860 && heroLeft.style.opacity) {
      stage.style.transform = heroLeft.style.transform = heroLeft.style.opacity = "";
    }
    const b = tl.getBoundingClientRect();
    lineFill.style.height = clamp((vh * 0.6 - b.top) / b.height, 0, 1) * 100 + "%";
    let active = "home";
    sections.forEach((s) => { if (s.getBoundingClientRect().top < vh * 0.45) active = s.id; });
    $$(".links a,.dots a").forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + active));
    if (active !== navActive) { navActive = active; moveInd(); }
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  /* ==========================================================
     TECH FX — decode-in headings, scan lines, holo sheen,
     terminal typing and scroll-linked 3D on the screenshots.
     Everything falls back to the plain text when motion is reduced.
     ========================================================== */
  const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#$%&*<>/=+";
  const scramble = (el, dur = 650) => {
    const final = el.dataset.fx ?? (el.dataset.fx = el.textContent);
    if (still) return void (el.textContent = final);
    const t0 = performance.now(), n = final.length;
    const f = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      let out = "";
      for (let i = 0; i < n; i++) out += final[i] === " " || i < k * n ? final[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      el.textContent = k < 1 ? out : final;
      if (k < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  };
  const countTo = (el, n, dur = 600) => {
    if (still) return void (el.textContent = pad(n));
    const t0 = performance.now();
    const f = (t) => { const k = Math.min(1, (t - t0) / dur); el.textContent = pad(Math.round(n * k)); if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  };
  // scan lines and sheens live in their own elements so they never fight the cards' hover glow
  $$(".root, .proj.featured .p-shot.side, .pj-vis.shot").forEach((el) => el.insertAdjacentHTML("beforeend", '<i class="fx-scan" aria-hidden="true"></i>'));
  $$(".root").forEach((el) => el.insertAdjacentHTML("beforeend", '<i class="fx-cover" aria-hidden="true"></i>'));
  $$(".cert, .ach > div").forEach((el) => el.insertAdjacentHTML("beforeend", '<i class="fx-sheen" aria-hidden="true"></i>'));
  // footer: big email link, text links, status ticker and a live IST clock
  {
    const c = D.contact || {}, mail = $("#fMail");
    if (mail && c.email) { mail.href = "mailto:" + c.email; $("span", mail).textContent = c.email; }
    else if (mail) $("span", mail).textContent = "Send a message";
    const fl = [
      c.linkedin && `<a href="${esc(c.linkedin)}" target="_blank" rel="noopener">LinkedIn <b>&#8599;</b></a>`,
      c.github && `<a href="${esc(c.github)}" target="_blank" rel="noopener">GitHub <b>&#8599;</b></a>`,
      `<a href="#projects">View work <b>&rarr;</b></a>`,
      `<a href="#contact">Contact form <b>&rarr;</b></a>`,
    ].filter(Boolean);
    if ($("#fLinks")) $("#fLinks").innerHTML = fl.join("");
    const items = ["Safety first, always", "KAVACH / TCAS testing", "Railway safety tools", "AI-assisted engineering", D.location, D.languages].filter(Boolean);
    const run = items.map((t, i) => `<span${i ? "" : ' class="on"'}>${esc(t)}</span>`).join('<i>&#10022;</i>') + "<i>&#10022;</i>";
    if ($("#fTrack")) $("#fTrack").innerHTML = `<div>${run}</div><div>${run}</div>`;
  }
  const fClock = $("#fClock");
  if (fClock) {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
    const tick = () => { fClock.textContent = fmt.format(new Date()); };
    tick(); setInterval(tick, 1000);
  }
  $$(".sk-card").forEach((c) => $$(".sk-chips span", c).forEach((s, j) => s.style.setProperty("--j", j)));
  const typeLines = (el, lines) => {
    if (still) return void (el.innerHTML = lines.map((l) => `<span>${esc(l)}</span>`).join(""));
    let li = 0, ci = 0;
    el.innerHTML = "<span></span>";
    const step = () => {
      const span = el.lastElementChild, line = lines[li];
      span.textContent = line.slice(0, ++ci);
      if (ci < line.length) return setTimeout(step, 22);
      if (++li < lines.length) { ci = 0; el.insertAdjacentHTML("beforeend", "<span></span>"); setTimeout(step, 260); }
      else el.classList.add("done");
    };
    setTimeout(step, 350);
  };
  const fxIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const t = e.target;
    fxIO.unobserve(t);
    if (t.matches(".head.board")) {
      const num = $(".h-num", t);
      if (num) countTo(num, parseInt(num.textContent, 10) || 0);
      $$(".split .w>i", t).forEach((w, i) => setTimeout(() => scramble(w, 520), 120 + i * 90));
    } else if (t.matches(".tl-item")) {
      const h = $(".box h3", t), y = $(".tl-date b", t);
      setTimeout(() => { if (h) scramble(h, 700); if (y) scramble(y, 900); }, 200);
    } else if (t.id === "giant") {
      $$("span:not(.sp)", t).forEach((s, i) => {
        const ch = s.textContent;
        s.style.setProperty("--i", i);
        if (still) return;
        let n = 6 + i * 2;
        const flick = () => { s.textContent = n-- > 0 ? GLYPHS[(Math.random() * 36) | 0] : ch; if (n >= 0) setTimeout(flick, 55); };
        flick();
      });
      t.classList.add("lit");
    } else if (t.matches(".fh")) {
      t.classList.add("on");
    } else if (t.id === "txTerm") {
      typeLines(t, ["> opening secure channel ...", "> route  portfolio -> inbox", "> link ready \u2713"]);
    }
  }), { threshold: 0.35 });
  $$(".head.board, .tl-item").forEach((el) => fxIO.observe(el));
  if ($("#txTerm")) fxIO.observe($("#txTerm"));
  if ($("#giant")) fxIO.observe($("#giant"));
  if ($(".fh")) fxIO.observe($(".fh"));

  // the big screenshots tilt toward you and settle flat as they reach the middle of the screen
  const shots3d = $$(".proj.featured .p-shot.side");
  let fxRaf = 0;
  const shotTilt = () => {
    fxRaf = 0;
    if (still || innerWidth < 1101) return;
    const vh = innerHeight;
    shots3d.forEach((s) => {
      const b = s.getBoundingClientRect();
      if (b.bottom < -100 || b.top > vh + 100) return;
      const p = clamp((b.top + b.height / 2 - vh / 2) / vh, -1, 1);
      s.style.setProperty("--tx", (p * 9).toFixed(2) + "deg");
      s.style.setProperty("--py", (p * -26).toFixed(1) + "px");
    });
  };
  addEventListener("scroll", () => { if (!fxRaf) fxRaf = requestAnimationFrame(shotTilt); }, { passive: true });
  addEventListener("resize", shotTilt);
  shotTilt();

  /* ---------- reveal on view + number count-up ---------- */
  const countUp = (el) => {
    const raw = el.dataset.count, m = raw.match(/^([\d.]+)(.*)$/);
    if (!m || still) return;
    const end = parseFloat(m[1]), dec = (m[1].split(".")[1] || "").length, t0 = performance.now(), dur = 1600;
    const f = (t) => {
      const k = clamp((t - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 4);
      el.textContent = (end * e).toFixed(dec) + m[2];
      if (k < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  };
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    $$("[data-count]", e.target).forEach(countUp);
    io.unobserve(e.target);
  }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  $$(".reveal,.split").forEach((el) => io.observe(el));

  /* ---------- hover glow + 3D tilt ---------- */
  document.addEventListener("pointermove", (e) => {
    const sk = e.target.closest(".sk-card");
    if (sk && !still) {
      const r = sk.getBoundingClientRect();
      sk.style.setProperty("--ry", ((e.clientX - r.left) / r.width - 0.5) * 10 + "deg");
      sk.style.setProperty("--rx", -((e.clientY - r.top) / r.height - 0.5) * 8 + "deg");
    }
    const card = e.target.closest(".root,.proj,.cert");
    if (!card) return;
    const b = card.getBoundingClientRect();
    card.style.setProperty("--mx", e.clientX - b.left + "px");
    card.style.setProperty("--my", e.clientY - b.top + "px");
  });
  const tilt = $("#tilt"), frame = tilt.querySelector(".frame");
  tilt.addEventListener("pointermove", (e) => {
    const b = tilt.getBoundingClientRect();
    frame.style.setProperty("--ry", ((e.clientX - b.left) / b.width - 0.5) * 18 + "deg");
    frame.style.setProperty("--rx", -((e.clientY - b.top) / b.height - 0.5) * 12 + "deg");
  });
  tilt.addEventListener("pointerleave", () => { frame.style.removeProperty("--ry"); frame.style.removeProperty("--rx"); });

  /* ---------- modal ---------- */
  const modal = $("#modal"), mBody = $("#modalBody");
  const open = (html) => { mBody.innerHTML = html; modal.classList.add("open"); modal.setAttribute("aria-hidden", "false"); lock(true); setTimeout(() => $("#close").focus(), 50); };
  const close = () => { modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true"); lock(false); };
  const gallery = (p) => {
    const s = p.shots || [];
    if (!s.length) return "";
    return `<figure class="gal">
        <button class="gal-main" data-full="${esc(s[0].src)}" aria-label="View screenshot full size"><img src="${esc(s[0].src)}" alt="${esc(p.title)} screenshot" /><span class="mono">⤢ FULL SIZE</span></button>
        <figcaption class="gal-cap">${esc(s[0].caption || "")}</figcaption>
        ${s.length > 1 ? `<div class="gal-thumbs">${s.map((x, k) => `<button class="${k ? "" : "on"}" data-src="${esc(x.src)}" data-cap="${esc(x.caption || "")}"><img src="${esc(x.src)}" alt="" /></button>`).join("")}</div>` : ""}
      </figure>`;
  };
  const openProject = (i) => {
    const p = D.projects[i];
    open(`<div class="mono tiny" style="display:flex;gap:12px;justify-content:space-between;padding-right:56px"><span>// PROJECT ${pad(+i + 1)}${p.org ? " · " + esc(p.org) : ""}</span><span class="red">${esc(p.category)}</span></div>
      <h3>${esc(p.title)}</h3><p>${esc(p.text)}</p>${gallery(p)}
      <ul>${p.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>${techs(p)}`);
  };
  // gallery: switch screenshots, open full size in a lightbox
  const lb = document.createElement("div");
  lb.className = "lightbox"; lb.innerHTML = `<img alt="" /><button class="close" aria-label="Close">✕</button>`;
  document.body.appendChild(lb);
  const lbClose = () => lb.classList.remove("open");
  lb.addEventListener("click", lbClose);
  mBody.addEventListener("click", (e) => {
    const th = e.target.closest(".gal-thumbs button");
    if (th) {
      const g = th.closest(".gal"), main = $(".gal-main", g);
      $$(".gal-thumbs button", g).forEach((b) => b.classList.toggle("on", b === th));
      main.classList.add("swap");
      setTimeout(() => { $("img", main).src = th.dataset.src; main.dataset.full = th.dataset.src; $(".gal-cap", g).textContent = th.dataset.cap; main.classList.remove("swap"); }, 180);
      return;
    }
    const m = e.target.closest(".gal-main");
    if (m) { $("img", lb).src = m.dataset.full; lb.classList.add("open"); }
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && lb.classList.contains("open")) { e.stopImmediatePropagation(); lbClose(); } }, true);
  document.addEventListener("click", (e) => { const t = e.target.closest(".proj,.card"); if (t) openProject(t.dataset.i); });
  [$("#projGrid"), $("#pjGrid")].forEach((g) => g.addEventListener("keydown", (e) => {
    const t = e.target.closest(".proj");
    if (t && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openProject(t.dataset.i); }
  }));
  $("#infoBtn").onclick = () => open(`<span class="chip mono"><i class="dot"></i> // SYSTEM PROFILE</span>
    <h3>${esc(D.fullName)}</h3><p>${esc(D.about)}</p>
    <ul>${D.journey.map((j) => `<li><b>${esc(j.title)}</b> · ${esc(j.where)} <span class="tiny mono">(${esc(j.when)})</span></li>`).join("")}</ul>
    <p class="mono tiny">Languages: ${esc(D.languages)}</p>`);
  $("#close").onclick = close;
  modal.addEventListener("click", (e) => e.target === modal && close());

  /* ---------- Play Intro ---------- */
  const intro = $("#intro"), iStage = $("#introStage"), iBar = $("#introBar");
  let iTimers = [];
  const PER = 2100;
  const endIntro = (to) => {
    if (!intro.classList.contains("open")) return;
    iTimers.forEach(clearTimeout); iTimers = [];
    window.DemoReel?.stop();
    jumpTo(yOf(to instanceof Element ? to : $("#about")));
    intro.classList.remove("open"); intro.setAttribute("aria-hidden", "true");
    lock(false);
  };
  $("#playIntro").onclick = () => {
    if (window.DemoReel && D.demo?.length) {      // design.js: the scene-by-scene demo reel
      lock(true);
      intro.classList.add("open"); intro.setAttribute("aria-hidden", "false");
      window.DemoReel.start(endIntro);
      return;
    }
    const lines = D.intro || [];
    iStage.innerHTML = lines.map((l) => `<div class="ln"><b>${esc(l.big)}</b><small>${esc(l.small)}</small></div>`).join("");
    const els = $$(".ln", iStage);
    lock(true);
    intro.classList.add("open"); intro.setAttribute("aria-hidden", "false");
    iBar.style.transition = "none"; iBar.style.transform = "scaleX(0)";
    requestAnimationFrame(() => requestAnimationFrame(() => {
      iBar.style.transition = `transform ${lines.length * PER + 400}ms linear`; iBar.style.transform = "scaleX(1)";
    }));
    els.forEach((el, i) => {
      iTimers.push(setTimeout(() => { els[i - 1]?.classList.replace("on", "off"); el.classList.add("on"); }, 500 + i * PER));
    });
    iTimers.push(setTimeout(endIntro, 500 + lines.length * PER + 300));
  };
  $("#introSkip").onclick = endIntro;
  addEventListener("keydown", (e) => { if (e.key === "Escape") { close(); endIntro(); } });

  /* ==========================================================
     LIVE LAB — simulated telemetry, runs only while on screen.
     ========================================================== */
  const L = D.live;
  const feed = $("#feed"), slotsEl = $("#slots"), cv = $("#rssi"), cx = cv.getContext("2d");
  const css = (v) => getComputedStyle(cv).getPropertyValue(v).trim(); // read at the canvas: the console keeps its dark colours in the light theme
  let live = false, liveRaf = 0, lastT = 0;
  const t0 = Date.now();
  let pk = 0, lastFeed = 0, lastKpi = 0, rate = 0;
  const stations = L.nodes.filter((n) => /^STN/i.test(n)).length;
  $("#kNodes").textContent = L.nodes.length;
  $("#kNodesSub").textContent = `${stations} stations · ${L.nodes.length - stations} locos`;

  // feed rows
  const hex = (n) => Array.from({ length: n }, () => Math.floor(Math.random() * 256).toString(16).padStart(2, "0").toUpperCase()).join(" ");
  const addRow = () => {
    const d = new Date(), ts = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${String(d.getMilliseconds()).padStart(3, "0").slice(0, 2)}`;
    const ty = Math.random() < 0.03 ? "SoS" : pick(L.types.filter((t) => t !== "SoS"));
    const row = document.createElement("div");
    row.innerHTML = `<span class="t">${ts}</span><span class="n">${esc(pick(L.nodes))}</span><span class="ty${ty === "SoS" ? " sos" : ""}">${esc(ty)}</span><span class="h">${hex(12)}</span><span class="c">✓ OK</span>`;
    feed.prepend(row);
    while (feed.children.length > 11) feed.lastChild.remove();
  };

  // TDMA slots — 40 slots in a 2 s frame
  const N = 40, stn = new Set([0, 1, 2, 10, 11, 20, 21, 22, 30, 31]), loco = new Set([5, 6, 14, 15, 16, 25, 26, 35, 36]);
  slotsEl.innerHTML = Array.from({ length: N }, (_, i) => `<i class="${stn.has(i) ? "stn" : loco.has(i) ? "loco" : ""}"></i>`).join("");
  const slotEls = [...slotsEl.children];
  let curSlot = -1;

  // speed gauge
  const fillP = $("#gFill"), arcLen = fillP.getTotalLength();
  fillP.style.strokeDasharray = arcLen;
  const MAXV = 140, ang = (v) => -120 + (240 * clamp(v, 0, MAXV)) / MAXV;
  const gT = $("#gTicks");
  for (let v = 0; v <= MAXV; v += 20) {
    const a = ((150 + (240 * v) / MAXV) * Math.PI) / 180;
    const p = (r) => [100 + r * Math.cos(a), 100 + r * Math.sin(a)];
    const [x1, y1] = p(63), [x2, y2] = p(68), [tx, ty] = p(53);
    gT.insertAdjacentHTML("beforeend", `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><text x="${tx}" y="${ty + 2.5}">${v}</text>`);
  }
  const gLimit = $("#gLimit");
  gLimit.setAttribute("y1", "13"); gLimit.setAttribute("y2", "29");
  const sp = { v: 0, perm: 120, target: 108, phase: "accel", timer: 0, over: 0, state: "" };
  const setState = (s, cls, tgt) => {
    if (sp.state === s) return;
    sp.state = s;
    const el = $("#spState"); el.textContent = s; el.className = "state " + cls;
    $("#gTgt").textContent = tgt;
  };
  const stepSpeed = (dt) => {
    sp.timer += dt;
    switch (sp.phase) {
      case "accel": sp.v = Math.min(sp.target, sp.v + 7 * dt); setState("NORMAL", "ok", sp.target); if (sp.v >= sp.target) { sp.phase = "cruise"; sp.timer = 0; } break;
      case "cruise": sp.v = sp.target + Math.sin(sp.timer * 1.4) * 1.2; if (sp.timer > 5) { sp.perm = 75; sp.phase = "over"; sp.timer = 0; } break;
      case "over": setState("OVERSPEED", "warn", sp.perm); sp.v -= 1.5 * dt; if (sp.timer > 1.6) { sp.phase = "brake"; sp.timer = 0; } break;
      case "brake": setState("BRAKE", "brake", sp.perm - 10); sp.v = Math.max(sp.perm - 10, sp.v - 10 * dt); if (sp.v <= sp.perm - 10) { sp.phase = "cruise2"; sp.timer = 0; } break;
      case "cruise2": setState("NORMAL", "ok", sp.perm - 10); sp.v = sp.perm - 10 + Math.sin(sp.timer * 1.4); if (sp.timer > 4) { sp.perm = 30; sp.phase = "stop"; sp.timer = 0; } break;
      case "stop": setState("STOP AHEAD", "warn", 0); sp.v = Math.max(0, sp.v - 8 * dt); if (sp.v <= 0 && sp.timer > 3) { sp.phase = "hold"; sp.timer = 0; } break;
      case "hold": setState("STANDSTILL", "", 0); if (sp.timer > 2.5) { sp.perm = 120; sp.target = 108; sp.phase = "accel"; sp.timer = 0; } break;
    }
    $("#gNeedle").style.transform = `rotate(${ang(sp.v)}deg)`;
    gLimit.style.transform = `rotate(${ang(sp.perm)}deg)`;
    fillP.style.strokeDashoffset = arcLen * (1 - clamp(sp.v, 0, MAXV) / MAXV);
    fillP.classList.toggle("warn", sp.v > sp.perm);
    $("#gVal").textContent = Math.round(sp.v);
    $("#gPerm").textContent = sp.perm;
  };

  // RSSI sparkline
  const rs = Array.from({ length: 120 }, () => -62 + rnd(-3, 3));
  let lastRs = 0;
  const drawRssi = () => {
    const dpr = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, w, h);
    const lo = -85, hi = -45, y = (v) => h - ((v - lo) / (hi - lo)) * h, x = (i) => (i / (rs.length - 1)) * w;
    cx.strokeStyle = "rgba(255,255,255,.05)"; cx.lineWidth = 1;
    for (let k = 1; k < 4; k++) { cx.beginPath(); cx.moveTo(0, (h * k) / 4); cx.lineTo(w, (h * k) / 4); cx.stroke(); }
    const col = css("--a2"), rgb = css("--rgb");
    cx.beginPath(); rs.forEach((v, i) => (i ? cx.lineTo(x(i), y(v)) : cx.moveTo(x(i), y(v))));
    const g = cx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(${rgb},.35)`); g.addColorStop(1, `rgba(${rgb},0)`);
    cx.lineTo(w, h); cx.lineTo(0, h); cx.closePath(); cx.fillStyle = g; cx.fill();
    cx.beginPath(); rs.forEach((v, i) => (i ? cx.lineTo(x(i), y(v)) : cx.moveTo(x(i), y(v))));
    cx.strokeStyle = col; cx.lineWidth = 2; cx.lineJoin = "round"; cx.stroke();
    const lx = x(rs.length - 1), ly = y(rs[rs.length - 1]);
    cx.fillStyle = "#fff"; cx.beginPath(); cx.arc(lx - 2, ly, 3.5, 0, 7); cx.fill();
  };

  const liveFrame = (t) => {
    const dt = Math.min(0.1, (t - (lastT || t)) / 1000); lastT = t;
    if (t - lastFeed > 620) { lastFeed = t; addRow(); }
    if (t - lastKpi > 1000) {
      lastKpi = t; rate = Math.round(rnd(9, 17)); pk += rate;
      $("#kPk").textContent = pk.toLocaleString("en-IN"); $("#kPkRate").textContent = `+${rate}/s`;
      const s = Math.floor((Date.now() - t0) / 1000);
      $("#kUp").textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
    }
    const slot = Math.floor(((t % 2000) / 2000) * N);
    if (slot !== curSlot) { slotEls[curSlot]?.classList.remove("cur"); curSlot = slot; slotEls[slot].classList.add("cur"); $("#slotNo").textContent = `SLOT ${pad(slot)}`; }
    stepSpeed(dt);
    if (t - lastRs > 140) {
      lastRs = t;
      const prev = rs[rs.length - 1];
      rs.push(clamp(prev + rnd(-2.2, 2.2) + (-63 - prev) * 0.08, -82, -48)); rs.shift();
      $("#rssiVal").textContent = `${Math.round(rs[rs.length - 1])} dBm`;
      drawRssi();
    }
    liveRaf = live ? requestAnimationFrame(liveFrame) : 0;
  };
  new IntersectionObserver(([e]) => {
    live = e.isIntersecting;
    if (live && !liveRaf) { lastT = 0; liveRaf = requestAnimationFrame(liveFrame); }
  }, { threshold: 0.05 }).observe($("#console"));
  for (let i = 0; i < 8; i++) addRow();
  stepSpeed(0); drawRssi();
  addEventListener("resize", drawRssi);
  $("#swatches").addEventListener("click", () => setTimeout(drawRssi, 30));

  /* ---------- contact: live payload preview ---------- */
  const form = $("#form"), payload = $("#payload");
  const renderPayload = () => {
    const f = Object.fromEntries(new FormData(form));
    const v = (x, ph) => `<span class="v">${x ? esc(x) : `[${ph}]`}</span>`;
    payload.innerHTML =
      `<span class="c">// payload_preview.json</span>\n` +
      `<span class="k">sender:</span>  ${v([f.first, f.last].filter(Boolean).join(" "), "Awaiting Name")}\n` +
      `<span class="k">email:</span>   ${v(f.email, "Awaiting Email")}\n` +
      `<span class="k">message:</span> "${v(f.message, "Awaiting Message")}"`;
  };
  form.addEventListener("input", renderPayload);
  renderPayload();
  // The message is sent straight from the page through Web3Forms (no mail app). The page never opens
  // the mail app by itself: if sending fails, it says so and shows the email address as a link.
  const sendBtn = $("#sendBtn"), sent = $("#sent"), C = D.contact;
  const mailLink = () => `<a href="mailto:${esc(C.email)}">${esc(C.email)}</a>`;
  const fail = (why) => {
    sent.className = "mono tiny sent err";
    sent.innerHTML = `&gt; not sent: ${esc(why)}. Please try again in a minute, or email me at ${mailLink()}.`;
  };
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    const name = `${f.first} ${f.last || ""}`.trim();
    sent.className = "mono tiny sent";
    if (f._honey) { form.reset(); renderPayload(); sent.textContent = "> message sent ✓"; return; } // bot trap
    const g = C.googleForm || {};
    const useGoogle = !!(g.action && g.name && g.email && g.message);
    if (!C.web3formsKey && !useGoogle) {
      // Until direct sending is set up: open the visitor's mail app with the message already filled in.
      const subject = `Portfolio message from ${name}`;
      const text = `${f.message}\n\n— ${name}\n${f.email}`;
      location.href = `mailto:${C.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
      sent.innerHTML = `&gt; opening your mail app with the message ready — just press Send there. If nothing opens, email me at ${mailLink()}.`;
      return;
    }
    sendBtn.disabled = true; sendBtn.textContent = "Sending…";
    sent.textContent = "> transmitting packet…";
    const delivered = () => {
      form.reset(); renderPayload();
      sent.className = "mono tiny sent ok";
      sent.textContent = `> message delivered ✓ Thank you, ${f.first}. I'll reply to ${f.email} soon.`;
    };
    if (useGoogle) {
      // Google Form: the answer is saved in the form's sheet and Google emails a notification.
      // Google doesn't let the page read its reply ("no-cors"), so a completed request counts as delivered.
      try {
        const body = new URLSearchParams({ [g.name]: name, [g.email]: f.email, [g.message]: f.message });
        await fetch(g.action, { method: "POST", mode: "no-cors", body });
        delivered();
      } catch {
        fail("no connection to the mail service");
      } finally {
        sendBtn.disabled = false; sendBtn.textContent = "Send Message →";
      }
      return;
    }
    try {
      const r = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: C.web3formsKey,
          subject: `Portfolio enquiry from ${name}`,
          from_name: "Portfolio contact form",
          name, email: f.email, replyto: f.email, message: f.message,
          botcheck: "",
        }),
      });
      const res = await r.json().catch(() => ({}));
      if (r.ok && res.success) delivered();
      else fail(res.message || "the mail service refused it");
    } catch {
      fail("no connection to the mail service");
    } finally {
      sendBtn.disabled = false; sendBtn.textContent = "Send Message →";
    }
  });

  /* ---------- mobile menu ---------- */
  $("#burger").onclick = () => $("#links").classList.toggle("open");

  /* ---------- live track: a loco and its rake run across; signals and RFID tags react (illustrative) ---------- */
  (() => {
    const track = $("#rbTrack"), train = $("#rbTrain"), stat = $("#rbStat");
    if (!track || !train) return;
    const SIG = [0.22, 0.5, 0.78], TAGS = 16;
    const sigs = SIG.map((p, k) => {
      const s = document.createElement("div"); s.className = "rb-sig"; s.style.left = p * 100 + "%";
      s.innerHTML = `<i></i><small>S${k + 1}</small>`; track.appendChild(s); return s;
    });
    const tags = Array.from({ length: TAGS }, (_, k) => {
      const t = document.createElement("i"); t.className = "rb-tag"; t.style.left = ((k + 0.5) / TAGS) * 100 + "%";
      track.appendChild(t); return t;
    });
    let running = false, W = 0, L = 0, x = 0, kmh = 104, target = 104, on = false, last = 0, lastStat = -1e9, nextTarget = 0;
    const size = () => { W = track.clientWidth; L = train.offsetWidth; };
    size(); new ResizeObserver(size).observe(track);
    x = W * 0.12;
    const NAME = { g: "GREEN", y: "YELLOW", r: "RED" };
    const update = (t, prevFront) => {
      train.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      const front = x + L, rear = x;
      // signal k protects the block from itself to the next signal: train inside → red, inside the block after → yellow
      const b = [...SIG.map((p) => p * W), W + L * 2, W + L * 4];
      const occ = (lo, hi) => front > lo && rear < hi;
      const asp = SIG.map((_, k) => (occ(b[k], b[k + 1]) ? "r" : k < SIG.length - 1 && occ(b[k + 1], b[k + 2]) ? "y" : "g"));
      sigs.forEach((s, k) => { s.className = "rb-sig " + asp[k]; });
      tags.forEach((tg) => {
        const tx = (parseFloat(tg.style.left) / 100) * W;
        if (prevFront < tx && front >= tx) { tg.classList.add("hit"); setTimeout(() => tg.classList.remove("hit"), 450); }
      });
      if (t - lastStat > 250) {
        lastStat = t;
        const n = SIG.findIndex((p) => p * W > front);
        const nx = n < 0 ? "" : ` · NEXT S${n + 1} <span class="${asp[n]}">${NAME[asp[n]]}</span>`;
        stat.innerHTML = `KAVACH ON-BOARD · <b>${Math.round(kmh)}</b> km/h${nx}`;
      }
    };
    update(0, x + L);
    if (still) { train.querySelector("svg")?.pauseAnimations?.(); return; }
    const frame = (t) => {
      if (!on) { last = 0; running = false; return; }
      const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
      if (!L) size();
      if (t > nextTarget) { target = rnd(96, 118); nextTarget = t + rnd(2500, 5000); }
      kmh += (target - kmh) * Math.min(1, dt * 0.8);
      const prevFront = x + L;
      x += kmh * clamp(W / 1500, 0.45, 1.1) * dt;
      if (x > W + 30) x = -L - 60;   // the next run enters from the left
      update(t, prevFront);
      requestAnimationFrame(frame);
    };
    new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      if (on && !running) { running = true; requestAnimationFrame(frame); }
    }).observe(track);
  })();

  /* ---------- page background: a top-view track plan with signals and running trains (illustrative) ---------- */
  (() => {
    const host = $("#trackbg");
    if (!host) return;
    const NS = "http://www.w3.org/2000/svg";
    const mk = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
    let seed = 11;
    const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;   // seeded: the same plan on every visit
    let seed2 = 7;
    const R2 = () => (seed2 = (seed2 * 48271) % 2147483647) / 2147483647; // train lengths, without moving the tracks
    let uid = 0;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      e.target.classList.toggle("run", e.isIntersecting);
      if (e.target.pauseAnimations) e.isIntersecting ? e.target.unpauseAnimations() : e.target.pauseAnimations();
    }), { rootMargin: "300px 0px" });
    const GAP = 24, RAIL = 2.6, LAMP = ["#ff3b3b", "#fbbf24", "#34d399"];
    const bz = (p, t) => { const u = 1 - t; return { x: u * u * u * p[0].x + 3 * u * u * t * p[1].x + 3 * u * t * t * p[2].x + t * t * t * p[3].x, y: u * u * u * p[0].y + 3 * u * u * t * p[1].y + 3 * u * t * t * p[2].y + t * t * t * p[3].y }; };
    const atX = (p, x) => { let lo = 0, hi = 1; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (bz(p, m).x < x) lo = m; else hi = m; } return bz(p, lo); };
    const f = (v) => v.toFixed(1);
    const dOf = (p) => `M${f(p[0].x)} ${f(p[0].y)}C${p.slice(1).map((q) => f(q.x) + " " + f(q.y)).join(" ")}`;
    const track = (g, d, hot) => {
      const t = mk("g", hot ? { class: "tb-hot" } : {}, g);
      mk("path", { d, class: "tb-sl" }, t);
      mk("path", { d, class: "tb-rail", transform: `translate(0 ${-RAIL})` }, t);
      mk("path", { d, class: "tb-rail", transform: `translate(0 ${RAIL})` }, t);
    };
    const curve = (s, e) => `M${f(s.x)} ${f(s.y)}C${f(s.x + (e.x - s.x) * 0.5)} ${f(s.y)} ${f(e.x - (e.x - s.x) * 0.5)} ${f(e.y)} ${f(e.x)} ${f(e.y)}`;
    const signal = (g, x, y) => {
      const s = mk("g", { class: "tb-sig", transform: `translate(${f(x)} ${f(y)}) scale(1.3)` }, g);
      mk("rect", { x: -3.6, y: -10.5, width: 7.2, height: 21, rx: 3.6 }, s);
      const lit = Math.floor(R() * 3);
      s._lamps = LAMP.map((c, k) => mk("circle", { cx: 0, cy: -5.4 + k * 5.4, r: 1.9, fill: c, style: `color:${c}`, class: k === lit ? "on" : "" }, s));
      (g.ownerSVGElement._sigs ||= []).push(s);
    };
    const runner = (g, d) => {
      const speed = 38 + R() * 34, ph = R(), rev = R() < 0.5;          // same three draws as before: the plan does not shift
      if (still) return;
      const id = "tbr" + ++uid, route = mk("path", { d, id, class: "tb-route" }, g), len = route.getTotalLength();
      if (!len) return;
      const dur = len / speed, cars = 3 + Math.floor(R2() * 4), step = 33 / speed;
      const phase = ph * dur + (cars + 1) * step, lamp = g.ownerSVGElement._lamp;
      const t = mk("g", { class: "tb-train" }, g);
      for (let k = cars; k >= 0; k--) {          // coaches first, so the loco is drawn on top
        const v = mk("g", { class: k ? "tb-car" : "tb-loco" }, t);
        if (!k) mk("ellipse", { cx: 30, cy: 0, rx: 22, ry: 8, fill: `url(#${lamp})`, class: "tb-lamp" }, v);
        mk("rect", { x: -15, y: -4.6, width: 30, height: 9.2, rx: k ? 2.4 : 4 }, v);
        if (!k) mk("rect", { x: 7, y: -3.2, width: 5.5, height: 6.4, rx: 1.4, class: "tb-cab" }, v);
        else mk("path", { d: "M-10 0H10", class: "tb-roof" }, v);
        const am = mk("animateMotion", Object.assign({ dur: dur.toFixed(2) + "s", repeatCount: "indefinite", rotate: rev ? "auto-reverse" : "auto",
          begin: (-(phase - k * step)).toFixed(2) + "s" }, rev ? { keyPoints: "1;0", keyTimes: "0;1", calcMode: "linear" } : {}), v);
        mk("mpath", { href: "#" + id }, am);
      }
    };
    const corridor = (svg, W, h, i, far) => {
      const g = mk("g", far ? { class: "tb-far" } : {}, svg);
      const n = far ? 2 + Math.floor(R() * 2) : 3 + Math.floor(R() * 3);
      const a = h * (0.12 + R() * 0.28), b = a + (0.15 + R() * 0.35) * h * (i % 2 ? 1 : -0.6);
      const ya = i % 2 ? a : Math.max(h * 0.1, b), yb = i % 2 ? b : a + h * 0.25;
      const k1 = 0.22 + R() * 0.2, k2 = 0.55 + R() * 0.2;
      const base = [{ x: -60, y: ya }, { x: W * k1, y: ya }, { x: W * k2, y: yb }, { x: W + 60, y: yb }];
      const hot = Math.floor(R() * n), P = [];
      for (let k = 0; k < n; k++) { const p = base.map((q) => ({ x: q.x, y: q.y + k * GAP })); P.push(p); track(g, dOf(p), k === hot); }
      // crossovers between neighbouring tracks
      for (let k = 0; k < n - 1; k++) {
        for (let j = 0, c = 1 + Math.floor(R() * 2); j < c; j++) {
          const x = W * (0.06 + R() * 0.82), dir = R() < 0.5 ? 1 : -1;
          track(g, curve(atX(P[k], x), atX(P[k + 1], x + dir * 120)));
        }
      }
      // a line branching off the outer track
      if (R() < 0.75) {
        const s = atX(P[n - 1], W * (0.12 + R() * 0.6)), dx = (R() < 0.5 ? 1 : -1) * (180 + R() * 220);
        const p = [s, { x: s.x + dx * 0.9, y: s.y }, { x: s.x + dx * 1.3, y: s.y + h * 0.25 }, { x: s.x + dx * 1.2 + (R() - 0.5) * 300, y: h + 40 }];
        track(g, dOf(p));
        if (R() < 0.6) runner(g, dOf(p));
      }
      // signals beside the tracks
      for (let j = 0, c = 2 + Math.floor(R() * 2); j < c; j++) {
        const top = R() < 0.6, x = W * (0.05 + R() * 0.9), q = atX(top ? P[0] : P[n - 1], x);
        signal(g, x, q.y + (top ? -20 : 20));
      }
      // trains running along the corridor
      runner(g, dOf(P[Math.floor(R() * n)]));
      if (R() < 0.55) runner(g, dOf(P[Math.floor(R() * n)]));
    };
    let lastW = 0, lastH = 0, tmr = 0;
    const build = () => {
      const start = $(".explore"), foot = $(".foot");
      if (!start || !foot) return;
      const top = start.offsetTop - 40, H = foot.offsetTop + foot.offsetHeight, W = document.documentElement.clientWidth;
      if (Math.abs(W - lastW) < 2 && Math.abs(H - lastH) < 150) return;
      lastW = W; lastH = H; seed = 11; seed2 = 7;
      io.disconnect();
      while (host.firstChild) host.firstChild.remove();
      const full = Math.max(0, H - top);
      host.style.top = top + "px"; host.style.height = full + "px";
      for (let y0 = 0, i = 0; y0 < full - 200; y0 += 1000, i++) {
        const h = Math.min(1240, full - y0);
        const svg = mk("svg", { width: W, height: h, viewBox: `0 0 ${W} ${h}` }, host);
        svg.style.top = y0 + "px";
        const rg = mk("radialGradient", { id: (svg._lamp = "tbl" + ++uid) }, mk("defs", {}, svg));
        mk("stop", { offset: "0", "stop-color": "#fff6d8", "stop-opacity": ".85" }, rg);
        mk("stop", { offset: "1", "stop-color": "#ffd27a", "stop-opacity": "0" }, rg);
        corridor(svg, W, h, i + 1, true);   // a fainter line crossing the other way
        corridor(svg, W, h, i);
        io.observe(svg);
      }
    };
    const later = () => { clearTimeout(tmr); tmr = setTimeout(build, 250); };
    new ResizeObserver(later).observe(document.body);
    later();
    if (!still) setInterval(() => {
      $$("svg.run", host).forEach((svg) => {
        const sg = svg._sigs;
        if (!sg || !sg.length || Math.random() < 0.4) return;
        const s = sg[(Math.random() * sg.length) | 0], on = s._lamps.findIndex((c) => c.classList.contains("on"));
        const next = on === 2 ? (Math.random() < 0.5 ? 1 : 0) : on === 1 ? (Math.random() < 0.6 ? 0 : 2) : 2;   // green → yellow/red, red → green
        s._lamps.forEach((c, k) => c.classList.toggle("on", k === next));
      });
    }, 2600);
  })();

  /* ---------- loader → reveal the hero ---------- */
  const started = performance.now();
  let isReady = false;
  const ready = () => {
    if (isReady) return; isReady = true;
    setTimeout(() => {
      body.classList.remove("loading");
      lock(false);
      requestAnimationFrame(() => body.classList.add("ready"));
    }, Math.max(0, (window.__ldMin || 1000) - (performance.now() - started)));
  };
  if (document.readyState === "complete") ready(); else addEventListener("load", ready);
  setTimeout(ready, 3000);
})();
