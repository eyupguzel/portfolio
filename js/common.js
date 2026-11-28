// Shared helpers used by every page.
(function () {
  const root = document.documentElement;
  try {
    const saved = localStorage.getItem("theme");
    if (saved) root.dataset.theme = saved;
  } catch (e) {}

  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // Cover image or generated gradient placeholder
  // With `icon` (e.g. a mobile game icon) the placeholder shows the icon above the label.
  // .mp4/.webm files behave like GIFs (autoplay, loop, muted) but are ~10× smaller.
  const isVideo = (src) => /\.(mp4|webm)(\?.*)?$/i.test(src || "");

  function mediaHTML(src, accent, label, icon) {
    if (src && isVideo(src)) return `<video class="clip" src="${esc(src)}" muted loop playsinline preload="metadata" aria-label="${esc(label)}"></video>`;
    if (src) return `<img src="${esc(src)}" alt="" loading="lazy">`;
    if (icon) return `<div class="placeholder placeholder--icon" style="--accent:${esc(accent)}"><img src="${esc(icon)}" alt="" loading="lazy"><span>${esc(label)}</span></div>`;
    return `<div class="placeholder" style="--accent:${esc(accent)}"><span>${esc(label)}</span></div>`;
  }

  // "Recommended" pill: marks the projects a reviewer should open first
  function recBadge(extra = "") {
    return `<span class="rec${extra}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/></svg>Recommended</span>`;
  }

  function cardHTML(p) {
    const video = p.preview ? `<video src="${esc(p.preview)}" muted loop playsinline preload="none"></video>` : "";
    return `
      <a class="card${p.recommended ? " card--rec" : ""}" id="p-${esc(p.slug)}" href="project.html?p=${encodeURIComponent(p.slug)}">
        <div class="card__media">${mediaHTML(p.cover, p.accent, p.title, p.icon)}${video}${p.recommended ? recBadge() : ""}</div>
        <div class="card__body">
          <div class="card__meta mono">${esc(p.role)} · ${esc(p.year)}</div>
          <h3 class="card__title">${esc(p.title)}</h3>
          <p class="card__summary">${esc(p.summary)}</p>
          <ul class="tags">${p.tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
        </div>
      </a>`;
  }

  function renderCards(container, projects) {
    container.innerHTML = projects.map(cardHTML).join("");
    container.querySelectorAll(".card").forEach((card) => {
      const v = card.querySelector("video");
      if (!v) return;
      card.addEventListener("mouseenter", () => { v.play().catch(() => {}); });
      card.addEventListener("mouseleave", () => { v.pause(); v.currentTime = 0; });
    });
  }

  // ---------- Theme switch animation ----------
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // Pixel rows → SVG rects (o = fur, e = eye)
  const pix = (rows) => rows.flatMap((row, y) => [...row].map((c, x) => c === "." ? "" :
    `<rect x="${x}" y="${y}" width="1.02" height="1.02" class="${c === "e" ? "cat__eye" : "cat__fur"}"/>`)).join("");
  const at = (y, ...rows) => Array(y).fill(".").concat(rows);   // rows starting at line y

  // A kitten (14×6) lying on top of the toggle, head up, facing left. It taps the button with a paw
  // when clicked and flicks its tail now and then.
  const KITTEN = `<span class="kit" aria-hidden="true"><svg viewBox="0 0 14 6" shape-rendering="crispEdges">${pix([
    "..o..o........",
    "..oooo........",
    ".oeooo........",
    ".oooooooooo...",
    "..oooooooooo..",
    "...ooooooooo.."
  ])}<g class="kit__rest">${pix(at(5, "oo"))}</g>
    <g class="kit__paw">${pix(at(3, "o", "o"))}</g>
    <g class="kit__tail-a">${pix(at(5, "............oo"))}</g>
    <g class="kit__tail-b">${pix(at(2, ".............o", ".............o", "............o"))}</g>
  </svg></span>`;

  const SUN = `<svg class="theme-toggle__sun" viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="4.2" fill="currentColor"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
  const MOON = `<svg class="theme-toggle__moon" viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9Z"/></svg>`;
  const isDarkNow = () => root.dataset.theme
    ? root.dataset.theme === "dark"
    : matchMedia("(prefers-color-scheme: dark)").matches;

  // A handful of pixel stars that twinkle once and fade
  function twinkle() {
    const sky = document.createElement("div");
    sky.className = "twinkle";
    sky.setAttribute("aria-hidden", "true");
    const n = innerWidth < 600 ? 9 : 16;
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span");
      s.style.cssText = `left:${4 + Math.random() * 92}%;top:${6 + Math.random() * 70}%;animation-delay:${(Math.random() * 0.7).toFixed(2)}s;--s:${(0.7 + Math.random() * 0.8).toFixed(2)}`;
      if (i % 3 === 0) s.className = "is-warm";
      sky.appendChild(s);
    }
    document.body.appendChild(sky);
    setTimeout(() => sky.remove(), 2600);
  }

  document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.getElementById("themeToggle");
    if (toggle) {
      // Sun (day) or moon (night) in a round window, plus the kitten sitting on top
      toggle.innerHTML = `<span class="theme-toggle__sky" aria-hidden="true">${SUN}${MOON}</span>${KITTEN}`;
      const syncIcon = () => toggle.classList.toggle("is-night", isDarkNow());
      syncIcon();
      requestAnimationFrame(() => requestAnimationFrame(() => toggle.classList.add("is-ready")));   // no icon animation on load
      matchMedia("(prefers-color-scheme: dark)").addEventListener("change", syncIcon);

      let busy = false;
      toggle.addEventListener("click", async () => {
        if (busy) return;
        const toDark = !isDarkNow();
        const apply = () => {
          root.dataset.theme = toDark ? "dark" : "light";
          try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
        };
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) { apply(); syncIcon(); return; }

        busy = true;
        // 1. The kitten lifts a paw and presses the button
        toggle.classList.remove("is-tapping");
        void toggle.offsetWidth;
        toggle.classList.add("is-tapping");
        await wait(260);
        toggle.classList.add("is-pressed");
        setTimeout(() => toggle.classList.remove("is-pressed"), 150);

        // 2. The sun sinks and the moon rises (or the reverse), while the new theme
        //    spreads out in a circle from the button
        toggle.classList.toggle("is-night", toDark);
        if (document.startViewTransition) {
          const r = toggle.getBoundingClientRect();
          const x = r.left + r.width / 2, y = r.top + r.height / 2;
          const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
          const vt = document.startViewTransition(apply);
          vt.ready.then(() => root.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
            { duration: 650, easing: "cubic-bezier(.4, 0, .2, 1)", pseudoElement: "::view-transition-new(root)" }
          )).catch(() => {});
          await vt.finished.catch(() => {});
        } else {
          root.classList.add("theme-anim");
          apply();
          await wait(450);
          root.classList.remove("theme-anim");
        }

        // 3. Night brings out a few twinkling stars
        if (toDark) twinkle();
        toggle.classList.remove("is-tapping");
        busy = false;
      });
    }
    const year = document.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();
  });

  // Play looping clips only while they are on screen (saves battery and data).
  // Pages call this after rendering their content.
  function autoplayClips(root) {
    const clips = (root || document).querySelectorAll("video.clip");
    if (!clips.length) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!("IntersectionObserver" in window) || reduce) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { if (!e.target.dataset.userPaused) e.target.play().catch(() => {}); }
        else e.target.pause();
      });
    }, { threshold: 0.25 });
    clips.forEach((v) => io.observe(v));
  }

  window.Site = { esc, mediaHTML, renderCards, isVideo, autoplayClips, recBadge };
})();
