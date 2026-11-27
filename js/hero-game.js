// Hero playground: a tiny platformer character that runs and jumps on the
// hero text. Words, text lines and buttons are one-way platforms. The page stays
// fully clickable: the canvas ignores pointer events.
(function () {
  const hero = document.querySelector(".hero");
  if (!hero || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // ---------- Tuning (px, seconds) ----------
  const GRAVITY = 2300, JUMP_V = 780, RUN = 240, ACCEL = 2400, AIR_ACCEL = 1500;
  const COYOTE = 0.09, BUFFER = 0.12, PX = 3;          // PX = size of one sprite pixel
  const IDLE_TO_AUTO = 6;                               // seconds without input → character plays by itself

  // ---------- Sprite: original 16×11 pixel cat, facing right ----------
  // o = body (text colour, so it is a silhouette in both themes), e = eye (accent), . = empty
  const BODY = {
    up: [                       // tail raised: idle and running
      "o...............",
      "o.........o...o.",
      ".o........oo.oo.",
      ".o........ooooo.",
      ".o........oeoeo.",
      "..o.ooooooooooo.",
      "..ooooooooooooo.",
      "..ooooooooooooo.",
      "...ooooooooooo.."
    ],
    back: [                     // tail streams behind while airborne
      "................",
      "..........o...o.",
      "..........oo.oo.",
      "..........ooooo.",
      "..........oeoeo.",
      "....ooooooooooo.",
      "ooooooooooooooo.",
      "..ooooooooooooo.",
      "...ooooooooooo.."
    ]
  };
  const LEGS = {                // two pixels wide so the cat looks sturdy
    idle: ["...oo.....oo....", "...oo.....oo...."],
    run1: ["..oo.......oo...", ".oo.........oo.."],
    run2: ["....oo...oo.....", "....oo...oo....."],
    jump: [".oo........oo...", "oo..........oo.."]
  };
  const COLS = 16, ROWS = 11;
  const W = COLS * PX, H = ROWS * PX;

  // ---------- DOM ----------
  const canvas = document.createElement("canvas");
  canvas.className = "hero__game";
  canvas.setAttribute("aria-hidden", "true");
  hero.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  const hint = document.createElement("p");
  hint.className = "hero__hint mono";
  const touch = matchMedia("(hover: none)").matches;
  hint.textContent = touch ? "Tap anywhere here to jump" : "← → or A D to run · ↑ W or Space to jump · S to drop";
  hero.appendChild(hint);

  // Wrap each title word in a span so it can be a platform and react to landings
  const title = hero.querySelector(".hero__title");
  if (title) {
    const words = title.textContent.trim().split(/\s+/);
    title.innerHTML = words.map((w) => `<span class="hw">${w.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</span>`).join(" ");
  }

  // ---------- World ----------
  let platforms = [], vw = 0, vh = 0, offX = 0, colours = {};

  function readColours() {
    const s = getComputedStyle(document.documentElement);
    colours = { o: s.getPropertyValue("--text").trim(), e: s.getPropertyValue("--accent").trim(), bg: s.getPropertyValue("--bg").trim(), line: s.getPropertyValue("--border").trim(), m: s.getPropertyValue("--muted").trim() };
  }

  function rectsOf(el) {
    const r = document.createRange();
    r.selectNodeContents(el);
    return [...r.getClientRects()];
  }

  function layout() {
    const hr = hero.getBoundingClientRect();
    vw = document.documentElement.clientWidth;
    vh = hr.height;
    offX = -hr.left;                                    // canvas spans the full viewport width
    const dpr = window.devicePixelRatio || 1;
    canvas.style.left = offX + "px";
    canvas.style.width = vw + "px";
    canvas.style.height = vh + "px";
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const toLocal = (r, lift = 0, el = null) => ({ x1: r.left, x2: r.right, y: r.top - hr.top + lift, el });
    platforms = [];
    hero.querySelectorAll(".hw").forEach((el) => {
      const r = el.getBoundingClientRect();
      const cap = parseFloat(getComputedStyle(el).fontSize) * 0.2;   // stand on the letters, not the line box
      platforms.push(toLocal(r, cap, el));
    });
    hero.querySelectorAll(".eyebrow, .hero__lead").forEach((el) => {
      rectsOf(el).forEach((r) => r.width > 4 && platforms.push(toLocal(r, 4)));
    });
    hero.querySelectorAll(".btn").forEach((el) => platforms.push(toLocal(el.getBoundingClientRect(), 0, el)));

    // The yarn ball waits in the empty space right of the text (or near the right edge on phones)
    const right = Math.max(...platforms.map((p) => p.x2));
    ballHome = vw - right > 300 ? right + Math.min(vw - right, 600) * 0.45 : vw - 40;
    platforms.push({ x1: -1e4, x2: 1e4, y: vh - 22, ground: true });
  }

  // ---------- Character ----------
  const me = { x: 0, y: 0, vx: 0, vy: 0, face: 1, ground: null, coyote: 0, buffer: 0, anim: 0, drop: 0 };
  function spawn() {
    const first = platforms.find((p) => p.el && p.el.classList.contains("hw"));
    const p = first || platforms[platforms.length - 1];
    me.x = p.x1 + 8; me.y = p.y - 120; me.vx = 0; me.vy = 0;
  }

  // ---------- Yarn ball ----------
  // 8×8 pixel sprite, rotated in 90° steps as it rolls. y = yarn (accent), l = strand (background)
  const YARN = [
    "..yyyy..",
    ".ylyyyy.",
    "yylyylyy",
    "yyylyyly",
    "ylyylyyy",
    "yylyylyy",
    ".yyyyly.",
    "..yyyy.."
  ];
  const R = 4 * PX;
  const ball = { x: 0, y: 0, vx: 0, vy: 0, a: 0, kick: 0 };
  let ballHome = 0;
  function spawnBall() {
    ball.x = Math.min(ballHome, vw - R); ball.y = platforms[platforms.length - 1].y - R; ball.vx = ball.vy = 0;
  }

  function stepBall(dt) {
    const prevBottom = ball.y + R;
    ball.vy = Math.min(ball.vy + GRAVITY * dt, 1400);
    ball.x += ball.vx * dt; ball.y += ball.vy * dt;
    if (ball.x < R) { ball.x = R; ball.vx = Math.abs(ball.vx) * 0.6; }
    if (ball.x > vw - R) { ball.x = vw - R; ball.vx = -Math.abs(ball.vx) * 0.6; }
    if (ball.y < R) { ball.y = R; ball.vy = Math.abs(ball.vy) * 0.5; }
    let rolling = false;
    if (ball.vy >= 0) {
      for (const p of platforms) {
        if (prevBottom <= p.y + 1 && ball.y + R >= p.y && ball.x > p.x1 && ball.x < p.x2) {
          ball.y = p.y - R;
          ball.vy = ball.vy > 160 ? -ball.vy * 0.45 : 0;   // bounce, then settle
          rolling = ball.vy === 0;
          break;
        }
      }
    }
    if (rolling) ball.vx *= Math.max(0, 1 - 1.6 * dt);
    ball.a += (ball.vx * dt) / R;

    // The cat bats the ball away when they touch
    ball.kick -= dt;
    const nx = Math.max(me.x + 6, Math.min(ball.x, me.x + W - 6));
    const ny = Math.max(me.y + PX, Math.min(ball.y, me.y + H));
    const dx = ball.x - nx, dy = ball.y - ny;
    if (ball.kick <= 0 && dx * dx + dy * dy < R * R) {
      const side = Math.sign(ball.x - (me.x + W / 2)) || me.face;
      ball.vx = side * Math.max(Math.abs(me.vx) * 1.5, 260);
      ball.vy = Math.min(ball.vy, -320 - Math.random() * 200);
      ball.kick = 0.25;
    }
  }

  function drawBall() {
    const turn = ((Math.floor(ball.a / (Math.PI / 2)) % 4) + 4) % 4;
    const x0 = Math.round(ball.x - R), y0 = Math.round(ball.y - R);
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        // read the source pixel for this rotation
        const [sx, sy] = [[x, y], [y, 7 - x], [7 - x, 7 - y], [7 - y, x]][turn];
        const c = YARN[sy][sx];
        if (c === ".") continue;
        ctx.fillStyle = c === "y" ? colours.e : colours.bg;
        ctx.fillRect(x0 + x * PX, y0 + y * PX, PX, PX);
      }
    }
  }

  // ---------- Input ----------
  const keys = new Set();
  let lastInput = -1e9, auto = true, autoDir = 1, autoJumpAt = 0, mode = "wander", modeUntil = 3;
  // Occasionally turn around, but always head right at first and never turn back into the left margin
  const maybeTurn = () => { if (now > 4 && Math.random() < 0.25 && !(autoDir > 0 && me.x < 250)) autoDir *= -1; };
  const GAME_KEYS = { ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r", ArrowUp: "j", KeyW: "j", Space: "j", KeyS: "d", ArrowDown: "d" };
  const free = () => { const a = document.activeElement; return !a || a === document.body; };
  let visible = true;

  addEventListener("keydown", (e) => {
    const k = GAME_KEYS[e.code];
    if (!k || !visible || !free() || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code !== "ArrowDown") e.preventDefault();
    if (!keys.has(k) && k === "j") me.buffer = BUFFER;
    if (k === "d") me.drop = 0.18;
    keys.add(k); lastInput = now; auto = false;
    hint.classList.add("is-used");
  });
  addEventListener("keyup", (e) => { const k = GAME_KEYS[e.code]; if (k) keys.delete(k); });
  addEventListener("blur", () => keys.clear());

  // Touch / click on empty hero space: jump toward that point
  let tapTarget = null;
  hero.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a, button")) return;
    const r = canvas.getBoundingClientRect();
    tapTarget = e.clientX - r.left;
    me.buffer = BUFFER; lastInput = now; auto = false;
    hint.classList.add("is-used");
  });

  // ---------- Loop ----------
  let now = 0, last = 0, raf = null, dust = [];

  function landOn(p) {
    if (p.el && p.el.classList.contains("hw")) { p.el.classList.remove("is-landed"); void p.el.offsetWidth; p.el.classList.add("is-landed"); }
    for (let i = 0; i < 6; i++) dust.push({ x: me.x + W / 2 + (Math.random() - 0.5) * W, y: me.y + H, vx: (Math.random() - 0.5) * 120, vy: -Math.random() * 90, t: 0 });
  }

  function think(dt) {
    // Returns horizontal intent in [-1, 1]
    if (now - lastInput > IDLE_TO_AUTO) { auto = true; tapTarget = null; }
    if (auto) {
      // Alternate between wandering over the text and chasing the yarn ball
      if (now > modeUntil) {
        mode = mode === "chase" ? "wander" : "chase";
        modeUntil = now + (mode === "chase" ? 7 : 4) + Math.random() * 3;
      }
      if (me.x < 30) autoDir = 1;
      if (me.x > vw - 60) autoDir = -1;
      const goTo = (tx, ty) => {
        const d = tx - (me.x + W / 2);
        if (Math.abs(d) > 24) autoDir = Math.sign(d);
        // Target is below: drop through the text instead of pacing above it
        if (Math.abs(d) < W && me.ground && !me.ground.ground && ty > me.y + H) me.drop = 0.18;
        return d;
      };
      if (mode === "chase") goTo(ball.x, ball.y);
      if (me.ground && now > autoJumpAt) { me.buffer = BUFFER; autoJumpAt = now + 0.9 + Math.random() * 1.8; if (mode === "wander") maybeTurn(); }
      // Jump off ledges instead of walking blindly off them
      if (me.ground && !me.ground.ground) {
        const ahead = autoDir > 0 ? me.x + W + 4 : me.x - 4;
        if (ahead > me.ground.x2 || ahead < me.ground.x1) me.buffer = BUFFER;
      }
      return autoDir * 0.75;
    }
    if (tapTarget != null) {
      const d = tapTarget - (me.x + W / 2);
      if (Math.abs(d) < 8) { tapTarget = null; return 0; }
      return Math.sign(d);
    }
    return (keys.has("r") ? 1 : 0) - (keys.has("l") ? 1 : 0);
  }

  function step(dt) {
    const dir = think(dt);
    const target = dir * RUN, a = me.ground ? ACCEL : AIR_ACCEL;
    me.vx += Math.max(-a * dt, Math.min(a * dt, target - me.vx));
    if (dir) me.face = Math.sign(dir);

    me.coyote = me.ground ? COYOTE : me.coyote - dt;
    me.buffer -= dt; me.drop -= dt;
    if (me.buffer > 0 && me.coyote > 0) {
      me.vy = -JUMP_V; me.ground = null; me.coyote = 0; me.buffer = 0;
    }
    // Short hop when the jump key is released early
    if (!auto && me.vy < 0 && !keys.has("j") && tapTarget == null) me.vy += GRAVITY * 1.2 * dt;

    const prevBottom = me.y + H;
    me.vy = Math.min(me.vy + GRAVITY * dt, 1400);
    me.x += me.vx * dt;
    me.y += me.vy * dt;
    me.x = Math.max(0, Math.min(vw - W, me.x));
    if (me.y < 0) { me.y = 0; me.vy = Math.max(me.vy, 0); }   // bump the top of the hero instead of leaving it

    // Still standing on the same platform?
    if (me.ground) {
      const g = me.ground;
      if (me.x + W - 6 < g.x1 || me.x + 6 > g.x2 || (me.drop > 0 && !g.ground)) me.ground = null;
      else { me.y = g.y - H; me.vy = 0; }
    }
    if (!me.ground && me.vy >= 0) {
      const bottom = me.y + H;
      for (const p of platforms) {
        if (me.drop > 0 && !p.ground) continue;
        if (prevBottom <= p.y + 1 && bottom >= p.y && me.x + W - 6 > p.x1 && me.x + 6 < p.x2) {
          me.y = p.y - H; me.vy = 0; me.ground = p; landOn(p); break;
        }
      }
    }
    me.anim += dt * (Math.abs(me.vx) > 20 ? Math.abs(me.vx) / 30 : 0);

    stepBall(dt);
    dust = dust.filter((d) => (d.t += dt) < 0.35);
    dust.forEach((d) => { d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 600 * dt; });
  }

  function drawSprite() {
    const air = !me.ground;
    const legs = air ? LEGS.jump : Math.abs(me.vx) > 20 ? (Math.floor(me.anim) % 2 ? LEGS.run1 : LEGS.run2) : LEGS.idle;
    const rows = (air ? BODY.back : BODY.up).concat(legs);
    const x0 = Math.round(me.x), y0 = Math.round(me.y);
    rows.forEach((row, ry) => {
      for (let rx = 0; rx < COLS; rx++) {
        const c = row[me.face > 0 ? rx : COLS - 1 - rx];
        if (c === ".") continue;
        ctx.fillStyle = colours[c];
        ctx.fillRect(x0 + rx * PX, y0 + ry * PX, PX, PX);
      }
    });
  }

  function draw() {
    ctx.clearRect(0, 0, vw, vh);
    ctx.fillStyle = colours.line;
    ctx.fillRect(0, platforms[platforms.length - 1].y, vw, 1);   // ground line
    ctx.fillStyle = colours.o;
    dust.forEach((d) => { ctx.globalAlpha = 1 - d.t / 0.35; ctx.fillRect(d.x, d.y, PX, PX); });
    ctx.globalAlpha = 1;
    drawBall();
    drawSprite();
  }

  function tick(t) {
    const dt = Math.min(0.033, (t - last) / 1000 || 0);
    last = t; now += dt;
    step(dt); draw();
    raf = requestAnimationFrame(tick);
  }
  let ready = false;   // world is laid out (fonts loaded) — never tick before that
  const start = () => { if (ready && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const stop = () => { cancelAnimationFrame(raf); raf = null; };

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible && !document.hidden ? start() : stop(); }).observe(hero);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : visible && start()));

  let resizeT;
  addEventListener("resize", () => { clearTimeout(resizeT); resizeT = setTimeout(() => { layout(); if (me.ground) me.ground = null; if (ball.x > vw - R) spawnBall(); }, 100); });
  new MutationObserver(readColours).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", readColours);

  // Manual stepping for testing in headless/hidden tabs: open index.html?gamedebug
  if (location.search.includes("gamedebug")) window.__heroGame = { me, ball, keys, step: (dt) => { now += dt; step(dt); draw(); }, platforms: () => platforms };

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    readColours(); layout(); spawn(); spawnBall();
    ready = true;
    if (visible && !document.hidden) start();
  });
})();
