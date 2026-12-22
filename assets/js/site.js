/* Maram Njahi portfolio. No framework, no animation library: CSS transitions driven by a few observers. */
(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const html = document.documentElement;
  const reduce = html.classList.contains("reduce");

  /* ---------- top bar: colour follows the section under it, active link ---------- */
  const bar = $("#bar");
  const themed = [
    { el: $(".hero"), theme: "hero" },
    { el: $("#about"), theme: "light", link: "about" },
    { el: $("#work"), theme: "dark", link: "work" },
    { el: $("#stack"), theme: "light", link: "stack" },
    { el: $("#experience"), theme: "light", link: "experience" },
    { el: $("#contact"), theme: "blue", link: "contact" },
  ].filter((s) => s.el);
  const links = $$(".bar-links a");
  let ticking = false;
  const updateBar = () => {
    ticking = false;
    const y = bar.offsetHeight;
    const current = themed.find((s) => { const r = s.el.getBoundingClientRect(); return r.top <= y && r.bottom > y; }) || themed[0];
    bar.classList.toggle("is-solid", current.theme !== "hero");
    bar.classList.toggle("is-dark", current.theme === "dark");
    bar.classList.toggle("is-blue", current.theme === "blue");
    links.forEach((a) => {
      if (a.getAttribute("href") === "#" + current.link) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(updateBar); } }, { passive: true });
  addEventListener("resize", updateBar);
  updateBar();

  /* ---------- mobile menu ---------- */
  const burger = $(".burger");
  const menu = $("#menu");
  const setMenu = (open) => {
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.hidden = !open;
    document.body.classList.toggle("menu-open", open);
    if (open) $("a", menu).focus();
  };
  burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !menu.hidden) { setMenu(false); burger.focus(); }
  });
  matchMedia("(min-width: 761px)").addEventListener("change", (e) => { if (e.matches && !menu.hidden) setMenu(false); });

  /* ---------- hero: fit the name to the width, then open it from condensed to wide ---------- */
  const hero = $(".hero");
  const name = $(".hero-name");
  const inner = $(".name-inner");
  const fitName = () => {
    if (!name || !inner) return;
    name.classList.add("measure");
    name.style.fontSize = "100px";
    const width = inner.getBoundingClientRect().width;
    const avail = name.clientWidth;
    if (width > 0) name.style.fontSize = (100 * avail / width * 0.99).toFixed(2) + "px";
    name.classList.remove("measure");
    hero.style.setProperty("--name-h", name.getBoundingClientRect().height + "px");
  };
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    fitName();
    requestAnimationFrame(() => requestAnimationFrame(() => { name.classList.add("is-in"); hero.classList.add("is-in"); }));
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start);
  setTimeout(start, 1500);
  let resizeTimer;
  addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(fitName, 120); });

  /* ---------- typed specialization ---------- */
  const typer = $(".typer");
  if (typer) {
    const words = JSON.parse(typer.dataset.words);
    let wi = 0, ci = words[0].length, deleting = true;
    const tick = () => {
      const w = words[wi];
      if (deleting) {
        ci -= 1; typer.textContent = w.slice(0, ci);
        if (ci <= 0) { deleting = false; wi = (wi + 1) % words.length; return setTimeout(tick, 260); }
        return setTimeout(tick, 32);
      }
      const nw = words[wi];
      ci += 1; typer.textContent = nw.slice(0, ci);
      if (ci >= nw.length) { deleting = true; return setTimeout(tick, 2200); }
      return setTimeout(tick, 68);
    };
    setTimeout(tick, 2400);
  }

  /* ---------- reveals ---------- */
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); revealIO.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  $$(".reveal").forEach((el) => revealIO.observe(el));

  /* ---------- terminals type their lines once ---------- */
  const termIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      termIO.unobserve(e.target);
      $$("p:not(.term-head)", e.target).forEach((p, i) => setTimeout(() => p.classList.add("on"), reduce ? 0 : 180 + i * 260));
    });
  }, { threshold: 0.35 });
  $$(".term[data-type]").forEach((t) => termIO.observe(t));

  /* ---------- CoachMind film: plays in view, play button when motion is reduced, sound toggle ---------- */
  const film = $(".film-video");
  if (film) {
    const play = $(".film-play");
    const sound = $(".film-sound");
    const label = $(".film-sound-label");
    let userStarted = false;
    if (reduce) play.hidden = false;
    const tryPlay = () => { const p = film.play(); if (p && p.catch) p.catch(() => { play.hidden = false; }); };
    play.addEventListener("click", () => { userStarted = true; play.hidden = true; tryPlay(); });
    film.addEventListener("click", () => { if (film.paused) { userStarted = true; play.hidden = true; tryPlay(); } else { film.pause(); play.hidden = false; } });
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!reduce || userStarted) tryPlay(); }
      else if (!film.paused) film.pause();
    }, { threshold: 0.35 }).observe(film);
    sound.addEventListener("click", () => {
      const on = film.muted;
      film.muted = !on;
      sound.setAttribute("aria-pressed", String(on));
      label.textContent = on ? "Sound off" : "Sound on";
      if (on && film.paused) { userStarted = true; play.hidden = true; tryPlay(); }
    });
  }

  /* ---------- short clips: autoplay in view, controls when motion is reduced ---------- */
  $$("video.clip").forEach((v) => {
    if (reduce) { v.controls = true; v.preload = "metadata"; return; }
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { const p = v.play(); if (p && p.catch) p.catch(() => { v.controls = true; }); }
      else v.pause();
    }, { threshold: 0.3 }).observe(v);
  });

  /* ---------- YouTube: load the player only on click ---------- */
  $$(".yt").forEach((box) => {
    const btn = $(".yt-play", box);
    btn.addEventListener("click", () => {
      const f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + box.dataset.yt + "?autoplay=1&rel=0";
      f.title = "Smart Farming, Bal des Projets 2025";
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      btn.hidden = true;
      box.appendChild(f);
    });
  });

  /* ---------- stack: pick a technology, see where it was used ---------- */
  const PROJECTS = {
    coachmind: ["CoachMind AI", "#coachmind"],
    freelance: ["Spare-parts app, freelance", "#experience"],
    ige: ["Leave management app, IGE", "#experience"],
    nextwave: ["Food price comparison app, Nextwave", "#experience"],
    farming: ["Smart Farming", "#smart-farming"],
    chic: ["Chic Circle", "#chic-circle"],
    webhook: ["webhook-inbox", "#webhook-inbox"],
    safesql: ["safe-sql-mcp", "#safe-sql-mcp"],
  };
  const result = $(".stack-result");
  const chips = $$(".chips button");
  const show = (btn) => {
    chips.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    const ids = btn.dataset.p.split(/\s+/).filter(Boolean);
    $(".result-name", result).textContent = btn.textContent;
    $(".result-count", result).textContent = ids.length ? ids.length + (ids.length === 1 ? " project" : " projects") : "On my CV";
    const list = $(".result-list", result);
    list.innerHTML = "";
    if (!ids.length) {
      const li = document.createElement("li");
      li.innerHTML = '<span class="is-empty">No public project to show yet</span>';
      list.appendChild(li);
    }
    ids.forEach((id) => {
      const [label, href] = PROJECTS[id];
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = href; a.textContent = label;
      li.appendChild(a); list.appendChild(li);
    });
    result.classList.remove("swap"); void result.offsetWidth; result.classList.add("swap");
  };
  chips.forEach((b) => b.addEventListener("click", () => show(b)));

  /* ---------- local time in Tunis ---------- */
  const clock = $(".clock");
  if (clock) {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Tunis" });
    const t = () => { clock.textContent = fmt.format(new Date()); };
    t(); setInterval(t, 30000);
  }
})();
