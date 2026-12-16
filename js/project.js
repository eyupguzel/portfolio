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
        <a class="btn btn--primary" href="index.html#projects">Back to projects</a>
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
          <button type="button" class="hero-video" data-index="${n}" aria-pressed="false" aria-label="Pause gameplay video ${n + 1}">
            <video class="clip" src="${esc(v.src)}" muted loop playsinline preload="metadata"></video>
            <span class="hero-video__icon" aria-hidden="true">
              <svg class="hero-video__pause" viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>
              <svg class="hero-video__play" viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z"/></svg>
            </span>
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
      // In-game render: fills the whole card top
      if (it.shot) return `<div class="ob__media ob__media--shot"><img src="${esc(it.shot)}" alt="${esc(it.name)} in the game" loading="lazy"></div>`;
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
      <div class="obstacles${o.items.some((it) => it.shot) ? " obstacles--shots" : ""}">${cards}</div>
      ${o.outro ? `<p>${esc(o.outro)}</p>` : ""}${engine}${hood(o.code)}`;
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

  // The journey: paragraphs around a row of "legs" (the roles the project needed)
  R.journey = (j) => `
    ${j.intro.map((t) => `<p>${esc(t)}</p>`).join("")}
    <div class="metrics legs">${j.legs.map((x) => `
      <div class="metric"><strong>${esc(x.title)}</strong><span class="metric__explain">${esc(x.body)}</span></div>`).join("")}</div>
    ${(j.outro || []).map((t) => `<p>${esc(t)}</p>`).join("")}`;

  // What's next for an in-development project: a tool, a row of planned twists, and the goal
  R.roadmap = (r) => `
    <p>${esc(r.intro)}</p>
    ${r.tool ? `<div class="roadmap__tool"><span class="label mono label--accent">In progress</span><strong>${esc(r.tool.title)}</strong><p>${esc(r.tool.body)}</p></div>` : ""}
    <h3 class="subhead">${esc(r.twistsTitle)}</h3>
    <div class="metrics roadmap__twists">${r.twists.map((x) => `
      <div class="metric"><span class="label mono">Twist</span><strong>${esc(x.title)}</strong><span class="metric__explain">${esc(x.body)}</span></div>`).join("")}</div>
    ${r.why ? `<p>${esc(r.why)}</p>` : ""}
    ${r.goal ? `<p class="roadmap__goal">${esc(r.goal)}</p>` : ""}`;

  // How AI was used: intro paragraphs + one card per pillar
  R.aiUse = (a) => `
    ${a.intro.map((t) => `<p>${esc(t)}</p>`).join("")}
    <div class="metrics metrics--3">${a.pillars.map((x, n) => `
      <div class="metric pillar">
        <span class="mono pillar__num">${String(n + 1).padStart(2, "0")}</span>
        <strong>${esc(x.title)}</strong>
        <span class="metric__label">${esc(x.label)}</span>
        <span class="metric__explain">${esc(x.body)}</span>
      </div>`).join("")}</div>`;

  // Plain-language performance story: the problem, a before/after bar, the ideas, the trade-offs
  R.mobile = (m) => {
    const max = Math.max(...m.bars.items.map((b) => b.value));
    const text = `
      ${m.intro.map((t) => `<p>${esc(t)}</p>`).join("")}
      ${m.limits ? `<div class="limits">${m.limits.map((l) => `
        <div class="limit"><span class="label mono label--accent">${esc(l.tag)}</span><strong>${esc(l.title)}</strong><p>${esc(l.body)}</p></div>`).join("")}</div>` : ""}
      <p>${esc(m.problem)}</p>
      <figure class="bars">
        <figcaption class="mono">${esc(m.bars.caption)}</figcaption>
        ${m.bars.items.map((b) => `
          <div class="bar${b.ours ? " bar--ours" : ""}">
            <span class="bar__label">${esc(b.label)}</span>
            <span class="bar__track"><span class="bar__fill" style="width:${(b.value / max) * 100}%"></span></span>
            <strong class="bar__value mono">${b.value.toLocaleString("en-US")}</strong>
          </div>`).join("")}
        <p class="small">${esc(m.bars.note)}</p>
      </figure>`;
    return `
      ${m.shot ? `<div class="lead-shot"><div class="lead-shot__text">${text}</div>
        <figure class="shot${m.shot.phone ? " shot--phone" : ""}">
          ${m.shot.phone
            ? `<div class="phone"${Site.isVideo(m.shot.src) ? "" : ` aria-hidden="true"`}><span class="phone__btn phone__btn--action" aria-hidden="true"></span><span class="phone__btn phone__btn--up" aria-hidden="true"></span><span class="phone__btn phone__btn--down" aria-hidden="true"></span><span class="phone__btn phone__btn--power" aria-hidden="true"></span>
                <div class="phone__screen"${Site.isVideo(m.shot.src) ? ` role="button" tabindex="0" aria-pressed="false" aria-label="Pause gameplay video"` : ""}>${Site.isVideo(m.shot.src)
                  ? `<video class="phone__video" src="${esc(m.shot.src)}" muted loop playsinline preload="metadata" disablepictureinpicture disableremoteplayback></video>`
                  : `<img src="${esc(m.shot.src)}" alt="" loading="lazy">`}<span class="phone__island"></span></div></div>`
            : `<img src="${esc(m.shot.src)}" alt="${esc(m.shot.caption)}" loading="lazy">`}
          <figcaption class="small">${esc(m.shot.caption)}</figcaption></figure></div>` : text}
      <h3 class="subhead">${esc(m.ideasTitle)}</h3>
      <div class="systems">${m.ideas.map((it, n) => `
        <details class="system"${n === 0 ? " open" : ""}>
          <summary>
            <span class="system__num mono">${String(n + 1).padStart(2, "0")}</span>
            <span class="system__title"><strong>${esc(it.title)}</strong><span>${esc(it.short)}</span></span>
          </summary>
          <div class="system__body">
            ${it.body.map((t) => `<p>${esc(t)}</p>`).join("")}
            ${it.image ? `<figure class="shot shot--inline"><img src="${esc(it.image.src)}" alt="${esc(it.image.caption)}" loading="lazy"><figcaption class="small">${esc(it.image.caption)}</figcaption></figure>` : ""}
            ${it.like ? `<p class="system__like"><span class="label mono">Think of it like</span>${esc(it.like)}</p>` : ""}
            ${it.why ? `<p class="system__why"><span class="label mono label--accent">Why it matters</span>${esc(it.why)}</p>` : ""}
            ${it.tech ? `<details class="hood hood--inline"><summary><span class="mono">&lt;/&gt;</span> Technical detail</summary><p>${esc(it.tech)}</p></details>` : ""}
          </div>
        </details>`).join("")}</div>
      ${m.measured ? `
        <h3 class="subhead">${esc(m.measured.title)}</h3>
        <p>${esc(m.measured.intro)}</p>
        ${!m.measured.items ? "" : `<div class="metrics">${m.measured.items.map((x) => `
          <div class="metric">
            <strong>${esc(x.value)}</strong>
            <span class="metric__label">${esc(x.label)}</span>
            <span class="metric__explain">${esc(x.explain)}</span>
          </div>`).join("")}</div>`}` : ""}
      <h3 class="subhead">${esc(m.costsTitle)}</h3>
      <ul class="checklist">${m.costs.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
      ${m.honest ? `<p class="small">${esc(m.honest)}</p>` : ""}`;
  };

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

  // ---------- Fighters: pixel sprite sheets played frame by frame ----------
  // sprite = { w, h, top } frame size in px and how many empty px to crop from the top.
  // Every stage is the same width, so each sprite gets its own scale.
  const STAGE_W = 288;
  const sheetStyle = (sp, sheet) =>
    `--w:${sp.w};--h:${sp.h};--top:${sp.top || 0};--s:${STAGE_W / sp.w};--frames:${sheet.frames};background-image:url('${esc(sheet.src)}')`;

  const fighterHTML = (f) => `
    <article class="fighter${f.tag === "Boss" ? " fighter--boss" : ""}${f.moves ? " fighter--player" : ""}"
      data-fighter="${esc(JSON.stringify({ sprite: f.sprite, idle: f.idle, moves: f.moves || null, pattern: f.pattern || null }))}">
      <div class="fighter__stage"><div class="sprite" role="img" aria-label="${esc(f.name)} animation" style="${sheetStyle(f.sprite, f.idle)}"></div></div>
      <div class="fighter__body">
        <div class="fighter__head"><h3>${esc(f.name)}</h3><span class="badge mono">${esc(f.tag)}</span></div>
        <p>${esc(f.desc || "")}</p>
        ${f.moves ? `
          <div class="fighter__moves" role="group" aria-label="Moves">${f.moves.map((m, n) =>
            `<button type="button" class="fighter__move mono" data-move="${n}" aria-pressed="false">${esc(m.label)}</button>`).join("")}</div>
          <p class="fighter__desc" aria-live="polite">Pick a move to watch it.</p>` : ""}
      </div>
    </article>`;

  R.combat = (c) => `${c.intro ? `<p>${esc(c.intro)}</p>` : ""}<div class="fighters fighters--solo">${fighterHTML(c.hero)}</div>`;

  R.enemies = (e) => `${e.intro ? `<p>${esc(e.intro)}</p>` : ""}
    <div class="fighters">${e.items.map(fighterHTML).join("")}</div>
    ${e.others && e.others.length ? `
      <h3 class="subhead">Also in the fight</h3>
      <div class="roster">${e.others.map((o) => `
        <div class="roster__item">
          <div class="fighter__head"><h4>${esc(o.name)}</h4><span class="badge mono">${esc(o.tag)}</span></div>
          <p>${esc(o.desc)}</p>
        </div>`).join("")}</div>` : ""}`;

  // ---------- Farm and trees (Whispering Valley): small playable versions of the game's systems ----------
  // A pixel sprite strip: frames of fw×fh drawn at `px` screen pixels per art pixel
  const pxStyle = (sheet, fw, fh, px) =>
    `--fw:${fw};--fh:${fh};--px:${px}px;--frames:${sheet.frames};background-image:url('${esc(sheet.src)}')`;

  // Crop growth: one plot, each crop grows stage by stage (one per watered day) and is harvested.
  // The strip's last frame is the harvested produce.
  const cropStrip = (c, px) =>
    `background-image:url('${esc(c.src)}');--frames:${c.frames};--cpx:${px}px`;
  R.crops = (g) => `${g.intro ? `<p>${esc(g.intro)}</p>` : ""}
    <div class="cropx" data-crops="${esc(JSON.stringify(g))}">
      <div class="cropx__scene">
        <span class="cropx__season badge mono"></span>
        <div class="cropx__plot">
          <div class="cropx__soil" style="background-image:url('${esc(g.soil)}')"></div>
          <div class="cropx__crop" style="${cropStrip(g.items[0], 6)}"></div>
          <div class="cropx__produce" style="${cropStrip(g.items[0], 4)}"></div>
        </div>
      </div>
      <div class="cropx__panel">
        <div class="fighter__head"><h3 class="cropx__name"></h3><span class="cropx__day mono"></span></div>
        <ol class="cropx__timeline" aria-hidden="true"></ol>
        <p class="farm__log cropx__log"></p>
        <dl class="farm__state mono">
          <div><dt>Stage</dt><dd class="cropx__s-stage"></dd></div>
          <div><dt>Soil</dt><dd class="cropx__s-soil"></dd></div>
          <div><dt>Harvestable</dt><dd class="cropx__s-harvest"></dd></div>
        </dl>
        <ul class="cropx__picker" aria-label="Crops in this demo">${g.items.map((c, n) =>
          `<li data-i="${n}" title="${esc(c.name)}"><span style="${cropStrip(c, 2)};--frame:${c.produce}"></span></li>`).join("")}</ul>
      </div>
    </div>`;

  // A* pathfinding demo (Deck Builder): the board is built by the script below
  R.pathfinding = (a) => `${a.intro ? `<p>${esc(a.intro)}</p>` : ""}
    <div class="astar" data-astar="${esc(JSON.stringify(a))}">
      <div class="astar__board" style="--cols:${a.cols};--rows:${a.rows}" aria-hidden="true">
        <div class="astar__cells"></div>
        <img class="astar__tower" src="${esc(a.tower)}" alt="">
        <img class="astar__unit" alt="">
        <span class="astar__enemy"></span>
      </div>
      <div class="astar__panel">
        <p class="farm__log astar__log">Searching for a route to the tower…</p>
        <dl class="farm__state mono">
          <div><dt>Cells explored</dt><dd class="astar__s-explored">0</dd></div>
          <div><dt>Route length</dt><dd class="astar__s-length">–</dd></div>
          <div><dt>Re-plans</dt><dd class="astar__s-replans">0</dd></div>
        </dl>
        <ul class="astar__legend mono">
          <li><i class="is-open"></i>To explore</li><li><i class="is-closed"></i>Explored</li><li><i class="is-path"></i>Route</li><li><i class="is-rock"></i>Blocked</li>
        </ul>
      </div>
    </div>`;

  // How the systems work: for each system, what the player sees, the steps under the hood, and the parts involved
  R.systems = (s) => `${s.intro ? `<p>${esc(s.intro)}</p>` : ""}
    <div class="systems">${s.items.map((it, n) => `
      <details class="system"${n === 0 ? " open" : ""}>
        <summary>
          <span class="system__num mono">${String(n + 1).padStart(2, "0")}</span>
          <span class="system__title"><strong>${esc(it.title)}</strong><span>${esc(it.sees)}</span></span>
        </summary>
        <div class="system__body">
          <ol class="system__how">${it.how.map((h) => `<li>${esc(h)}</li>`).join("")}</ol>
          ${it.why ? `<p class="system__why"><span class="label mono label--accent">Why it matters</span>${esc(it.why)}</p>` : ""}
          ${it.parts ? `<p class="system__parts-label mono">In the code</p><ul class="system__parts mono">${it.parts.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
        </div>
      </details>`).join("")}</div>`;

  R.trees = (t) => `${t.intro ? `<p>${esc(t.intro)}</p>` : ""}
    <div class="farm trees" data-trees="${esc(JSON.stringify(t))}">
      <div class="farm__scene trees__scene">
        <div class="farm__ground">
          <div class="px trees__farmer" style="${pxStyle(t.axe, 32, 32, 4)};--frame:0"></div>
          <div class="trees__tree" style="background-image:url('${esc(t.src)}')"></div>
        </div>
      </div>
      <div class="farm__panel">        <p class="farm__log">A birch seedling.</p>
        <dl class="farm__state mono">
          <div><dt>Stage</dt><dd class="trees__s-stage">Seedling</dd></div>
          <div><dt>Season</dt><dd class="trees__s-season">Summer</dd></div>
          <div><dt>Chops</dt><dd class="trees__s-chops">0 / 5</dd></div>
        </dl>
      </div>
    </div>`;

  // Order of sections on the page: [data key, menu title]
  const ORDER = [
    ["glance", "At a Glance"],
    ["journey", "The Journey"],
    ["aiUse", "How I Used AI"],
    ["overview", "Overview"],
    ["mobile", "2,000+ Passengers on a Budget Phone"],
    ["obstacles", "Obstacles"],
    ["roadmap", "What's Next"],
    ["contributions", "My Contributions"],
    ["combat", "Combat"],
    ["enemies", "Enemies & AI"],
    ["pathfinding", "A* Pathfinding"],
    ["crops", "Crop Growth"],
    ["trees", "Trees & Seasons"],
    ["progression", "100-Level Journey"],
    ["difficulty", "Adaptive Difficulty"],
    ["highlights", "More Highlights"],
    ["systems", "How the Systems Work"],
    ["metrics", "Market Test"],
    ["milestones", "Step by Step"],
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

  // ---------- Decorative header art: the homepage cat, posed per project ----------
  // Pixel rows → SVG rects. o = fur, c = closed eye, e = open eye, y = yarn, l = yarn strand
  const PIX_CLASS = { o: "cat__fur", c: "cat__shut", e: "cat__eye", y: "cat__yarn", l: "cat__strand" };
  const pixels = (rows, dy = 0) => rows.flatMap((row, y) => [...row].map((c, x) => c === "." ? "" :
    `<rect x="${x}" y="${y + dy}" width="1.02" height="1.02" class="${PIX_CLASS[c]}"/>`)).join("");

  // A yarn ball hanging by a thread from the last letter, swinging like a pendulum
  function yarnHTML() {
    const YARN = [".yyyy.", "ylyyly", "yylyyy", "yyylyy", "ylyyly", ".yyyy."];
    return `<span class="hang__yarn" aria-hidden="true"><span class="hang__thread"></span><svg viewBox="0 0 6 6" shape-rendering="crispEdges">${pixels(YARN)}</svg></span>`;
  }

  // The same silhouette cat as the homepage, sitting and facing left, swatting at the yarn
  function sitHTML() {
    const BODY = [                // 13×11, facing left
      "..o..o.......",
      "..oooo.......",
      ".oeooo.......",
      ".ooooo.......",
      "..oooo.......",
      "..ooooo......",
      "..oooooo.....",
      "..ooooooo...o",           // tail curls up behind
      "..oooooooo..o",
      "..ooooooooo.o",
      "....ooooooooo"
    ];
    const PAW_DOWN = [".", ".", ".", ".", ".", ".", ".", ".", ".", ".", "..oo"];   // front paws on the floor
    const PAW_UP = [".", ".", ".", ".", ".", ".", ".", ".", ".o", "o"];             // one paw reaching out low, to the yarn
    return `<span class="cat-sit" aria-hidden="true"><svg viewBox="0 0 13 11" shape-rendering="crispEdges">
      ${pixels(BODY)}<g class="cat-sit__down">${pixels(PAW_DOWN)}</g><g class="cat-sit__up">${pixels(PAW_UP)}</g>
    </svg></span>`;
  }

  // Asleep on top of one letter of the title
  function catHTML() {
    const CAT = [                 // 16×9 pixel cat curled up asleep, tail hanging over the edge
      "...........o..o.",
      "..........oooooo",
      "...oooooooooccoo",
      "..oooooooooooooo",
      ".ooooooooooooooo",
      ".oooooooooooooo.",
      ".o..............",
      ".o..............",
      "..o............."
    ];
    return `<span class="nap" aria-hidden="true"><span class="nap__z">z</span><span class="nap__z">z</span><span class="nap__z">z</span><svg viewBox="0 0 16 9" shape-rendering="crispEdges">${pixels(CAT)}</svg></span>`;
  }

  // details.nap = { on: "C" }  → cat sleeps on that part of the title
  // After the title: the Demon Samurai stands breathing, the cat faces it with its back arched in fright.
  // Everything stands on a strip of the game's orange ground. The demon sprite is cropped to a window
  // (cx, cy, cw, ch) of each frame so only the character shows.
  const DEMON = { src: "assets/katana/demon-idle.png", fw: 128, fh: 108, frames: 6, cx: 36, cy: 34, cw: 62, ch: 62 };
  const demonStyle = (s) =>
    `--fw:${s.fw};--fh:${s.fh};--cx:${s.cx};--cy:${s.cy};--cw:${s.cw};--ch:${s.ch};--frames:${s.frames};background-image:url('${esc(s.src)}')`;
  function duelHTML() {
    // The homepage cat standing on all fours, facing right towards the demon:
    // ears lowered and tail hanging down instead of raised
    const CAT = [                 // 16×9
      "..........o...o.",
      "..........ooooo.",
      "..........oeoeo.",
      "....ooooooooooo.",
      "..ooooooooooooo.",
      "..ooooooooooooo.",
      "oo.ooooooooooo..",
      "...oo.....oo....",
      "...oo.....oo...."
    ];
    return `<span class="duel" aria-hidden="true">
      <span class="duel__cat"><svg viewBox="0 0 16 9" shape-rendering="crispEdges">${pixels(CAT)}</svg></span>
      <span class="duel__spr duel__demon" style="${demonStyle(DEMON)}"></span>
    </span>`;
  }

  // After the title: the cat keeps watch on a fence post as a scarecrow. A crow flies in, pecks at the
  // strawberry plant, the cat swats at it and the crow flies off. Fence, plant and crow are the game's sprites.
  function scarecrowHTML() {
    const BODY = [                // the site's sitting cat, facing right towards the plant
      "..o..o.......",
      "..oooo.......",
      ".oeooo.......",
      ".ooooo.......",
      "..oooo.......",
      "..ooooo......",
      "..oooooo.....",
      "..ooooooo...o",
      "..oooooooo..o",
      "..ooooooooo.o",
      "....ooooooooo"
    ];
    const flip = (rows) => rows.map((r) => [...r.padEnd(13, ".")].reverse().join(""));
    const PAW_DOWN = [".", ".", ".", ".", ".", ".", ".", ".", ".", ".", "..oo"];
    const PAW_UP = [".", ".", ".", "o", ".o"];
    return `<span class="farmcat" aria-hidden="true">
      <span class="farmcat__fence"></span>
      <span class="farmcat__plant"></span>
      <span class="farmcat__cat"><svg viewBox="0 0 13 11" shape-rendering="crispEdges">${pixels(flip(BODY))}<g class="farmcat__down">${pixels(flip(PAW_DOWN))}</g><g class="farmcat__up">${pixels(flip(PAW_UP))}</g></svg></span>
      <span class="farmcat__crow"><i class="farmcat__fly"></i><i class="farmcat__peck"></i></span>
    </span>`;
  }

  // details.scarecrow = true   → the cat on a fence post guarding a strawberry plant from a crow
  // details.duel = true        → Demon Samurai after the title, a frightened cat facing it, all on the game's ground
  // details.play = true        → yarn hangs from the last letter, a cat sits beside it and swats it
  function titleHTML(title, d) {
    if (d.scarecrow) {
      const cut = title.lastIndexOf(" ") + 1;
      return `${esc(title.slice(0, cut))}<span class="nowrap">${esc(title.slice(cut))}${scarecrowHTML()}</span>`;
    }
    if (d.duel) {
      const cut = title.lastIndexOf(" ") + 1;
      return `${esc(title.slice(0, cut))}<span class="nowrap">${esc(title.slice(cut))}${duelHTML()}</span>` +
        `<span class="ground" aria-hidden="true"><i></i><i></i><i></i></span>`;
    }
    const at = d.nap ? title.indexOf(d.nap.on) : -1;
    if (at >= 0) {
      const end = at + d.nap.on.length;
      return `${esc(title.slice(0, at))}<span class="nap-on">${esc(title.slice(at, end))}${catHTML()}</span>${esc(title.slice(end))}`;
    }
    if (d.play) {
      // keep the last word, the yarn and the cat together when the title wraps
      const cut = title.lastIndexOf(" ") + 1, last = title.length - 1;
      return `${esc(title.slice(0, cut))}<span class="nowrap">${esc(title.slice(cut, last))}` +
        `<span class="hang">${esc(title[last])}${yarnHTML()}</span>${sitHTML()}</span>`;
    }
    return esc(title);
  }

  el.innerHTML = `
    <section class="container project__head">
      <a href="index.html#p-${encodeURIComponent(p.slug)}" class="back mono">← Projects</a>
      <p class="eyebrow">${esc(p.role)} · ${esc(p.year)}${p.recommended ? Site.recBadge(" rec--inline") : ""}</p>
      <h1 class="project__title">${titleHTML(p.title, d)}</h1>      <p class="hero__lead">${esc(p.summary)}</p>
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
      // Click toggles pause; a paused video is dimmed and stays paused while scrolling
      btn.addEventListener("click", () => {
        const pause = !v.paused;
        v.dataset.userPaused = pause ? "1" : "";
        if (pause) v.pause(); else v.play().catch(() => {});
        btn.classList.toggle("is-paused", pause);
        // On resume, flash a play symbol that fades away
        btn.classList.remove("is-resumed");
        if (!pause) { void btn.offsetWidth; btn.classList.add("is-resumed"); }
        btn.setAttribute("aria-pressed", String(pause));
      });
    });
  }

  // Looping clips in highlights / gallery play while visible
  Site.autoplayClips(el);

  // Gameplay video inside the phone mockup: always muted, no controls, loops.
  // Click (or Enter/Space) pauses with a light dim; it also pauses while scrolled out of view
  // and resumes when it comes back, unless the viewer paused it.
  el.querySelectorAll(".phone__video").forEach((v) => {
    const screen = v.closest(".phone__screen");
    let userPaused = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible = false;
    v.muted = true;
    const sync = () => {
      if (visible && !userPaused) v.play().catch(() => {});
      else v.pause();
      screen.classList.toggle("is-paused", userPaused);
      screen.setAttribute("aria-pressed", String(userPaused));
      screen.setAttribute("aria-label", userPaused ? "Play gameplay video" : "Pause gameplay video");
    };
    const toggle = () => { userPaused = !userPaused; sync(); };
    screen.addEventListener("click", toggle);
    screen.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }, { threshold: 0.3 }).observe(screen);
    } else { visible = true; sync(); }
  });

  // Play a pixel strip once (or loop it) on an element styled with pxStyle; resolves when it ends
  const FARM_FPS = 10;
  function pxPlay(elm, sheet, fw, fh, px, loop) {
    return new Promise((done) => {
      elm.style.cssText = pxStyle(sheet, fw, fh, px) + `;--dur:${(sheet.frames / FARM_FPS).toFixed(2)}s;--iter:${loop ? "infinite" : 1}`;
      elm.style.animation = "none"; void elm.offsetWidth; elm.style.animation = "";
      if (loop) return done();
      let t;
      const end = () => { clearTimeout(t); elm.removeEventListener("animationend", end); done(); };
      elm.addEventListener("animationend", end);
      t = setTimeout(end, (sheet.frames / FARM_FPS) * 1000 + 250);
    });
  }

  // Wait helpers for the self-playing demos: they only advance while on screen
  const sleepMs = (ms) => new Promise((r) => setTimeout(r, ms));
  function onScreen(box) {
    let visible = false, wake = null;
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && wake) { const w = wake; wake = null; w(); }
    }, { threshold: 0.25 }).observe(box);
    // Resolves once the demo is visible again (and the tab is in front)
    return async () => {
      while (!visible || document.hidden) {
        if (!visible) await new Promise((r) => (wake = r));
        else await sleepMs(500);
      }
    };
  }

  // A* demo (Deck Builder): the same rules as the game's Pathfinding.FindPath — four directions,
  // a step costs 1, Manhattan distance as the guess, and the open cell with the lowest F goes next.
  (function astar() {
    const box = el.querySelector("[data-astar]");
    if (!box) return;
    const a = JSON.parse(box.dataset.astar);
    const C = a.cols, R = a.rows;
    const $ = (s) => box.querySelector(s);
    const grid = $(".astar__cells"), enemy = $(".astar__enemy"), unit = $(".astar__unit"), tower = $(".astar__tower"), log = $(".astar__log");
    const key = (x, y) => `${x},${y}`;
    const rocks = new Set(a.rocks.map(([x, y]) => key(x, y)));
    grid.innerHTML = Array.from({ length: C * R }, (_, i) =>
      `<i class="${rocks.has(key(i % C, Math.floor(i / C))) ? "is-rock" : ""}"></i>`).join("");
    const cell = (x, y) => grid.children[y * C + x];
    const at = (elm, x, y) => { elm.style.left = `${((x + 0.5) / C) * 100}%`; elm.style.top = `${((y + 0.5) / R) * 100}%`; };
    at(tower, a.goal[0], a.goal[1]);
    const ready = onScreen(box);
    const wait = async (ms) => { await ready(); await sleepMs(ms); };
    const stat = (s, v) => ($(`.astar__s-${s}`).textContent = v);

    // The search itself; yields after every expanded cell so it can be drawn
    function* search(sx, sy, gx, gy, blocked) {
      const open = [{ x: sx, y: sy, g: 0, h: Math.abs(gx - sx) + Math.abs(gy - sy), p: null }];
      const closed = new Set();
      while (open.length) {
        open.sort((m, n) => (m.g + m.h) - (n.g + n.h));
        const cur = open.shift();
        if (cur.x === gx && cur.y === gy) {
          const path = [];
          for (let n = cur; n; n = n.p) path.unshift([n.x, n.y]);
          return path;
        }
        closed.add(key(cur.x, cur.y));
        for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
          const x = cur.x + dx, y = cur.y + dy;
          if (x < 0 || y < 0 || x >= C || y >= R) continue;
          if (blocked.has(key(x, y)) || closed.has(key(x, y))) continue;
          const g = cur.g + 1, ex = open.find((n) => n.x === x && n.y === y);
          if (!ex) open.push({ x, y, g, h: Math.abs(gx - x) + Math.abs(gy - y), p: cur });
          else if (g < ex.g) { ex.g = g; ex.p = cur; }
        }
        yield { cur, open };
      }
      return null;
    }
    const solve = (sx, sy, blocked) => { const it = search(sx, sy, a.goal[0], a.goal[1], blocked); let r; do r = it.next(); while (!r.done); return r.value; };
    const clearMarks = () => [...grid.children].forEach((c) => c.classList.remove("is-open", "is-closed", "is-path"));

    // Draw the search step by step, then the route
    async function run(sx, sy, blocked) {
      clearMarks();
      const it = search(sx, sy, a.goal[0], a.goal[1], blocked);
      let r, explored = 0;
      while (!(r = it.next()).done) {
        const { cur, open } = r.value;
        cell(cur.x, cur.y).classList.replace("is-open", "is-closed") || cell(cur.x, cur.y).classList.add("is-closed");
        open.forEach((n) => { const c = cell(n.x, n.y); if (!c.classList.contains("is-closed")) c.classList.add("is-open"); });
        stat("explored", ++explored);
        await wait(32);
      }
      const path = r.value;
      for (const [x, y] of path) { cell(x, y).classList.add("is-path"); await wait(22); }
      stat("length", path.length - 1);
      return path;
    }
    async function walk(path, from, to) {
      for (let i = from; i <= to; i++) { at(enemy, path[i][0], path[i][1]); await wait(230); }
    }

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const p = solve(a.start[0], a.start[1], rocks);
      p.forEach(([x, y]) => cell(x, y).classList.add("is-path"));
      at(enemy, a.start[0], a.start[1]); stat("length", p.length - 1);
      log.textContent = "The shortest route from the enemy to the tower.";
      return;
    }

    (async () => {
      let replans = 0;
      for (let round = 0; ; round++) {
        // New round: only the terrain is blocked
        const blocked = new Set(rocks);
        [...grid.children].forEach((c) => c.classList.remove("is-unit"));
        unit.classList.remove("is-on"); tower.classList.remove("is-hit");
        enemy.classList.add("no-anim"); at(enemy, a.start[0], a.start[1]); void enemy.offsetWidth; enemy.classList.remove("no-anim");
        log.textContent = "An enemy spawns and searches for the shortest route to the tower.";
        stat("length", "–");
        await wait(900);
        const first = await run(a.start[0], a.start[1], blocked);
        log.textContent = `Found it: ${first.length - 1} steps. The enemy starts walking.`;
        const stop = Math.max(2, Math.floor(first.length * 0.3));
        await walk(first, 0, stop);

        // A troop card is dropped across the route a few cells ahead
        const [ax, ay] = first[stop + 2], [bx, by] = first[stop + 3];
        const across = ax === bx ? [[bx - 1, by], [bx, by], [bx + 1, by]] : [[bx, by - 1], [bx, by], [bx, by + 1]];
        let wall = across.filter(([x, y]) => x >= 0 && y >= 0 && x < C && y < R && !rocks.has(key(x, y)) && !(x === a.goal[0] && y === a.goal[1]));
        if (!solve(first[stop][0], first[stop][1], new Set([...blocked, ...wall.map(([x, y]) => key(x, y))]))) wall = [[bx, by]];
        wall.forEach(([x, y]) => { blocked.add(key(x, y)); cell(x, y).classList.add("is-unit"); });
        unit.src = a.units[round % a.units.length];
        at(unit, bx, by); unit.classList.add("is-on");
        stat("replans", ++replans);
        log.textContent = "A troop is played in the way. The board changed, so the enemy plans a new route.";
        await wait(1100);

        const second = await run(first[stop][0], first[stop][1], blocked);
        log.textContent = `New route: ${second.length - 1} steps around the troop.`;
        await walk(second, 1, second.length - 2);        // stops one cell short: in attack range
        tower.classList.add("is-hit");
        log.textContent = "In range of the tower. Attack!";
        await wait(2200);
      }
    })();
  })();

  // Crop growth: plays itself. In the game a crop moves one stage forward on each new day it was
  // watered (SoilService), and its last stage is the harvestable one (CropStageData.isHarvestable).
  (function crops() {
    const box = el.querySelector("[data-crops]");
    if (!box) return;
    const g = JSON.parse(box.dataset.crops);
    const $ = (s) => box.querySelector(s);
    const crop = $(".cropx__crop"), produce = $(".cropx__produce"), log = $(".cropx__log"), line = $(".cropx__timeline");
    const ready = onScreen(box);
    const step = async (ms) => { await ready(); await sleepMs(ms); };
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let curCrop = g.items[0];
    const show = (i) => {
      const c = (curCrop = g.items[i]), n = c.stages.length;             // stage frames come from the data (some sheets have blank cells)
      crop.style.cssText = cropStrip(c, 6) + ";--frame:0";
      produce.style.cssText = cropStrip(c, 4) + `;--frame:${c.produce}`;
      $(".cropx__name").textContent = c.name;
      $(".cropx__season").textContent = `Grows in ${c.season}`;
      line.innerHTML = Array.from({ length: n }, (_, s) =>
        `<li><span style="${cropStrip(c, 2)};--frame:${c.stages[s]}"></span><em class="mono">${s + 1}</em></li>`).join("");
      box.querySelectorAll(".cropx__picker li").forEach((li) => li.classList.toggle("is-on", +li.dataset.i === i));
      return n;
    };
    const set = (stage, n, wet, msg) => {
      crop.style.setProperty("--frame", curCrop.stages[stage]);
      box.classList.toggle("is-wet", wet);
      line.querySelectorAll("li").forEach((li, k) => { li.classList.toggle("is-done", k < stage); li.classList.toggle("is-now", k === stage); });
      $(".cropx__s-stage").textContent = `${stage + 1} / ${n}`;
      $(".cropx__s-soil").textContent = wet ? "Watered" : "Dry";
      $(".cropx__s-harvest").textContent = stage === n - 1 ? "Yes" : "No";
      if (msg) log.textContent = msg;
    };

    if (still) { const n = show(0); set(n - 1, n, false, "Ripe and ready to harvest."); return; }

    (async () => {
      for (let i = 0; ; i = (i + 1) % g.items.length) {
        const c = g.items[i], n = show(i);
        box.classList.remove("is-harvest");
        crop.style.visibility = "";
        set(0, n, false, `${c.name} seeds planted: ${n} stages from seed to harvest.`);
        for (let s = 0; s < n - 1; s++) {
          await step(800);
          set(s, n, true, "Watered.");
          await step(900);
          set(s + 1, n, false, s + 1 === n - 1
            ? "Ripe. The last stage is the harvestable one."
            : `Next day: stage ${s + 2}. The soil has dried out again.`);
        }
        await step(1100);
        box.classList.add("is-harvest");
        crop.style.visibility = "hidden";
        log.textContent = `Harvested: ${c.name.toLowerCase()}.`;
        await step(1600);
      }
    })();
  })();

  // Trees: grow through their stages, show each season, then come down after five chops (BaseTree)
  (function trees() {
    const box = el.querySelector("[data-trees]");
    if (!box || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = JSON.parse(box.dataset.trees);
    const $ = (s) => box.querySelector(s);
    const tree = $(".trees__tree"), farmer = $(".trees__farmer"), log = $(".farm__log");
    const seasons = Object.keys(t.stages.find((s) => s.seasons).seasons);
    const STUMP = t.stages.length - 1, BIG = STUMP - 1;
    const st = { stage: 0, season: 0, chops: 0 };
    const ready = onScreen(box);
    const step = async (ms) => { await ready(); await sleepMs(ms); };

    const render = (msg) => {
      const s = t.stages[st.stage];
      tree.style.setProperty("--frame", s.seasons ? s.seasons[seasons[st.season]] : s.frame);
      $(".trees__s-stage").textContent = s.name;
      $(".trees__s-season").textContent = seasons[st.season];
      $(".trees__s-chops").textContent = `${st.chops} / 5`;
      if (msg) log.textContent = msg;
    };

    (async () => {
      farmer.style.animation = "none";
      render("A birch seedling.");
      for (;;) {
        for (st.stage = 0; st.stage < BIG; ) { await step(1500); st.stage++; render(t.stages[st.stage].grew); }
        for (let n = 1; n < seasons.length; n++) {
          await step(1800);
          st.season = (st.season + 1) % seasons.length;
          render({ Fall: "Fall turns the leaves red.", Winter: "Winter covers the branches in snow." }[seasons[st.season]] || `${seasons[st.season]} arrives.`);
        }
        await step(1600);
        for (st.chops = 0; st.chops < 5; ) {
          tree.classList.remove("is-hit"); void tree.offsetWidth; tree.classList.add("is-hit");
          await pxPlay(farmer, t.axe, 32, 32, 4);
          farmer.style.animation = "none";
          st.chops++;
          render(st.chops < 5 ? `Chop ${st.chops} of 5.` : "");
          await ready();
        }
        st.stage = STUMP; render("Timber! Five chops and it's down to a stump.");
        await step(2200);
        st.stage = 0; st.chops = 0; st.season = 0; render("A new seedling takes its place.");
      }
    })();
  })();

  // Fighters: the player plays a move when its button is pressed; enemies loop their attack pattern while on screen
  (function fighters() {
    const cards = el.querySelectorAll(".fighter");
    if (!cards.length) return;
    const FPS = 12;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    cards.forEach((card) => {
      const f = JSON.parse(card.dataset.fighter);
      const spr = card.querySelector(".sprite");
      const stage = card.querySelector(".fighter__stage");
      let run = 0, visible = false, wake = null;

      const show = (sheet, loops) => {
        spr.style.cssText = sheetStyle(f.sprite, sheet) + `;--dur:${(sheet.frames / FPS).toFixed(3)}s;--iter:${loops || "infinite"}`;
        spr.style.animation = "none"; void spr.offsetWidth; spr.style.animation = "";
      };
      const idle = () => show(f.idle);
      // Play one sheet `loops` times; resolves when it ends (timer fallback for background tabs)
      const play = (sheet, loops = 1) => new Promise((done) => {
        show(sheet, loops);
        let t;
        const end = () => { clearTimeout(t); spr.removeEventListener("animationend", end); done(); };
        spr.addEventListener("animationend", end);
        t = setTimeout(end, (sheet.frames / FPS) * 1000 * loops + 250);
      });
      const shoot = (s) => {
        const sc = STAGE_W / f.sprite.w;
        const a = document.createElement("img");
        a.className = "fighter__shot"; a.src = s.src; a.alt = "";
        // s.x / s.y are in sprite-frame pixels; the sprite is centred in the stage
        a.style.cssText = `left:${spr.offsetLeft + s.x * sc}px;top:${spr.offsetTop + (s.y - (f.sprite.top || 0)) * sc - 16 * sc / 2}px;width:${32 * sc / 2}px`;
        stage.appendChild(a);
        setTimeout(() => a.remove(), 900);
      };

      if (still) return;

      // Player: buttons
      if (f.moves) {
        const desc = card.querySelector(".fighter__desc");
        const btns = card.querySelectorAll(".fighter__move");
        btns.forEach((b) => b.addEventListener("click", async () => {
          const m = f.moves[+b.dataset.move];
          const id = ++run;
          btns.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          desc.textContent = m.desc;
          for (const sheet of m.chain) { await play(sheet); if (id !== run) return; }
          idle();
          b.setAttribute("aria-pressed", "false");
        }));
      }

      // Enemies: loop their pattern while visible
      if (f.pattern) {
        const loop = async () => {
          for (;;) {
            for (const step of f.pattern) {
              if (!visible) { idle(); await new Promise((r) => (wake = r)); }
              await play(step, step.loops || 1);
              if (step.shoot) shoot(step.shoot);
            }
          }
        };
        new IntersectionObserver(([e]) => {
          visible = e.isIntersecting;
          if (visible && wake) { const w = wake; wake = null; w(); }
        }, { threshold: 0.3 }).observe(card);
        loop();
      }
    });
  })();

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
