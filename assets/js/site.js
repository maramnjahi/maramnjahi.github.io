/* Maram Njahi — portfolio interactions.
   Every "from" state is set here, so the page reads fine without JS or without the CDN. */
(() => {
  const html = document.documentElement;
  const forceMotion = /[?&]motion=full/.test(location.search);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches && !forceMotion;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  if (reduce) html.classList.add("reduce");
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduce && typeof window.Lenis !== "undefined") {
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    if (hasGsap) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  const scrollToTarget = (target) => {
    if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.4 });
    else (typeof target === "string" ? $(target) : target)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  };
  $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    if (id.length < 2 || !$(id)) return;
    e.preventDefault();
    closeMenu();
    scrollToTarget(id === "#top" ? 0 : id);
    history.replaceState(null, "", id);
  }));

  /* ---------- menu ---------- */
  const burger = $(".burger");
  const overlay = $("#overlay");
  function openMenu() {
    overlay.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => overlay.classList.add("is-open")));
    burger.setAttribute("aria-expanded", "true");
    burger.setAttribute("aria-label", "Close menu");
    lenis?.stop();
    document.body.style.overflow = "hidden";
  }
  function closeMenu() {
    if (!overlay || overlay.hidden) return;
    overlay.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Open menu");
    lenis?.start();
    document.body.style.overflow = "";
    setTimeout(() => { if (!overlay.classList.contains("is-open")) overlay.hidden = true; }, reduce ? 0 : 900);
  }
  burger?.addEventListener("click", () => (burger.getAttribute("aria-expanded") === "true" ? closeMenu() : openMenu()));
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

  /* ---------- island hides on scroll down, returns on scroll up ---------- */
  const island = $(".island");
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    island.classList.toggle("is-hidden", y > 400 && y > lastY + 4);
    if (y < lastY - 4 || y < 400) island.classList.remove("is-hidden");
    lastY = y;
  };
  if (lenis) lenis.on("scroll", onScroll); else addEventListener("scroll", onScroll, { passive: true });

  /* active link */
  const links = $$(".island-links a");
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === "#" + en.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  ["about", "work", "stack", "experience"].forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });

  /* ---------- cursor ---------- */
  const cursor = $(".cursor");
  if (fine && cursor && !reduce) {
    const label = $(".cursor-label", cursor);
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; cursor.classList.add("is-on"); }, { passive: true });
    document.addEventListener("pointerleave", () => cursor.classList.remove("is-on"));
    const loop = () => { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; cursor.style.transform = `translate3d(${cx}px,${cy}px,0)`; requestAnimationFrame(loop); };
    loop();
    $$("[data-cursor]").forEach((el) => {
      el.addEventListener("pointerenter", () => { label.textContent = el.dataset.cursor; cursor.classList.add("is-big"); });
      el.addEventListener("pointerleave", () => cursor.classList.remove("is-big"));
    });
    $$("a:not([data-cursor]), button").forEach((el) => {
      el.addEventListener("pointerenter", () => cursor.classList.add("is-link"));
      el.addEventListener("pointerleave", () => cursor.classList.remove("is-link"));
    });
  }

  /* ---------- magnetic buttons ---------- */
  if (fine && !reduce) {
    $$(".magnetic").forEach((el) => {
      const strength = el.classList.contains("contact-orb") ? 0.35 : 0.18;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * strength}px, ${(e.clientY - r.top - r.height / 2) * strength}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  /* ---------- stack explorer ---------- */
  const NAMES = {
    coachmind: "CoachMind AI", freelance: "Spare-parts app, freelance", ige: "Leave management app, IGE",
    nextwave: "Food price comparison, Nextwave", farming: "Smart Farming", chic: "Chic Circle",
    webhook: "webhook-inbox", safesql: "safe-sql-mcp",
  };
  const chips = $$(".chips button");
  const rName = $(".result-name"), rCount = $(".result-count"), rList = $(".result-list");
  const selectChip = (btn) => {
    chips.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    const ids = btn.dataset.p.split(" ").filter(Boolean);
    rName.textContent = btn.textContent;
    rCount.textContent = ids.length === 0 ? "On my CV" : ids.length === 1 ? "1 project" : `${ids.length} projects`;
    rList.innerHTML = "";
    (ids.length ? ids : [null]).forEach((id, i) => {
      const li = document.createElement("li");
      li.textContent = id ? NAMES[id] : "No public project to show yet";
      rList.appendChild(li);
      if (hasGsap && !reduce) gsap.fromTo(li, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, delay: i * 0.04, ease: "expo.out" });
    });
    if (hasGsap && !reduce) gsap.fromTo(rName, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: "expo.out" });
  };
  chips.forEach((b) => {
    if (!b.hasAttribute("aria-pressed")) b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => selectChip(b));
  });

  /* ---------- Tunis clock ---------- */
  const clock = $(".clock");
  const tick = () => {
    clock.textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Tunis" }).format(new Date());
  };
  if (clock) { tick(); setInterval(tick, 30000); }

  /* ---------- hero: the specialty types itself ---------- */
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
    setTimeout(tick, 2200);
  }


  /* ---------- clips play only while on screen ---------- */
  const clipIO = new IntersectionObserver((entries) => entries.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting) {
      if (v.preload === "none") v.preload = "auto";
      if (!reduce) v.play().catch(() => {});
    } else v.pause();
  }), { threshold: 0.3 });
  $$("video.clip").forEach((v) => {
    clipIO.observe(v);
    v.addEventListener("click", () => (v.paused ? v.play().catch(() => {}) : v.pause()));
  });

  /* ---------- CoachMind film ---------- */
  const film = $(".film-video"), soundBtn = $(".film-sound");
  if (film) {
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { if (!reduce || !film.muted) film.play().catch(() => {}); } else film.pause();
    }, { threshold: 0.35 }).observe(film);
    soundBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      film.muted = !film.muted;
      if (!film.muted) { film.currentTime = film.currentTime || 0; film.play().catch(() => {}); }
      soundBtn.setAttribute("aria-pressed", String(!film.muted));
      $(".film-sound-label", soundBtn).textContent = film.muted ? "Sound on" : "Sound off";
    });
    film.addEventListener("click", () => (film.paused ? film.play().catch(() => {}) : film.pause()));
  }

  /* ---------- YouTube loads only after a click ---------- */
  $$(".yt").forEach((box) => box.addEventListener("click", () => {
    if (box.querySelector("iframe")) return;
    const f = document.createElement("iframe");
    f.src = `https://www.youtube-nocookie.com/embed/${box.dataset.yt}?autoplay=1&rel=0`;
    f.title = "Smart Farming project video";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    box.appendChild(f);
    const btn = box.querySelector(".yt-play");
    if (btn) btn.hidden = true;
  }));

  /* ---------- no GSAP: finish here ---------- */
  const finishLoader = () => { html.classList.remove("loading"); try { sessionStorage.setItem("mn-seen", "1"); } catch (e) {} };
  if (!hasGsap) { finishLoader(); return; }

  /* reduced motion: no smooth scroll, no parallax, no pinning; content still fades in gently */
  if (reduce) {
    finishLoader();
    const soft = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      gsap.to(en.target, { opacity: 1, duration: 0.8, ease: "power1.out" });
      soft.unobserve(en.target);
    }), { rootMargin: "0px 0px -10% 0px" });
    $$(".section-head, .about-photo, .about-text, .film, .pcard, .exp-row, .bento-cell, .contact-inner").forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight) { el.style.opacity = "0"; soft.observe(el); }
    });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  const EASE = "expo.out";

  /* hero intro, played after the loader */
  const heroIntro = () => {
    const tl = gsap.timeline({ defaults: { ease: EASE } });
    tl.from(".hero-title .line > span", { yPercent: 110, rotate: 2, duration: 1.4, stagger: 0.09 })
      .from(".portrait-shell", { clipPath: "inset(100% 0 0 0 round 2.5rem)", duration: 1.6, ease: "expo.inOut" }, 0)
      .from(".portrait-core img", { scale: 1.35, duration: 2, ease: "expo.out" }, 0.2)
      .from("[data-hero]", { y: 30, opacity: 0, duration: 1.1, stagger: 0.08 }, 0.35)
      .from(".portrait-tag", { scale: 0.4, rotate: -25, opacity: 0, duration: 1.1, ease: "back.out(1.6)" }, 0.9)
      .from(".island", { y: -80, opacity: 0, duration: 1.1, clearProps: "transform,opacity" }, 0.5)
      .from(".ribbon", { opacity: 0, duration: 1 }, 0.8);
  };

  const loader = $(".loader");
  if (html.classList.contains("loading") && loader) {
    loader.style.animation = "none";
    const words = $$(".loader-words span", loader);
    const tl = gsap.timeline({ onComplete: () => { finishLoader(); } });
    words.forEach((w, i) => {
      if (i === 0) return;
      tl.set(words[i - 1], { opacity: 0 }, `+=${i === words.length - 1 ? 0.14 : 0.11}`).set(w, { opacity: 1 });
    });
    tl.to(loader, { yPercent: -100, duration: 0.8, ease: "expo.inOut" }, "+=0.3");
    tl.add(heroIntro, "-=0.45");
  } else {
    finishLoader();
    heroIntro();
  }

  /* portrait parallax */
  gsap.to(".portrait-core img", { yPercent: -10, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".hero-copy", { yPercent: -14, opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  /* section titles: lines rise */
  $$("[data-split]").forEach((el) => {
    if (el.classList.contains("hero-title")) return;
    gsap.from($$(".line > span", el), {
      yPercent: 110, rotate: 1.5, duration: 1.3, stagger: 0.1, ease: EASE,
      scrollTrigger: { trigger: el, start: "top 85%" },
    });
  });

  /* about: the photo stack lands, then the text */
  gsap.from(".about-photo", { y: 70, opacity: 0, duration: 1.4, ease: EASE, scrollTrigger: { trigger: ".about", start: "top 70%" } });
  gsap.from(".about-hello, .about-lead, .about-actions", { y: 30, opacity: 0, duration: 1.1, stagger: 0.1, ease: EASE, scrollTrigger: { trigger: ".about-text", start: "top 75%" } });

  const mm = gsap.matchMedia();

  /* CoachMind film opens from a framed card to the full width */
  mm.add("(min-width: 768px)", () => {
    gsap.fromTo(".film-frame", { scale: 0.7, rotate: -2, borderRadius: "3rem" }, {
      scale: 1, rotate: 0, borderRadius: "1.2rem", ease: "none",
      scrollTrigger: { trigger: ".film", start: "top 95%", end: "center 55%", scrub: 0.6 },
    });
    gsap.from(".cm-title", { yPercent: 30, opacity: 0, duration: 1.4, ease: EASE, scrollTrigger: { trigger: ".cm", start: "top 70%" } });

    /* stacked cards shrink as the next one covers them */
    const cards = $$(".pcard");
    cards.forEach((card, i) => {
      if (i === cards.length - 1) return;
      gsap.to($(".pcard-core", card), {
        scale: 0.92, opacity: 0.55, ease: "none",
        scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: "top 6.5rem", scrub: true },
      });
    });
  });

  /* terminal lines appear one by one */
  $$("[data-type]").forEach((term) => {
    gsap.from($$("p:not(.term-head)", term), {
      opacity: 0, x: -10, duration: 0.5, stagger: 0.18, ease: "power2.out",
      scrollTrigger: { trigger: term, start: "top 75%" },
    });
  });

  /* experience rows */
  $$(".exp-row").forEach((row) => {
    gsap.from(row, { y: 40, opacity: 0, duration: 1.1, ease: EASE, scrollTrigger: { trigger: row, start: "top 90%" } });
  });

  /* bento cells */
  gsap.from(".bento-cell", { y: 50, opacity: 0, duration: 1.1, stagger: 0.06, ease: EASE, scrollTrigger: { trigger: ".bento", start: "top 80%" } });

  /* contact curve flattens as it arrives */
  gsap.fromTo(".contact", { "--curve": 1 }, { "--curve": 0, ease: "none", scrollTrigger: { trigger: ".contact", start: "top bottom", end: "top 30%", scrub: true } });
  gsap.from(".contact-orb", { scale: 0, rotate: -90, duration: 1.4, ease: "back.out(1.4)", scrollTrigger: { trigger: ".contact", start: "top 55%" } });

  addEventListener("load", () => ScrollTrigger.refresh());
})();
