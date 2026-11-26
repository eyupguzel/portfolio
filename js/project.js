// Project detail page: project.html?p=<slug>
// Every section is optional and rendered only when its data exists.
(function () {
  const { esc, mediaHTML } = Site;
  const el = document.getElementById("project");
  const slug = new URLSearchParams(location.search).get("p");
  const list = window.PROJECTS;
  const i = list.findIndex((p) => p.slug === slug);

  if (i === -1) {
    el.innerHTML = `
      <section class="container notfound">
        <h1>Project not found</h1>
        <p>That project doesn't exist (yet).</p>
        <a class="btn btn--primary" href="projects.html">See all projects</a>
      </section>`;
    return;
  }

  const p = list[i];
  const d = p.details || {};
  document.title = `${p.title} — Eyüp Sultan Güzel`;
  document.documentElement.style.setProperty("--accent", p.accent);
  const portrait = d.galleryLayout === "portrait";

  // ---------- Small building blocks ----------
  const codeBlock = (c) => `
    <div class="code">
      <div class="code__head mono"><span>${esc(c.lang)}</span><button class="code__copy" type="button">Copy</button></div>
      <pre><code>${esc(c.snippet)}</code></pre>
    </div>`;

  // Technical detail hidden behind a toggle so non-engineers aren't overwhelmed
  const hood = (c) => c ? `
    <details class="hood">
      <summary><span class="mono">&lt;/&gt;</span> Under the hood <em>for engineers</em></summary>
      ${c.caption ? `<p>${esc(c.caption)}</p>` : ""}
      ${c.snippet ? codeBlock(c) : ""}
    </details>` : "";

  function heroMedia() {
    if (d.video && /\.(mp4|webm)$/i.test(d.video))
      return `<video src="${esc(d.video)}" controls playsinline poster="${esc(p.cover || "")}"></video>`;
    if (d.video)
      return `<iframe src="https://www.youtube-nocookie.com/embed/${esc(d.video)}" title="${esc(p.title)} trailer"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    const shots = () => `<div class="placeholder hero-shots" style="--accent:${esc(p.accent)}">
        ${d.heroShots.map((s) => `<img src="${esc(s)}" alt="" loading="lazy">`).join("")}</div>`;
    // Several portrait gameplay videos side by side; screenshots are the fallback
    if (d.heroVideos && d.heroVideos.length)
      return `<div class="placeholder hero-shots hero-videos" style="--accent:${esc(p.accent)}">
        ${d.heroVideos.map((v, n) => `
          <button type="button" class="hero-video" data-index="${n}" aria-label="Play gameplay video ${n + 1} with sound">
            <video class="clip" src="${esc(v.src)}" muted loop playsinline preload="metadata"></video>
            <span class="hero-video__sound mono">🔊 Tap for sound</span>
          </button>`).join("")}
        <template id="heroFallback">${d.heroShots ? shots() : ""}</template></div>`;
    if (d.heroShots && d.heroShots.length) return shots();
    return mediaHTML(p.cover, p.accent, p.title, p.icon);
  }

  // ---------- Section renderers ----------
  const R = {};

  R.glance = (g) => `
    <div class="glance">
      <p class="glance__pitch">${esc(g.pitch)}</p>
      <div class="glance__points">${g.points.map((x) =>
        `<div><strong>${esc(x.value)}</strong><span>${esc(x.label)}</span></div>`).join("")}</div>
    </div>`;

  R.obstacles = (o) => {
    const media = (it) => {
      // Mini board (e.g. grass spreading to its neighbours)
      if (!it.clip && it.vfx && it.vfx.kind === "spread") {
        const b = it.vfx.board;
        const cellsHTML = b.map((row) => row.map((v) => `
          <div class="mini__cell">
            ${v && v !== "grass" ? `<img class="mini__block" src="${esc(v)}" alt="">` : ""}
            <img class="mini__grass is-gone" src="${esc(it.vfx.light)}" alt="">
          </div>`).join("")).join("");
        return `<div class="ob__media ob__media--board">
          <div class="mini" style="--n:${b.length}">${cellsHTML}</div>
          <span class="ob__play mono"><span class="when-hover">▶ Hover to clear</span><span class="when-touch">Tap to clear</span></span></div>`;
      }
      const first = it.frames ? it.frames[0] : it.img;
      const top = `<img class="ob__top" src="${esc(first)}" alt="">`;
      // Optional gameplay clip (gif/mp4) that fades in over the sprite on hover
      const clip = it.clip
        ? (Site.isVideo(it.clip)
            ? `<video class="ob__clip" src="${esc(it.clip)}" muted loop playsinline preload="none"></video>`
            : `<img class="ob__clip" data-src="${esc(it.clip)}" alt="">`)
        : "";
      return `<div class="ob__media${it.overlay ? " ob__media--overlay" : ""}">
        ${it.base ? `<img class="ob__base" src="${esc(it.base)}" alt="">` : ""}${top}${clip}
        ${it.clip ? `<span class="ob__play mono">▶ Hover to play</span>` : ""}
        ${!it.clip && it.vfx ? `<span class="ob__play mono"><span class="when-hover">▶ Hover to break</span><span class="when-touch">Tap to break</span></span>` : ""}</div>`;
    };
    const cards = o.items.map((it, n) => `
      <article class="ob${it.clip ? " ob--clip" : it.vfx ? " ob--vfx" : ""}" tabindex="0" data-i="${n}"
        data-frames='${esc(JSON.stringify(it.frames || (it.alt ? [it.img, it.alt] : [])))}'>
        ${media(it)}
        <div class="ob__body">
          <div class="ob__head"><h3>${esc(it.name)}</h3>${it.unlock ? `<span class="badge mono">Level ${it.unlock}+</span>` : ""}</div>
          <p>${esc(it.desc)}</p>
        </div>
      </article>`).join("");

    const e = o.engine;
    const engine = e ? `
      <div class="engine">
        <div class="engine__text">
          <h3>${esc(e.title)}</h3>
          <p>${esc(e.body)}</p>
        </div>
        <div class="engine__diagram">
          <div class="engine__core"><span class="mono">1 behaviour</span><strong>${esc(e.recipe)}</strong></div>
          <div class="engine__arrow" aria-hidden="true"></div>
          <ul class="engine__rows">${e.rows.map((r) => `
            <li>
              <img src="${esc(r.img)}" alt="">
              <div><strong>${esc(r.name)}</strong><span class="mono">hits: ${esc(r.hits)} · ${esc(r.mode)}</span></div>
            </li>`).join("")}</ul>
        </div>
      </div>` : "";

    return `${o.intro ? `<p>${esc(o.intro)}</p>` : ""}
      <div class="obstacles">${cards}</div>${engine}${hood(o.code)}`;
  };

  R.progression = (g) => `
    ${g.intro ? `<p>${esc(g.intro)}</p>` : ""}
    <div class="prog">
      ${g.ranges.map((r) => `
        <div class="prog__seg" style="flex:${r.to - r.from + 1}">
          <img src="${esc(r.img)}" alt="">
          <strong>${esc(r.label)}</strong>
          <span class="mono">${r.from}–${r.to}</span>
        </div>`).join("")}
    </div>
    <div class="prog__scale mono"><span>Level 1</span><span>Level ${g.total}</span></div>
    ${g.note ? `<p class="small">${esc(g.note)}</p>` : ""}`;

  R.difficulty = (g) => {
    const shape = (s) => {
      const w = Math.max(...s.cells.map((c) => c[0])) + 1;
      const h = Math.max(...s.cells.map((c) => c[1])) + 1;
      const rects = s.cells.map(([x, y]) => `<rect x="${x * 10 + .5}" y="${(h - 1 - y) * 10 + .5}" width="9" height="9" rx="2"/>`).join("");
      return `<figure class="shape" data-score="${s.score}">
        <svg viewBox="0 0 ${w * 10} ${h * 10}" style="width:${w * 14}px">${rects}</svg>
        <figcaption>${esc(s.name)}</figcaption></figure>`;
    };
    return `${g.intro ? `<p>${esc(g.intro)}</p>` : ""}
      <div class="demo">
        <div class="demo__controls">
          <label for="stress" class="mono">Board stress</label>
          <input type="range" id="stress" min="0" max="100" value="0">
          <div class="demo__readout"><strong id="stressLabel">Relaxed</strong><span class="mono" id="stressValue">0 / 100</span></div>
        </div>
        <div class="demo__meter"><span id="stressBar"></span></div>
        <div class="shapes" id="shapes">${g.shapes.map(shape).join("")}</div>
        <p class="small mono" id="shapesCount"></p>
      </div>
      ${hood(g.code)}`;
  };

  R.highlights = (hs) => hs.map((h) => `
    <article class="highlight">
      <h3>${esc(h.title)}</h3>
      <p>${esc(h.body)}</p>
      ${h.image ? `<figure class="highlight__img">${mediaHTML(h.image, p.accent, "")}</figure>` : ""}
      ${h.code ? hood(h.code.snippet ? h.code : { snippet: h.code }) : ""}
    </article>`).join("");

  R.metrics = (m) => `
    ${m.intro ? `<p>${esc(m.intro)}</p>` : ""}
    <div class="metrics">${m.items.map((x) => `
      <div class="metric">
        <strong>${esc(x.value)}</strong>
        <span class="metric__label">${esc(x.label)}</span>
        <span class="metric__explain">${esc(x.explain)}</span>
      </div>`).join("")}</div>
    ${m.takeaways ? `<h3 class="subhead">What it told me</h3><ul class="checklist">${m.takeaways.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
    ${m.next ? `<h3 class="subhead">What I'd do next</h3><ol class="learnings">${m.next.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>` : ""}`;

  R.milestones = (ms) => `
    <ol class="milestones">${ms.map((m) => `
      <li><span class="mono">${esc(m.date)}</span><p>${esc(m.title)}</p></li>`).join("")}</ol>`;

  R.gallery = (gs) => `<div class="gallery${portrait ? " gallery--portrait" : ""}">${gs.map((g, n) => `
    <figure class="gallery__item">
      <button type="button" class="gallery__btn" data-index="${n}" aria-label="Open image ${n + 1}${g.caption ? ": " + esc(g.caption) : ""}">
        ${mediaHTML(g.src, p.accent, g.caption ? "" : p.title)}
      </button>
      ${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ""}
    </figure>`).join("")}</div>`;

  R.challenges = (cs) => `<div class="challenges">${cs.map((c) => `
    <div class="challenge">
      <div><span class="label mono">Problem</span><p>${esc(c.problem)}</p></div>
      <div><span class="label mono label--accent">Solution</span><p>${esc(c.solution)}</p></div>
      ${c.tech ? `<details class="hood hood--inline"><summary><span class="mono">&lt;/&gt;</span> Technical detail</summary><p>${esc(c.tech)}</p></details>` : ""}
    </div>`).join("")}</div>`;

  R.contributions = (cs) => `<ul class="checklist">${cs.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>`;
  R.learnings = (ls) => `<ol class="learnings">${ls.map((l) => `<li>${esc(l)}</li>`).join("")}</ol>`;
  R.overview = (ps) => ps.map((t) => `<p>${esc(t)}</p>`).join("");
  R.stack = (s) => `<ul class="tags tags--lg">${s.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
  R.credits = (cs) => `<ul class="credits">${cs.map((c) =>
    `<li>${esc(c.label)}: ${c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.name)}</a>` : esc(c.name)}</li>`).join("")}</ul>`;

  // Order of sections on the page: [data key, menu title]
  const ORDER = [
    ["glance", "At a Glance"],
    ["overview", "Overview"],
    ["contributions", "My Contributions"],
    ["obstacles", "Obstacles"],
    ["progression", "100-Level Journey"],
    ["difficulty", "Adaptive Difficulty"],
    ["highlights", "More Highlights"],
    ["metrics", "Market Test"],
    ["milestones", "Two Months, Step by Step"],
    ["gallery", "Gallery"],
    ["challenges", "Problems I Solved"],
    ["learnings", "What I Learned"],
    ["stack", "Tools & Tech"],
    ["credits", "Credits"]
  ];
  const sections = ORDER
    .filter(([k]) => d[k] && (!Array.isArray(d[k]) || d[k].length))
    .map(([k, title]) => ({ id: k, title, html: R[k](d[k]) }));

  // ---------- Facts, links, pager ----------
  const facts = [
    ["Role", p.role], ["Team", p.team], ["Duration", d.duration],
    ["Engine", d.engine], ["Platforms", d.platforms && d.platforms.join(", ")], ["Status", d.status],
    ["Controls", d.controls], ["Year", p.year]
  ].filter(([, v]) => v);

  const links = (d.links || []).map((l, n) =>
    `<a class="btn ${n === 0 ? "btn--primary" : "btn--ghost"}" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`
  ).join("");

  const prev = list[(i - 1 + list.length) % list.length];
  const next = list[(i + 1) % list.length];

  el.innerHTML = `
    <section class="container project__head">
      <a href="projects.html" class="back mono">← All projects</a>
      <p class="eyebrow">${esc(p.role)} · ${esc(p.year)}</p>
      <h1 class="project__title">${esc(p.title)}</h1>
      <p class="hero__lead">${esc(p.summary)}</p>
      <ul class="tags tags--lg">${p.tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
      ${links ? `<div class="hero__actions project__links">${links}</div>` : ""}
    </section>

    <section class="container">
      <div class="project__media">${heroMedia()}</div>
      <dl class="facts">${facts.map(([k, v]) => `<div><dt class="mono">${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
      ${d.stats ? `<div class="stats">${d.stats.map((s) => `<div><strong>${esc(s.value)}</strong><span>${esc(s.label)}</span></div>`).join("")}</div>` : ""}
    </section>

    <div class="container project__layout">
      ${sections.length > 1 ? `
        <aside class="toc" aria-label="On this page">
          <span class="mono">On this page</span>
          <nav>${sections.map((s) => `<a href="#${s.id}">${s.title}</a>`).join("")}</nav>
        </aside>` : "<div></div>"}
      <div class="project__content">
        ${sections.map((s) => `<section id="${s.id}" class="psection psection--${s.id}"><h2>${s.title}</h2>${s.html}</section>`).join("")}
      </div>
    </div>

    <nav class="container pager" aria-label="More projects">
      <a href="project.html?p=${encodeURIComponent(prev.slug)}"><span class="mono">← Previous</span><strong>${esc(prev.title)}</strong></a>
      <a href="project.html?p=${encodeURIComponent(next.slug)}" class="pager__next"><span class="mono">Next →</span><strong>${esc(next.title)}</strong></a>
    </nav>`;

  // ---------- Interactions ----------

  // Copy buttons
  el.querySelectorAll(".code__copy").forEach((btn) => {
    btn.addEventListener("click", () => {
      const text = btn.closest(".code").querySelector("code").textContent;
      navigator.clipboard.writeText(text).then(() => {
        btn.textContent = "Copied";
        setTimeout(() => (btn.textContent = "Copy"), 1500);
      }).catch(() => {});
    });
  });

  // Hero gameplay videos: drop the ones that fail to load; if none load, show screenshots
  const heroVideos = el.querySelector(".hero-videos");
  if (heroVideos) {
    const swapToFallback = () => {
      const tpl = heroVideos.querySelector("#heroFallback");
      if (tpl && tpl.innerHTML.trim()) heroVideos.outerHTML = tpl.innerHTML;
    };
    heroVideos.querySelectorAll(".hero-video").forEach((btn) => {
      const v = btn.querySelector("video");
      v.addEventListener("error", () => {
        btn.remove();
        if (!heroVideos.querySelector(".hero-video")) swapToFallback();
      });
      // Open in the lightbox with sound and controls
      btn.addEventListener("click", () => {
        lbContent.innerHTML = `<div class="lightbox__media lightbox__media--video">
          <video src="${esc(v.getAttribute("src"))}" controls autoplay playsinline></video></div>`;
        lb.hidden = false;
        document.body.style.overflow = "hidden";
      });
    });
  }

  // Looping clips in highlights / gallery play while visible
  Site.autoplayClips(el);

  // Obstacle cards with a gameplay clip: play it on hover/focus
  el.querySelectorAll(".ob--clip").forEach((card) => {
    const clip = card.querySelector(".ob__clip");
    const on = () => {
      card.classList.add("is-playing");
      if (clip.tagName === "VIDEO") clip.play().catch(() => {});
      else if (!clip.src) clip.src = clip.dataset.src; // load GIF only when needed
    };
    const off = () => {
      card.classList.remove("is-playing");
      if (clip.tagName === "VIDEO") { clip.pause(); clip.currentTime = 0; }
    };
    card.addEventListener("mouseenter", on);
    card.addEventListener("mouseleave", off);
    card.addEventListener("focus", on);
    card.addEventListener("blur", off);
    card.addEventListener("click", () => card.classList.contains("is-playing") ? off() : on()); // touch screens
  });

  // Obstacle cards with break effects (recreated from the game's particle systems)
  if (window.BreakFX && d.obstacles) {
    el.querySelectorAll(".ob--vfx").forEach((card) => {
      const fx = d.obstacles.items[+card.dataset.i].vfx;
      if (fx.kind === "spread") new SpreadFX(card, fx);
      else new BreakFX(card, fx);
    });
  }

  // Remaining obstacle cards: cycle through damage states / variants
  el.querySelectorAll(".ob:not(.ob--clip):not(.ob--vfx)").forEach((card) => {
    let frames = [];
    try { frames = JSON.parse(card.dataset.frames || "[]"); } catch (e) {}
    if (frames.length < 2) return;
    const img = card.querySelector(".ob__top");
    let timer = null, n = 0;
    const start = () => {
      if (timer) return;
      timer = setInterval(() => { n = (n + 1) % frames.length; img.src = frames[n]; }, 650);
    };
    const stop = () => { clearInterval(timer); timer = null; n = 0; img.src = frames[0]; };
    card.addEventListener("mouseenter", start);
    card.addEventListener("mouseleave", stop);
    card.addEventListener("focus", start);
    card.addEventListener("blur", stop);
  });

  // Adaptive difficulty demo — same curve as the game's ShapeSpawner
  const slider = el.querySelector("#stress");
  if (slider) {
    const shapes = el.querySelectorAll(".shape");
    const label = el.querySelector("#stressLabel");
    const value = el.querySelector("#stressValue");
    const bar = el.querySelector("#stressBar");
    const count = el.querySelector("#shapesCount");
    const update = () => {
      const s = +slider.value;
      const max = 100 + (5 - 100) * Math.pow(s / 100, 0.75);
      let on = 0;
      shapes.forEach((f) => {
        const ok = +f.dataset.score <= max;
        f.classList.toggle("is-off", !ok);
        if (ok) on++;
      });
      label.textContent = s < 30 ? "Relaxed" : s < 65 ? "Getting crowded" : "Almost stuck";
      value.textContent = `${s} / 100`;
      bar.style.width = s + "%";
      count.textContent = `${on} of ${shapes.length} shapes can be offered`;
    };
    slider.addEventListener("input", update);
    update();
  }

  // Highlight current TOC entry
  const tocLinks = el.querySelectorAll(".toc a");
  if (tocLinks.length && "IntersectionObserver" in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        tocLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    el.querySelectorAll(".psection").forEach((s) => obs.observe(s));
  }

  // Gallery lightbox
  const lb = document.getElementById("lightbox");
  const lbContent = lb.querySelector(".lightbox__content");
  let current = 0;
  const show = (n) => {
    const g = d.gallery[(n + d.gallery.length) % d.gallery.length];
    current = d.gallery.indexOf(g);
    lbContent.innerHTML = `<div class="lightbox__media${portrait ? " lightbox__media--portrait" : ""}">${mediaHTML(g.src, p.accent, g.caption ? "" : p.title)}</div>
      ${g.caption ? `<p>${esc(g.caption)}</p>` : ""}`;
    lb.hidden = false;
    document.body.style.overflow = "hidden";
  };
  const close = () => { lb.hidden = true; lbContent.innerHTML = ""; document.body.style.overflow = ""; };
  el.querySelectorAll(".gallery__btn").forEach((b) => b.addEventListener("click", () => show(+b.dataset.index)));
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.closest(".lightbox__close")) close(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") show(current + 1);
    if (e.key === "ArrowLeft") show(current - 1);
  });
})();
