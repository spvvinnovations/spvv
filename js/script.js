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

  // Hero slider: auto-plays through each solution, pauses on hover, supports tabs, arrows, keys and swipe.
  const slider = document.querySelector(".hs");
  if (slider) {
    const slides = [...slider.querySelectorAll(".hs-slide")];
    const tabs = [...slider.querySelectorAll(".hs-tab")];
    const duration = 4000;
    slider.style.setProperty("--hs-duration", `${duration}ms`);
    let current = 0;
    let timer = null;
    let remaining = duration;
    let startedAt = 0;

    const show = index => {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        const active = i === current;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", active ? "false" : "true");
      });
      tabs.forEach((tab, i) => {
        const active = i === current;
        tab.classList.remove("is-active");
        tab.setAttribute("aria-selected", active ? "true" : "false");
        if (active) { void tab.offsetWidth; tab.classList.add("is-active"); }
      });
      restart();
    };
    const schedule = ms => {
      clearTimeout(timer);
      startedAt = Date.now();
      remaining = ms;
      timer = setTimeout(() => show(current + 1), ms);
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

    tabs.forEach(tab => tab.addEventListener("click", () => show(Number(tab.dataset.index))));
    slider.querySelectorAll(".hs-arrow").forEach(btn => btn.addEventListener("click", () => show(current + Number(btn.dataset.dir))));
    slider.addEventListener("mouseenter", pause);
    slider.addEventListener("mouseleave", resume);
    slider.addEventListener("keydown", event => {
      if (event.key === "ArrowRight") show(current + 1);
      if (event.key === "ArrowLeft") show(current - 1);
    });
    let touchX = null;
    slider.addEventListener("touchstart", event => { touchX = event.touches[0].clientX; }, { passive: true });
    slider.addEventListener("touchend", event => {
      if (touchX === null) return;
      const dx = event.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
      touchX = null;
    });
    document.addEventListener("visibilitychange", () => (document.hidden ? pause() : resume()));
    show(0);

    // Load the other slides' photos as soon as the page is ready, so switching is instant.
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
