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

  function cardHTML(p) {
    const video = p.preview ? `<video src="${esc(p.preview)}" muted loop playsinline preload="none"></video>` : "";
    return `
      <a class="card" href="project.html?p=${encodeURIComponent(p.slug)}">
        <div class="card__media">${mediaHTML(p.cover, p.accent, p.title, p.icon)}${video}</div>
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

  document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.getElementById("themeToggle");
    if (toggle) toggle.addEventListener("click", () => {
      const isDark = root.dataset.theme
        ? root.dataset.theme === "dark"
        : matchMedia("(prefers-color-scheme: dark)").matches;
      root.dataset.theme = isDark ? "light" : "dark";
      try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
    });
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
        if (e.isIntersecting) e.target.play().catch(() => {});
        else e.target.pause();
      });
    }, { threshold: 0.25 });
    clips.forEach((v) => io.observe(v));
  }

  window.Site = { esc, mediaHTML, renderCards, isVideo, autoplayClips };
})();
