document.addEventListener("DOMContentLoaded", () => {
  // Scroll reveal animations from the existing AOS approach.
  if (window.AOS) {
    AOS.init({ duration: 750, offset: 65, once: true, easing: "ease-out-cubic" });
  }

  // Sticky navigation: the navbar is sticky in CSS; add a scrolled visual state.
  const navbar = document.getElementById("navbar-top");
  const backToTop = document.getElementById("btn-back-to-top");
  const onScroll = () => {
    if (navbar) navbar.classList.toggle("is-scrolled", window.scrollY > 24);
    if (backToTop) backToTop.style.display = window.scrollY > 320 ? "grid" : "none";
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  // Close mobile navigation after a section link is selected.
  document.querySelectorAll("#navbarNav .nav-link").forEach(link => {
    link.addEventListener("click", () => {
      const nav = document.getElementById("navbarNav");
      if (nav && nav.classList.contains("show") && window.bootstrap) {
        bootstrap.Collapse.getOrCreateInstance(nav).hide();
      }
    });
  });

  // Highlight the navigation link for the visible section.
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll("#navbarNav .nav-link[href^='#']");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id));
        }
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach(section => observer.observe(section));
  }

  // Demo enquiry form: prepares an email draft instead of silently pretending to submit.
  const form = document.getElementById("project-form");
  if (form) {
    form.addEventListener("submit", event => {
      event.preventDefault();
      const data = new FormData(form);
      const subject = encodeURIComponent("Project enquiry — SPVV Innovations");
      const body = encodeURIComponent(
        `Name: ${data.get("name")}\nEmail: ${data.get("email")}\nService: ${data.get("service")}\n\nProject details:\n${data.get("message")}`
      );
      window.location.href = `mailto:sppvvinnovations@gmail.com?subject=${subject}&body=${body}`;
    });
  }

  // Hero slider: heading stays fixed, photos slide right-to-left, tabs follow the photo.
  const slider = document.querySelector(".hs");
  if (slider) {
    const strip = slider.querySelector(".hs-strip");
    const frames = [...slider.querySelectorAll(".hs-frame:not(.hs-clone)")];
    const tabs = [...slider.querySelectorAll(".hs-tab")];
    const total = frames.length;
    const duration = 4000;
    slider.style.setProperty("--hs-duration", `${duration}ms`);
    let current = 0;
    let pos = 0;
    let timer = null;
    let remaining = duration;
    let startedAt = 0;

    const setPos = (p, animate) => {
      strip.classList.toggle("no-anim", !animate);
      strip.style.transform = `translateX(-${p * 100}%)`;
      pos = p;
    };
    const mark = () => {
      frames.forEach((f, i) => f.classList.toggle("is-active", i === current));
      tabs.forEach((tab, i) => {
        const active = i === current;
        tab.classList.remove("is-active");
        tab.setAttribute("aria-selected", active ? "true" : "false");
        if (active) { void tab.offsetWidth; tab.classList.add("is-active"); }
      });
    };
    const go = index => {
      if (index === current) { restart(); return; }
      if (index === total) {
        // Slide on to the copy of the first photo, then jump back without animation.
        setPos(total, true);
        current = 0;
      } else {
        if (pos === total) { setPos(0, false); void strip.offsetWidth; }
        const target = (index + total) % total;
        if (index < 0) { setPos(total, false); void strip.offsetWidth; }
        current = target;
        setPos(target, true);
      }
      mark();
      restart();
    };
    strip.addEventListener("transitionend", () => { if (pos === total) setPos(0, false); });

    const schedule = ms => {
      clearTimeout(timer);
      startedAt = Date.now();
      remaining = ms;
      timer = setTimeout(() => go(current + 1), ms);
    };
    const restart = () => { slider.classList.remove("is-paused"); schedule(duration); };
    const pause = () => {
      if (slider.classList.contains("is-paused")) return;
      clearTimeout(timer);
      remaining = Math.max(400, remaining - (Date.now() - startedAt));
      slider.classList.add("is-paused");
    };
    const resume = () => {
      if (!slider.classList.contains("is-paused")) return;
      slider.classList.remove("is-paused");
      schedule(remaining);
    };

    tabs.forEach(tab => tab.addEventListener("click", () => go(Number(tab.dataset.index))));
    slider.querySelectorAll(".hs-arrow").forEach(btn => btn.addEventListener("click", () => go(current + Number(btn.dataset.dir))));
    slider.querySelector(".hs-controls").addEventListener("mouseenter", pause);
    slider.querySelector(".hs-controls").addEventListener("mouseleave", resume);
    slider.addEventListener("keydown", event => {
      if (event.key === "ArrowRight") go(current + 1);
      if (event.key === "ArrowLeft") go(current - 1);
    });
    let touchX = null;
    slider.addEventListener("touchstart", event => { touchX = event.touches[0].clientX; }, { passive: true });
    slider.addEventListener("touchend", event => {
      if (touchX === null) return;
      const dx = event.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) go(current + (dx < 0 ? 1 : -1));
      touchX = null;
    });
    document.addEventListener("visibilitychange", () => (document.hidden ? pause() : resume()));
    setPos(0, false);
    mark();
    restart();

    // Load the other photos as soon as the page is ready, so sliding is instant.
    const warm = () => slider.querySelectorAll('img[loading="lazy"]').forEach(img => { img.loading = "eager"; });
    if (document.readyState === "complete") warm(); else window.addEventListener("load", warm, { once: true });
  }

  // Services: soft spotlight that follows the pointer on each card.
  document.querySelectorAll(".sv-card").forEach(card => {
    card.addEventListener("pointermove", event => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - r.left}px`);
      card.style.setProperty("--my", `${event.clientY - r.top}px`);
    });
  });

  const year = document.getElementById("current-year");
  if (year) year.textContent = new Date().getFullYear();
});
