// Tiny 2D particle player that recreates Cubely's Unity break effects in the
// browser. Values (burst count, start size/speed/rotation) come straight from
// the game's ParticleSystem prefabs; shared settings below mirror them too.
(function () {
  const LIFETIME = 1.0;      // startLifetime: 1 s
  const GRAVITY = 9.81;      // gravityModifier: 1  (units / s²)
  const CONE = 30;           // ShapeModule: cone, angle 30°
  const SPEED_SCALE = 3;     // web canvas is closer to the block than the game camera
  const SIZE_SCALE = 1.6;
  const RESPAWN_DELAY = 1100;

  const rnd = (a, b) => a + Math.random() * (b - a);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cache = {};
  const load = (src) => cache[src] || (cache[src] = Object.assign(new Image(), { src }));
  const replay = (node, cls) => { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); };

  // ---------- Particle layer: one canvas per card ----------
  function ParticleLayer(media) {
    const canvas = document.createElement("canvas");
    canvas.className = "ob__fx";
    media.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    let parts = [], raf = null, last = 0, w = 0, h = 0;

    function resize() {
      const r = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // Burst all systems from the centre of `el`; `unit` = size of one board cell in px
    function burst(systems, el, unit) {
      if (reduceMotion) return;
      if (!raf) resize();
      const c = canvas.getBoundingClientRect(), r = el.getBoundingClientRect();
      const cx = r.left - c.left + r.width / 2, cy = r.top - c.top + r.height / 2;
      systems.forEach((s) => {
        const img = load(s.tex);
        for (let k = 0; k < s.count; k++) {
          const a = (-90 + rnd(-CONE, CONE)) * Math.PI / 180;
          const sp = rnd(s.speed[0], s.speed[1]) * unit * SPEED_SCALE;
          parts.push({
            img, unit,
            x: cx + rnd(-0.25, 0.25) * unit, y: cy + rnd(-0.25, 0.25) * unit,
            vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
            size: rnd(s.size[0], s.size[1]) * unit * SIZE_SCALE,
            rot: rnd(0, s.rot) * Math.PI / 180, vr: rnd(-5, 5),
            age: 0
          });
        }
      });
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    }

    function tick(t) {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      ctx.clearRect(0, 0, w, h);
      parts = parts.filter((p) => (p.age += dt) < LIFETIME);
      for (const p of parts) {
        p.vy += GRAVITY * p.unit * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        if (!p.img.complete || !p.img.naturalWidth) continue;
        const ar = p.img.naturalWidth / p.img.naturalHeight;
        const dw = ar >= 1 ? p.size : p.size * ar;
        const dh = ar >= 1 ? p.size / ar : p.size;
        ctx.save();
        ctx.globalAlpha = 1 - p.age / LIFETIME;    // ColorModule: fade out
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.drawImage(p.img, -dw / 2, -dh / 2, dw, dh);
        ctx.restore();
      }
      raf = parts.length ? requestAnimationFrame(tick) : null;
      if (!raf) ctx.clearRect(0, 0, w, h);
    }

    return { burst };
  }

  // Hover = auto-repeat, tap/Enter = one step
  function bindInput(card, step, interval) {
    let auto = null;
    const start = () => { if (auto) return; step(); auto = setInterval(step, interval); };
    const stop = () => { clearInterval(auto); auto = null; };
    card.addEventListener("mouseenter", start);
    card.addEventListener("mouseleave", stop);
    card.addEventListener("focus", start);
    card.addEventListener("blur", stop);
    card.addEventListener("click", () => { if (!auto) step(); });
    card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); step(); } });
  }

  // ---------- Single obstacle that loses a state on every hit ----------
  function BreakFX(card, cfg) {
    const media = card.querySelector(".ob__media");
    const top = card.querySelector(".ob__top");
    const layer = ParticleLayer(media);
    cfg.states.forEach((s) => s && load(s));
    let state = 0, respawn = null;

    function setState(n) {
      state = n;
      const src = cfg.states[n];
      if (src) { top.src = src; top.classList.remove("is-gone"); }
      else top.classList.add("is-gone");
    }

    function hit() {
      if (!cfg.states[state]) return;               // already broken, waiting to respawn
      layer.burst(cfg.systems, top, top.offsetWidth || 72);
      replay(top, "is-hit");
      setState(state + 1);
      if (!cfg.states[state]) {
        clearTimeout(respawn);
        respawn = setTimeout(() => { setState(0); replay(top, "is-spawn"); }, RESPAWN_DELAY);
      }
    }

    bindInput(card, hit, 800);
  }

  // ---------- Grass: mini board that shows spreading ----------
  // Mirrors GrassCellBehavior: a cleared dark-grass cell turns light and, after
  // spreadDuration, produces light grass on its 4 neighbours (empty cells or
  // blocks without a behaviour). Light grass is removed on the next clear and,
  // being a standalone behaviour, takes the block under it with it.
  function SpreadFX(card, cfg) {
    const media = card.querySelector(".ob__media");
    const layer = ParticleLayer(media);
    const n = cfg.board.length;
    const cells = [...media.querySelectorAll(".mini__cell")];
    const at = (x, y) => (x >= 0 && y >= 0 && x < n && y < n ? cells[y * n + x] : null);
    let cx = 0, cy = 0;
    cfg.board.forEach((row, y) => row.forEach((v, x) => { if (v === "grass") { cx = x; cy = y; } }));
    const neighbours = [[cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1]].map(([x, y]) => at(x, y)).filter(Boolean);
    let phase = 0, busy = false;
    [cfg.dark, cfg.light].forEach(load);

    const grassOf = (cell) => cell.querySelector(".mini__grass");
    const setGrass = (cell, src) => {
      const g = grassOf(cell);
      if (src) { g.src = src; g.classList.remove("is-gone"); }
      else g.classList.add("is-gone");
    };
    const setBlock = (cell, on) => { const b = cell.querySelector(".mini__block"); if (b) b.classList.toggle("is-gone", !on); };
    const unit = () => cells[0].offsetWidth || 40;

    function reset() {
      cells.forEach((cell) => { setGrass(cell, null); setBlock(cell, true); });
      setGrass(at(cx, cy), cfg.dark);
      replay(grassOf(at(cx, cy)), "is-spawn");
      phase = 0;
    }

    function step() {
      if (busy) return;
      const centre = at(cx, cy);
      if (phase === 0) {
        // Clear the dark grass: it thins out, then spreads to its neighbours
        layer.burst(cfg.systems, centre, unit());
        replay(grassOf(centre), "is-hit");
        setGrass(centre, cfg.light);
        busy = true;
        setTimeout(() => {
          neighbours.forEach((cell) => { setGrass(cell, cfg.light); replay(grassOf(cell), "is-spawn"); });
          phase = 1; busy = false;
        }, (cfg.spreadDelay || 0.25) * 1000 + 150);
      } else if (phase === 1) {
        // Clear again: every light grass breaks, taking its block with it
        [centre, ...neighbours].forEach((cell) => {
          layer.burst(cfg.systems, cell, unit());
          setGrass(cell, null);
          setBlock(cell, false);
        });
        phase = 2; busy = true;
        setTimeout(() => { reset(); busy = false; }, RESPAWN_DELAY);
      }
    }

    reset();
    bindInput(card, step, 1100);
  }

  window.BreakFX = BreakFX;
  window.SpreadFX = SpreadFX;
})();
