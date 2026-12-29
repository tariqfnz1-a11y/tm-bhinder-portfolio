/* ==========================================================================
   TM Bhinder – AI & Interactive Learning
   Vanilla JavaScript (Zero dependencies, zero tracking, GitHub Pages ready)
   ========================================================================== */

(function () {
  "use strict";

  // Flag JS availability for progressive scroll-reveal enhancement
  document.documentElement.classList.add("js");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ------------------------------------------------------------------------
  // 1. Header Scroll State, Reading Progress & Animated Nav Indicator
  // ------------------------------------------------------------------------
  const header = document.getElementById("site-header");
  const primaryNav = document.getElementById("primary-nav");
  const navIndicator = document.getElementById("nav-indicator");
  const scrollProgress = document.getElementById("scroll-progress");
  const navLinks = Array.from(document.querySelectorAll(".primary-nav .nav-link"));
  let activeNavLink = null;
  let scrollRafPending = false;

  function moveNavIndicator(target) {
    if (!primaryNav || !navIndicator || !target) {
      if (navIndicator) navIndicator.style.opacity = "0";
      return;
    }
    const navRect = primaryNav.getBoundingClientRect();
    const linkRect = target.getBoundingClientRect();
    if (navRect.width === 0 || linkRect.width === 0) return;
    navIndicator.style.width = `${linkRect.width}px`;
    navIndicator.style.transform = `translateX(${linkRect.left - navRect.left}px)`;
    navIndicator.style.opacity = "1";
  }

  function updateHeaderAndProgress() {
    scrollRafPending = false;
    if (header) {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    }
    if (scrollProgress && !prefersReducedMotion) {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      scrollProgress.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
  }

  function onScrollFrame() {
    if (!scrollRafPending) {
      scrollRafPending = true;
      window.requestAnimationFrame(updateHeaderAndProgress);
    }
  }

  window.addEventListener("scroll", onScrollFrame, { passive: true });
  window.addEventListener(
    "resize",
    () => {
      moveNavIndicator(activeNavLink);
      onScrollFrame();
    },
    { passive: true }
  );
  updateHeaderAndProgress();

  navLinks.forEach((link) => {
    link.addEventListener("mouseenter", () => moveNavIndicator(link));
    link.addEventListener("focus", () => moveNavIndicator(link));
  });

  if (primaryNav) {
    primaryNav.addEventListener("mouseleave", () => moveNavIndicator(activeNavLink));
    primaryNav.addEventListener("focusout", (e) => {
      if (!primaryNav.contains(e.relatedTarget)) {
        moveNavIndicator(activeNavLink);
      }
    });
  }

  if ("IntersectionObserver" in window && navLinks.length > 0) {
    const sections = navLinks
      .map((link) => {
        const id = link.getAttribute("href");
        return id && id.startsWith("#") ? document.querySelector(id) : null;
      })
      .filter(Boolean);

    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const activeId = "#" + entry.target.id;
            activeNavLink = navLinks.find((l) => l.getAttribute("href") === activeId) || null;
            navLinks.forEach((link) => {
              link.classList.toggle("is-active", link === activeNavLink);
            });
            moveNavIndicator(activeNavLink);
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );

    sections.forEach((sec) => navObserver.observe(sec));
  }

  // ------------------------------------------------------------------------
  // 2. Mobile Navigation Drawer
  // ------------------------------------------------------------------------
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");

  function setDrawerOpen(isOpen) {
    if (!mobileMenuBtn || !mobileDrawer) return;
    mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
    mobileMenuBtn.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    mobileDrawer.hidden = !isOpen;
  }

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener("click", () => {
      const expanded = mobileMenuBtn.getAttribute("aria-expanded") === "true";
      setDrawerOpen(!expanded);
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });

    window.addEventListener(
      "resize",
      () => {
        if (window.innerWidth > 900) {
          setDrawerOpen(false);
        }
      },
      { passive: true }
    );

    document.addEventListener("click", (e) => {
      if (!mobileDrawer.hidden && header && !header.contains(e.target)) {
        setDrawerOpen(false);
      }
    });
  }

  // ------------------------------------------------------------------------
  // 3. Image Error Resilience (Zero-Broken-Image Policy)
  // ------------------------------------------------------------------------
  document.querySelectorAll(".image-fallback img").forEach((img) => {
    const markBroken = () => {
      const wrapper = img.closest(".image-fallback");
      if (wrapper) wrapper.classList.add("is-broken");
    };
    if (img.complete && img.naturalWidth === 0) {
      markBroken();
    } else {
      img.addEventListener("error", markBroken, { once: true });
    }
  });

  // ------------------------------------------------------------------------
  // 4. Featured Projects Category Filter (with WAI-ARIA Arrow Navigation)
  // ------------------------------------------------------------------------
  const projectFilterBtns = Array.from(document.querySelectorAll("[data-filter]"));
  const projectCards = Array.from(document.querySelectorAll(".project-card"));
  const projectsCount = document.getElementById("projects-count");

  projectFilterBtns.forEach((btn, idx) => {
    btn.addEventListener("keydown", (e) => {
      let nextIdx = -1;
      if (e.key === "ArrowRight") nextIdx = (idx + 1) % projectFilterBtns.length;
      if (e.key === "ArrowLeft") nextIdx = (idx - 1 + projectFilterBtns.length) % projectFilterBtns.length;
      if (e.key === "Home") nextIdx = 0;
      if (e.key === "End") nextIdx = projectFilterBtns.length - 1;
      if (nextIdx >= 0) {
        e.preventDefault();
        projectFilterBtns[nextIdx].focus();
        projectFilterBtns[nextIdx].click();
      }
    });

    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter");
      projectFilterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });

      let visibleCount = 0;
      projectCards.forEach((card) => {
        const category = card.getAttribute("data-category");
        const isHidden = filter !== "all" && category !== filter;
        card.hidden = isHidden;
        if (!isHidden) visibleCount += 1;
      });

      if (projectsCount) {
        projectsCount.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? "project" : "projects"}`;
      }
    });
  });

  // ------------------------------------------------------------------------
  // 5. AI in Education Interactive Showcase (4 Feature Panels + Central SVG)
  // ------------------------------------------------------------------------
  const AI_FEATURES = {
    teaching: {
      label: "01 · AI-Assisted Teaching:",
      note: "Keeping the teacher’s voice and judgment central while streamlining preparation and classroom explanations."
    },
    assessment: {
      label: "02 · AI-Powered Assessment:",
      note: "Supporting fair question design, timely feedback, and thoughtful learning analysis under human review."
    },
    tools: {
      label: "03 · AI Tools for Educators:",
      note: "Exploring practical classroom workflows across ChatGPT, Claude, Google AI Studio, and emerging tools."
    },
    interactive: {
      label: "04 · AI & Interactive Learning:",
      note: "Translating concepts into clear visual experiences, simulations, and browser-based learning labs."
    }
  };

  const aiCards = Array.from(document.querySelectorAll("[data-ai-feature]"));
  const aiArcs = Array.from(document.querySelectorAll("[data-ai-arc]"));
  const aiFocusNote = document.getElementById("ai-focus-note");

  if (aiCards.length > 0 && aiFocusNote) {
    const activateAiFeature = (card) => {
      const key = card.getAttribute("data-ai-feature");
      const data = AI_FEATURES[key];
      if (!data) return;

      aiCards.forEach((c) => {
        const active = c === card;
        c.classList.toggle("is-active", active);
        c.setAttribute("aria-pressed", String(active));
      });

      aiArcs.forEach((arc) => {
        arc.classList.toggle("is-active", arc.getAttribute("data-ai-arc") === key);
      });

      aiFocusNote.style.opacity = "0";
      window.setTimeout(() => {
        aiFocusNote.innerHTML = "";
        const strong = document.createElement("strong");
        strong.textContent = data.label;
        aiFocusNote.appendChild(strong);
        aiFocusNote.appendChild(document.createTextNode(" " + data.note));
        aiFocusNote.style.opacity = "1";
      }, 90);
    };

    aiCards.forEach((card) => {
      card.addEventListener("click", () => activateAiFeature(card));
      card.addEventListener("mouseenter", () => activateAiFeature(card));
      card.addEventListener("focus", () => activateAiFeature(card));
    });
  }

  // ------------------------------------------------------------------------
  // 6. Accessible Expertise Modal
  // ------------------------------------------------------------------------
  const EXPERTISE_DETAILS = {
    "ai-in-education": {
      meta: "Expertise · 01 · AI in Education",
      title: "AI in Education",
      overview:
        "Practical exploration of ChatGPT, Claude, Google AI Studio, and AI-assisted learning focused on keeping students actively thinking rather than passively accepting generated text.",
      points: [
        "Structured prompting strategies that support inquiry, comparison, and reflection.",
        "Classroom evaluation of ChatGPT, Claude, and Google AI Studio workflows.",
        "Responsible use norms balancing curiosity, citation, and academic honesty."
      ]
    },
    "interactive-learning": {
      meta: "Expertise · 02 · Interactive Learning",
      title: "Interactive Learning",
      overview:
        "Designing lightweight, browser-based learning applications, simulations, educational games, and visual explanations built to run reliably across everyday devices.",
      points: [
        "Clean HTML, CSS, and vanilla JavaScript modules with zero login barriers.",
        "Visual step-by-step explanations that make abstract ideas concrete.",
        "Calm interaction pacing designed to protect learner focus."
      ]
    },
    "educational-leadership": {
      meta: "Expertise · 03 · Educational Leadership",
      title: "Educational Leadership",
      overview:
        "Grounded leadership shaped by real responsibilities in school management, academic planning, institutional improvement, and strategic coordination.",
      points: [
        "Academic planning, curriculum implementation, and term-level alignment.",
        "Constructive school administration and transparent parent engagement.",
        "Balanced institutional improvement that prioritizes teachers and students."
      ]
    },
    "teacher-development": {
      meta: "Expertise · 04 · Teacher Development",
      title: "Teacher Development",
      overview:
        "Supporting educators through attentive mentoring, instructional supervision, and practical training focused on everyday classroom realities.",
      points: [
        "Reflective lesson feedback and one-to-one teacher mentoring.",
        "Practical professional development workshops without unnecessary jargon.",
        "Helping faculty adopt new educational technology with confidence."
      ]
    },
    "digital-assessment": {
      meta: "Expertise · 05 · Digital Assessment",
      title: "Digital Assessment",
      overview:
        "Thoughtful approaches to assessment tools, feedback systems, question generation, and AI-assisted evaluation that preserve fairness and human judgment.",
      points: [
        "Formative assessment design and clear, actionable student feedback.",
        "Structured question generation anchored in curriculum learning objectives.",
        "Examination management workflows supported by careful human review."
      ]
    },
    "stem-innovation": {
      meta: "Expertise · 06 · STEM & Educational Innovation",
      title: "STEM & Educational Innovation",
      overview:
        "Exploring mathematics, science, and engineering concepts through interactive experiments and accessible digital learning activities.",
      points: [
        "Visualizing mathematical relationships and scientific processes interactively.",
        "Encouraging hands-on experimentation and conceptual intuition.",
        "Bridging foundational STEM rigor with modern browser-based tools."
      ]
    }
  };

  const modalBackdrop = document.getElementById("modal-backdrop");
  const modalClose = document.getElementById("modal-close");
  const modalMeta = document.getElementById("modal-meta");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  const modalFooter = document.getElementById("modal-footer");
  let lastFocusedEl = null;

  function openModal() {
    if (!modalBackdrop) return;
    lastFocusedEl = document.activeElement;
    modalBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    if (modalClose) modalClose.focus();
  }

  function closeModal() {
    if (!modalBackdrop || modalBackdrop.hidden) return;
    modalBackdrop.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  function renderExpertiseModal(expertiseId) {
    const item = EXPERTISE_DETAILS[expertiseId];
    if (!item || !modalBackdrop || !modalMeta || !modalTitle || !modalBody) return;

    modalMeta.textContent = item.meta;
    modalTitle.textContent = item.title;

    const fragment = document.createDocumentFragment();
    const intro = document.createElement("p");
    intro.className = "modal-paragraph";
    intro.textContent = item.overview;
    fragment.appendChild(intro);

    const heading = document.createElement("h3");
    heading.className = "modal-section-title";
    heading.textContent = "Key Focus Areas";
    fragment.appendChild(heading);

    const list = document.createElement("ul");
    list.className = "modal-list";
    item.points.forEach((pt) => {
      const li = document.createElement("li");
      li.textContent = pt;
      list.appendChild(li);
    });
    fragment.appendChild(list);

    modalBody.innerHTML = "";
    modalBody.appendChild(fragment);
    if (modalFooter) modalFooter.hidden = true;
    openModal();
  }

  document.querySelectorAll("[data-expertise-id]").forEach((btn) => {
    const id = btn.getAttribute("data-expertise-id");
    if (id) {
      btn.addEventListener("click", () => renderExpertiseModal(id));
    }
  });

  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", (event) => {
      if (event.target === modalBackdrop) closeModal();
    });
  }

  // Single unified Escape key handler for modal and mobile drawer
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (modalBackdrop && !modalBackdrop.hidden) {
      closeModal();
    } else if (mobileDrawer && !mobileDrawer.hidden) {
      setDrawerOpen(false);
      if (mobileMenuBtn) mobileMenuBtn.focus();
    }
  });

  // ------------------------------------------------------------------------
  // 7. Interactive Hero Editorial Artwork (Domain Nodes & Subtle Parallax)
  // ------------------------------------------------------------------------
  const HERO_NOTES = {
    education: "Education — Rooted in mentorship, inquiry, and clarity of thought.",
    knowledge: "Knowledge — Connected frameworks that turn information into judgment.",
    technology: "Technology — Purposeful systems crafted to stay quiet and accessible.",
    creativity: "Creativity — Protecting human curiosity, voice, and original synthesis."
  };

  const artContainer = document.getElementById("hero-editorial-art");
  const artNodes = Array.from(document.querySelectorAll("[data-art-node]"));
  const artFigNote = document.getElementById("art-fig-note");

  if (artNodes.length > 0 && artFigNote) {
    const activateNode = (target) => {
      const key = target.getAttribute("data-art-node");
      const note = HERO_NOTES[key];
      if (!note) return;

      artNodes.forEach((node) => node.classList.toggle("is-active", node === target));
      artFigNote.style.opacity = "0";
      window.setTimeout(() => {
        artFigNote.textContent = note;
        artFigNote.style.opacity = "1";
      }, 90);
    };

    artNodes.forEach((node) => {
      node.addEventListener("mouseenter", () => activateNode(node));
      node.addEventListener("click", () => activateNode(node));
      node.addEventListener("focus", () => activateNode(node));
      node.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          activateNode(node);
        }
      });
    });
  }

  if (artContainer && !prefersReducedMotion) {
    const parallaxLayers = Array.from(artContainer.querySelectorAll("[data-parallax]"));
    const heroSection = artContainer.closest(".hero-section");

    if (heroSection && parallaxLayers.length > 0) {
      heroSection.addEventListener("pointermove", (event) => {
        if (event.pointerType !== "mouse") return;
        const rect = heroSection.getBoundingClientRect();
        const relX = (event.clientX - rect.left) / rect.width - 0.5;
        const relY = (event.clientY - rect.top) / rect.height - 0.5;

        parallaxLayers.forEach((layer) => {
          const factor = parseFloat(layer.getAttribute("data-parallax") || "0") * 260;
          const tx = (relX * factor).toFixed(2);
          const ty = (relY * factor).toFixed(2);
          layer.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
        });
      });

      heroSection.addEventListener("pointerleave", () => {
        parallaxLayers.forEach((layer) => {
          layer.style.transform = "translate3d(0, 0, 0)";
        });
      });
    }
  }

  // ------------------------------------------------------------------------
  // 8. Quiet Staggered Scroll Reveal & Current Year
  // ------------------------------------------------------------------------
  const yearSpan = document.getElementById("current-year");
  if (yearSpan) {
    yearSpan.textContent = String(new Date().getFullYear());
  }

  const revealNodes = Array.from(document.querySelectorAll(".reveal"));

  if (!prefersReducedMotion) {
    document.querySelectorAll(".expertise-grid, .projects-grid").forEach((grid) => {
      const items = Array.from(grid.querySelectorAll(".reveal"));
      items.forEach((item, index) => {
        const delay = (index % 3) * 70;
        item.style.setProperty("--reveal-delay", `${delay}ms`);
      });
    });
  }

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealNodes.forEach((node) => node.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    revealNodes.forEach((node) => revealObserver.observe(node));
  }
})();
