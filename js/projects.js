// Single source of truth for all projects.
// - The homepage shows every project, in this order.
// - (projects.html now just redirects to the homepage list.)
// - project.html?p=<slug> renders the detail page. Every field inside `details`
//   is optional: sections without data are simply not shown.
//
// Optional media fields:
//   cover       — landscape image for cards (16:9)
//   icon        — app icon, shown on a gradient when there is no cover
//   preview     — short mp4/webm that plays when hovering a card
//   details.video       — YouTube id or local .mp4 trailer
//   details.heroShots   — portrait screenshots shown side by side (mobile games)
//   details.galleryLayout: "portrait" — for phone screenshots
//
// NOTE: images are currently hot-linked from Google Play / itch.io.
// Later: download them into assets/<slug>/ and point these paths there.

const ITCH = (path) => `https://img.itch.zone/${path}`;

window.PROJECTS = [
  {
    slug: "cubely",
    title: "Cubely: Block Puzzle",
    summary: "Mobile block puzzle game, tested by Voodoo through its publishing platform.",
    role: "Game Developer",
    year: 2026,
    team: "Solo",
    tags: ["Unity", "C#", "Zenject", "Mobile"],
    cover: "assets/cubely/banner.png",
    icon: "assets/cubely/icon.png",
    preview: null,
    accent: "#3b5bdb",
    featured: true,
    recommended: true,
    details: (window.PROJECT_DETAILS || {}).cubely
  },
  {
    slug: "passenger-flow",
    title: "Passenger Flow: Sort Puzzle",
    summary: "In-development project built from day one around clean software design and memory-conscious code.",
    role: "Game Developer",
    year: 2026,
    team: "Solo",
    tags: ["Unity", "C#", "Architecture", "In Development"],
    cover: "assets/passenger/banner.png",
    preview: null,
    accent: "#2a9d8f",
    featured: true,
    recommended: true,
    details: {
      play: true,   // cat on its back playing with yarn after the title (see titleHTML in project.js)      engine: "Unity",
      status: "In development",
      overview: [
        "While developing Cubely I read Agile Principles, Patterns, and Practices in C#, A Philosophy of Software Design and Pro .NET Memory Management. Some of those ideas would have required extensive refactoring to apply to the existing game.",
        "Passenger Flow is where I apply those lessons from the very beginning — particularly in software design and memory management."
      ],
      aiUse: {
        intro: [
          "In all of my earlier projects I wrote the code by hand. I wanted to understand the root causes behind every system, so AI was only a teacher: I used it to explain concepts and to learn, never to produce the game itself.",
          "Passenger Flow is different. Here I use AI directly to get high-quality output, and I approach it under three headings:"
        ],
        pillars: [
          { title: "Speed", label: "Less time typing, more time deciding",
            body: "Setup, tooling and repetitive code take minutes instead of days, so my time goes into design decisions and testing." },
          { title: "Quality Output", label: "AI drafts, I review",
            body: "Every piece is checked against the design and memory principles I learned in earlier projects before it goes into the game." },
          { title: "Learning", label: "Still learning, just faster",
            body: "When AI suggests a technique, I make sure I understand why it works and what it costs. The performance write-up below is the result." }
        ]
      },
      mobile: {
        intro: [
          "Passenger Flow is a colour-sorting puzzle where the screen fills with a crowd of small animated passengers. The goal is 2,000+ of them moving at the same time, smoothly, on entry-level Android phones."
        ],
        shot: { src: "assets/passenger/solve.mp4", phone: true, caption: "A full level, solved from start to finish: every passenger is animated and finds its bus. Tap to pause." },
        problem: "The usual way to make a character in Unity is to give each one its own object, its own skeleton and its own animation controller. The CPU then sends the GPU a separate \"draw this\" request for each character. With 2,000 passengers that is 2,000 requests and 2,000 skeletons to animate, many times every second. A budget phone cannot keep up with that.",
        bars: {
          caption: "Draw requests per frame · 2,000 passengers",
          items: [
            { label: "The usual way", value: 2000 },
            { label: "Passenger Flow", value: 4, ours: true }
          ],
          note: "On a real phone, the whole scene (1,890 passengers, 8 buses and the road) took 48 draw requests in total."
        },
        ideasTitle: "Three ideas that make it fit",
        ideas: [
          {
            title: "Draw the whole crowd in one go",
            short: "One request for 500 passengers instead of 500 requests",
            image: { src: "assets/passenger/crowd-wide.jpg", caption: "Every passenger here shares one model. Different colours still go out in the same request." },
            body: [
              "Every passenger uses the same 3D model. So instead of asking the GPU 500 separate times, the CPU sends one request with a list: \"draw this shape 500 times, here are their positions and colours.\"",
              "Colour is just another number in that list, so passengers of every colour still fit into the same request."
            ],
            like: "A printer printing 500 copies from one job, instead of 500 separate print jobs.",
            tech: "GPU Instancing: Graphics.RenderMeshInstanced in batches of 500, with colour and animation state as per-instance data through a MaterialPropertyBlock. Hand-written URP shader with an instancing variant and simple lighting (SH ambient + main light, no shadows). The real number of calls per batch depends on the phone's constant-buffer limit, because each passenger carries 128 bytes of matrix data."
          },
          {
            title: "Passengers are a list, not objects",
            short: "One manager updates everyone from a single table",
            body: [
              "The passengers are not objects in the scene at all. They live in one long table of numbers (where each one is, where it is going, how fast) and a single manager updates the whole table every frame.",
              "There is no physics engine either. A simple grid tells each passenger which neighbours are close enough to bump into, so it only checks those few."
            ],
            like: "Updating one spreadsheet row by row, instead of asking 2,000 people to each fill in their own form.",
            why: "The CPU does one tight loop over data that sits side by side in memory, instead of jumping between 2,000 scattered objects.",
            tech: "Data-oriented design: a Passenger struct array with one Update loop, a spatial hash for crowd separation, and collider-free tapping through a ray–plane intersection. Different passenger types (VIP, in a hurry) are planned with the Strategy pattern through a behaviorId field, so the data stays in one array."
          },
          {
            title: "Animation calculated on the GPU",
            short: "Four numbers per passenger instead of a skeleton",
            image: { src: "assets/passenger/crowd-closeup.jpg", caption: "Close up: passengers walking along the road and hopping off it into a bus, each one a step out of sync with its neighbours." },
            body: [
              "There are no skeletons and no recorded animation clips. Each passenger only sends the GPU four numbers: where it is in its step, and how much it is running, waiting or in the air. The GPU turns those numbers into walking, arm swings and hops with a little math.",
              "Each passenger also starts its step at a slightly different moment, so the crowd never marches in lockstep."
            ],
            like: "Instead of sending the painter a full photo of every pose, you send a short note: \"walking, halfway through the step.\"",
            why: "This is what makes the first idea possible. If every passenger had its own skeleton, they could not share one model and could not be drawn together.",
            tech: "Procedural vertex-shader animation: a rigid four-part figure, 4 floats (16 bytes) per passenger instead of about 960 bytes of bone matrices. The phase is frac(i · 0.618034), a golden-ratio sequence that spreads the steps evenly. Vertex Animation Textures (VAT) are the next step if artist-made moves like falling or cheering are needed."
          }
        ],
        measured: {
          title: "Tested on a real budget phone",
          intro: "I profiled the game over USB on a Redmi Note 9, an entry-level Android phone released in 2020. With the full crowd on screen, it runs at about 52 FPS."
        },
        costsTitle: "What it costs, on purpose",
        costs: [
          "Passengers don't appear in Unity's editor, so debugging needs my own tools.",
          "Animation is tuned in code, not by an animator, and limbs have no elbows or knees.",
          "Drawing everyone together saves the CPU, not the GPU: the GPU still processes every triangle of every passenger, so the passenger model has to stay low-poly."
        ]
      },
      roadmap: {
        intro: "Passenger Flow is in active development. The crowd and the core loop are working; now I'm building the tools and twists that turn it into a full game.",
        tool: { title: "Level editor tool", body: "A custom Unity editor tool for designing and tuning levels visually, so new levels and twists can be built quickly without touching code." },
        twistsTitle: "Twists that deepen the core loop",
        twists: [
          { title: "Metro exits", body: "Passengers stream out of a metro station onto the road in the middle of a level." },
          { title: "Underpass buses", body: "Buses that surface from an underpass and change the plan you had." },
          { title: "Frozen passengers", body: "Passengers who stay frozen in place until the right move frees them." },
          { title: "Special coloured buses", body: "Buses with their own colour rules that change which taps are safe." }
        ],
        why: "Each twist is a new behaviour plugged into the existing passenger system rather than a rewrite. That is exactly what the data-first design above was built for.",
        goal: "The goal: bring the game to a quality I can pitch to a publisher."
      },
      learnings: null
    }
  },
  {
    slug: "katana-chase",
    title: "Katana Chase",
    summary: "2D pixel-art action platformer with varied enemy behaviours and melee combat.",
    role: "Game Developer",
    year: 2025,
    team: "Solo",
    tags: ["Unity", "C#", "2D", "Action"],
    cover: ITCH("aW1hZ2UvMzU3MTU2Ni8yMTI2MzE0OS5wbmc=/original/%2BZ4cES.png"),
    preview: null,
    accent: "#c0392b",
    featured: true,
    details: {
      engine: "Unity",
      platforms: ["Web (HTML5)"],
      status: "Demo v1.0",
      controls: "A D move · W jump · Mouse to fight · Shift dash · E use",
      links: [
        { label: "Play in browser", url: "https://eyup-guzel.itch.io/katana-chase-demo-v1" },
        { label: "Source on GitHub", url: "https://github.com/eyupguzel/Katana-Chase-Source-Code" }
      ],
      duration: "20 days",
      duel: true,   // samurai vs Demon Samurai after the title, the cat hiding behind (see titleHTML in project.js)
      glance: {
        pitch: "One samurai, one katana, and enemies that each fight their own way: some rush you, some shoot from afar, and one demon is waiting at the end.",
        points: [
          { value: "20 days", label: "from empty project to playable demo" },
          { value: "5", label: "enemy types with their own AI" },
          { value: "6", label: "player moves, from combo to dash" },
          { value: "1", label: "boss fight: the Demon Samurai" }
        ]
      },
      overview: [
        "Katana Chase is a 2D pixel-art action platformer you can play in the browser. You cut your way through waves of enemies: chain a three-hit combo, block arrows mid-flight, dash out of trouble and land a finisher when the opening comes.",
        "I built it solo in 20 days, and the part I cared about most was the enemies. Close-range fighters and long-range shooters need completely different AI, and every enemy type has its own behaviour pattern, so you learn to read a fight by how an enemy moves, not just how it looks.",
        "All gameplay code is mine. The art, music and sound effects are third-party assets, credited at the bottom of this page."
      ],
      combat: {
        intro: "The samurai has six moves, and each one is its own state with its own rules. Try them:",
        hero: {
          name: "The Samurai",
          tag: "Player",
          sprite: { w: 96, h: 96, top: 34 },
          idle: { src: "assets/katana/samurai-idle.png", frames: 10 },
          moves: [
            { label: "Combo", desc: "Three strikes in a row. Press again within half a second to keep the chain alive; miss the window and it starts over.",
              chain: [{ src: "assets/katana/samurai-attack1.png", frames: 7 }, { src: "assets/katana/samurai-attack2.png", frames: 7 }, { src: "assets/katana/samurai-attack3.png", frames: 6 }] },
            { label: "Finisher", desc: "Only available right after a combo hit. Right-click turns the momentum into one heavy strike.",
              chain: [{ src: "assets/katana/samurai-special.png", frames: 14 }] },
            { label: "Air attack", desc: "Attacking mid-jump swaps in a dedicated aerial slash instead of the ground combo.",
              chain: [{ src: "assets/katana/samurai-air.png", frames: 6 }] },
            { label: "Block", desc: "Right-click outside a combo raises the guard. Any arrow or projectile that touches it is destroyed.",
              chain: [{ src: "assets/katana/samurai-defend.png", frames: 6 }] },
            { label: "Dash", desc: "Shift bursts forward at full speed. Costs 15 energy, which refills over time.",
              chain: [{ src: "assets/katana/samurai-dash.png", frames: 8 }] },
            { label: "Throw", desc: "Middle-click throws a blade for 20 energy: a ranged answer to ranged enemies.",
              chain: [{ src: "assets/katana/samurai-throw.png", frames: 7 }] }
          ]
        }
      },
      enemies: {
        intro: "Every enemy runs on its own state machine (patrol, chase, attack, hurt, die), but each one makes different decisions inside it. Watch their patterns:",
        items: [
          {
            name: "Archer Gladiator",
            tag: "Ranged",
            desc: "Guards a short patrol route. The moment you step into range it plants its feet and fires, so you either block the arrow or close the gap before the next one.",
            sprite: { w: 96, h: 96, top: 34 },
            idle: { src: "assets/katana/archer-idle.png", frames: 3 },
            pattern: [
              { src: "assets/katana/archer-walk.png", frames: 6, loops: 2 },
              { src: "assets/katana/archer-idle.png", frames: 3, loops: 2 },
              { src: "assets/katana/archer-attack.png", frames: 6, shoot: { src: "assets/katana/arrow.png", x: 56, y: 50 } }
            ]
          },
          {
            name: "Demon Samurai",
            tag: "Boss",
            desc: "The final duel, with its own health bar the moment you enter its arena. It fights in a five-beat cycle: three flaming sword strikes, a war cry, then a leaping slam. Learn the rhythm or get cut down by it.",
            sprite: { w: 128, h: 108, top: 0 },
            idle: { src: "assets/katana/demon-idle.png", frames: 6 },
            pattern: [
              { src: "assets/katana/demon-idle.png", frames: 6 },
              { src: "assets/katana/demon-attack1.png", frames: 7 },
              { src: "assets/katana/demon-attack2.png", frames: 6 },
              { src: "assets/katana/demon-attack3.png", frames: 7 },
              { src: "assets/katana/demon-shout.png", frames: 17 },
              { src: "assets/katana/demon-jump.png", frames: 11 }
            ]
          }
        ],
        others: [
          { name: "Kobold Warrior", tag: "Melee", desc: "Patrols its ground, turns back at ledges and walls, and charges once it spots you." },
          { name: "Knight", tag: "Melee", desc: "Swings a three-attack combo of its own, and staggers when you land a hit." },
          { name: "Flying Demon", tag: "Ranged", desc: "Patrols the air between three points and attacks from above with projectiles." }
        ]
      },
      contributions: [
        "The whole combat system: combo timing, air attacks, finisher, blocking, dash and throw",
        "Enemy AI for both close-range and long-range combat, with a distinct behaviour pattern per enemy type",
        "A boss fight with a five-step attack cycle and its own arena and health bar",
        "Enemy waves that appear through portals at random spots on solid ground when you walk into an area",
        "An energy bar that refills over time, and healing potions"
      ],
      learnings: [
        "How a 2D action game hangs together: physics, hitboxes, animation events and state machines all have to agree on the same frame, or a sword swing just doesn't feel right.",
        "Enemy AI for close and long range: a melee enemy has to decide when to close in and when to swing, a ranged one when to stop and shoot. Same player, two very different problems.",
        "Designing behaviour patterns per enemy type, so players read a fight by how an enemy moves, and the boss becomes a final exam on everything before it."
      ],
      highlights: [
        {
          title: "Every character runs on a state machine",
          body: "The player and each enemy move between clear states such as idle, run, attack, hurt and death. Each state decides what happens next, which keeps complex behaviour like the Demon Samurai's five-step attack cycle easy to follow and change."
        },
        {
          title: "Systems talk through events",
          body: "Damage, sound, energy and health bars don't call each other directly. One part announces what happened (\"the player took 30 damage\") and anything that cares reacts. Adding a new sound or UI element doesn't mean touching the combat code."
        },
        {
          title: "Tuning lives in data, not code",
          body: "Each attack's damage, hit effect and sounds, and each enemy's stats, are stored in ScriptableObject assets. Balancing the game means editing values in the Unity editor instead of rewriting scripts."
        },
        {
          title: "Input is swappable",
          body: "The game reads controls through an interface, so keyboard and an Xbox gamepad are two implementations of the same contract and the rest of the code doesn't care which one is used."
        }
      ],
      stack: ["Unity", "C#", "State machines", "Event bus", "ScriptableObjects", "Unity 2D physics", "Animator"],
      gallery: [
        { src: ITCH("aW1hZ2UvMzU3MTU2Ni8yMTI2MzE0OS5wbmc=/original/%2BZ4cES.png"), caption: "" },
        { src: ITCH("aW1hZ2UvMzU3MTU2Ni8yMTI2MzE1MC5wbmc=/original/LvAY4c.png"), caption: "" },
        { src: ITCH("aW1hZ2UvMzU3MTU2Ni8yMTI2MzE1Mi5wbmc=/original/wk%2FcvN.png"), caption: "" },
        { src: ITCH("aW1hZ2UvMzU3MTU2Ni8yMTI2MzE1My5wbmc=/original/OEvMH%2B.png"), caption: "" }
      ],
      credits: [
        { label: "Tileset & characters", name: "xzany", url: "https://xzany.itch.io" },
        { label: "Music", name: "hizumi-tail", url: "https://hizumi-tail.itch.io" },
        { label: "SFX", name: "tommusic", url: "https://tommusic.itch.io" }
      ]
    }
  },
  {
    slug: "whispering-valley",
    title: "Whispering Valley",
    summary: "Cozy 2D farming game with day progression, crops, inventory and storage.",
    role: "Game Developer",
    year: 2025,
    team: "Solo",
    tags: ["Unity", "C#", "2D", "Farming"],
    cover: ITCH("aW1hZ2UvMzYwNjAyNi8yMTQ4MTcyMC5wbmc=/original/mYer5N.png"),
    preview: null,
    accent: "#6a994e",
    featured: true,
    details: {
      engine: "Unity",
      platforms: ["Web (HTML5)"],
      status: "Demo v0.5",
      scarecrow: true,   // the cat guards a strawberry plant from a crow after the title (see titleHTML in project.js)
      duration: "25 days",
      controls: "WASD move · Mouse to use tools",
      links: [
        { label: "Play in browser", url: "https://eyup-guzel.itch.io/whispering-valley-demo" },
        { label: "Source on GitHub", url: "https://github.com/eyupguzel/Whispering-Valley-Source-Code" }
      ],
      glance: {
        pitch: "A cozy farming game where time never stands still: the clock keeps ticking, crops only grow if you water them, and the calendar rolls through the seasons.",
        points: [
          { value: "25 days", label: "solo, from empty project to playable demo" },
          { value: "1 clock", label: "drives the light, the soil, the crops and the calendar" },
          { value: "Any crop", label: "grows on one shared system, added as data" }
        ]
      },
      overview: [
        "Whispering Valley is a cozy pixel-art farming game: till the soil, plant seeds, water them, harvest, chop trees and fill your chests while the days and seasons roll by.",
        "I built it solo in 25 days and put that time into the systems underneath rather than content. One day system drives the whole world, and one crop system can grow any number of harvestable plants. All gameplay code is mine; the art is the Farm RPG asset pack by EmanuelleDev (see Credits)."
      ],
      crops: {
        intro: "In the game, a planted crop moves one stage forward on every new day it was watered, and its last stage is the one you can harvest. Strawberry is the crop in the current demo, but a crop is only data, so the same system grows anything. Here it runs through six crops from three seasons:",
        soil: "assets/whisper/soil.png",
        items: [
          { name: "Strawberry", season: "Spring", src: "assets/whisper/strawberry.png", frames: 8, stages: [0, 1, 2, 3, 4, 5], produce: 7 },
          { name: "Carrot", season: "Spring", src: "assets/whisper/carrot.png", frames: 8, stages: [0, 1, 2, 3, 4, 5], produce: 7 },
          { name: "Cabbage", season: "Spring", src: "assets/whisper/cabbage.png", frames: 8, stages: [0, 1, 2, 3, 4, 5, 6], produce: 7 },
          { name: "Tomato", season: "Summer", src: "assets/whisper/tomato.png", frames: 10, stages: [0, 1, 2, 3, 4, 5, 6], produce: 9 },
          { name: "Pumpkin", season: "Fall", src: "assets/whisper/pumpkin.png", frames: 8, stages: [0, 2, 3, 4, 5], produce: 7 },
          { name: "Beetroot", season: "Fall", src: "assets/whisper/beetroot.png", frames: 8, stages: [0, 1, 2, 3, 4, 5], produce: 7 }
        ]
      },
      trees: {
        intro: "Trees work the same way: each tree is described once (its growth stages, a look for every season, whether it can be chopped and how much wood it gives) and the same system runs them all. Here one grows up, lives through the seasons, and comes down after five swings of the axe:",
        src: "assets/whisper/birch.png",
        axe: { src: "assets/whisper/farmer-axe.png", frames: 6 },
        stages: [
          { name: "Seedling", frame: 0 },
          { name: "Sapling", frame: 1, grew: "It grew into a sapling." },
          { name: "Medium", frame: 2, grew: "It grew into a young tree. Big enough to chop now." },
          { name: "Big", frame: 3, seasons: { Summer: 3, Fall: 4, Winter: 5 }, grew: "Fully grown. Now watch it change with the seasons." },
          { name: "Stump", frame: 6 }
        ]
      },
      contributions: [
        "A day system with a clock, calendar, seasons and day-to-night lighting that the whole game runs on",
        "One crop system for any number of harvestable plants, plus trees that grow, change with the seasons and can be chopped down",
        "A farm where every tile can be dug, watered and planted and remembers its own state",
        "Tools, an inventory with a hotbar and chests, and drag-and-drop between them"
      ],
      learnings: [
        "Building a game around one day system: once the clock just announces each new hour and day and everything else listens, adding a feature that depends on time stops touching the rest of the game.",
        "Designing one system for many things instead of one thing at a time: describing crops, trees and items as data means the next plant is a new asset with its sprites, not new code.",
        "Splitting the world into layers and simple rules: separate layers for dug soil, wet soil and crops, and one place that decides what can happen on a tile, kept the farm predictable as it grew.",
        "Making behaviour swappable: walking, sleeping and each tool animation as interchangeable pieces let me add actions without rewriting the character."
      ],
      systems: {
        intro: "The six systems that make the game work, each in plain words: what the player sees, how it works behind the scenes, and why it was built that way. Click any of them to open it:",
        items: [
          {
            title: "Time & calendar",
            sees: "A clock that keeps moving, and days, months and seasons that change on their own.",
            how: [
              "One central clock runs the in-game time at a Stardew Valley-like pace: a full day, from morning until bedtime, passes in about a quarter of an hour of real play.",
              "Each time an hour or a day passes, it sends out a short announcement. The on-screen clock, the lighting, the soil and the crops all listen for it and update themselves.",
              "The light slowly changes colour through the day, so evenings get warmer and nights get darker without anyone setting it by hand.",
              "Going to bed jumps the clock to the next morning, and everything reacts as if the night really passed."
            ],
            why: "Only one thing in the game keeps time. New features that depend on time just listen in, so nothing gets out of sync.",
            parts: ["TimeManager", "CalendarDate", "LightManager", "Event bus"]
          },
          {
            title: "The farm grid",
            sees: "Every patch of soil can be dug, watered and planted, and it remembers its own state.",
            how: [
              "The farm is made of square tiles, drawn as four see-through layers stacked on top of each other: grass, dug soil, wet soil and crops.",
              "Each tile keeps a small record of itself: dug or not, watered or not, planted or not.",
              "When the game starts it makes a list of which tiles can be dug, so a click on the field gets an instant answer instead of a search across the whole map.",
              "Every morning the wet layer is cleared, so watering becomes a daily job."
            ],
            why: "Fast and predictable no matter how big the farm gets, and each layer can change without disturbing the others.",
            parts: ["GridManager", "SoilService", "Tilemaps"]
          },
          {
            title: "Crops",
            sees: "Seeds grow day by day into something you can harvest, but only if you water them.",
            how: [
              "Each crop is described in a settings file: its name, price, which seasons it grows in, its growth stages and the chance of a higher-quality harvest.",
              "A planted tile only remembers two things: which crop it is and which stage it has reached.",
              "Each new day, every crop that was watered moves up one stage. Crops that weren't watered stay where they are."
            ],
            why: "Adding a new crop means filling in a settings file and adding its pictures. The growing logic stays the same, which makes the game easy to expand.",
            parts: ["CropData", "Growth stages", "ScriptableObjects"]
          },
          {
            title: "Tools & items",
            sees: "Pick a hoe, a watering can, an axe or a bag of seeds from the toolbar and use it.",
            how: [
              "Everything you can carry is an item with a name, an icon and a rule for how many can stack together.",
              "All tools follow the same simple rule: \"here is a tile, do your job on it\". The hoe digs, the watering can waters, the seed bag plants.",
              "Each tool also brings its own animation, so the character always moves the right way for the tool in hand."
            ],
            why: "A new tool only needs to describe what it does. Nothing else in the game has to change to support it.",
            parts: ["Item", "ToolItem", "Toolbar"]
          },
          {
            title: "Inventory & chests",
            sees: "Drag items between the toolbar, the backpack and chests, and matching items stack together.",
            how: [
              "The toolbar, the backpack and every chest are the same kind of container, just with a different number of slots (the toolbar has 8).",
              "New items first fill up existing stacks of the same thing, and only then take an empty slot.",
              "Dragging only lets you drop an item into an empty slot or onto a matching stack with room left.",
              "Whenever anything changes, the screen redraws itself automatically."
            ],
            why: "One set of rules for every container means the backpack and chests always behave the same, and the screen can never show the wrong numbers.",
            parts: ["InventoryService", "ChestService", "Drag & drop"]
          },
          {
            title: "The player",
            sees: "Walk around, use tools, and go to bed at the end of the day.",
            how: [
              "The character's behaviour (walking, using a tool, sleeping) is made of swappable pieces.",
              "Using a tool or going to bed swaps in a different piece for a moment, then puts the previous one back when it's done.",
              "Money and health are kept separately, and the screen updates whenever they change."
            ],
            why: "New actions such as fishing or riding can be added as new pieces without rewriting the character.",
            parts: ["PlayerController", "Movement & animation strategies", "PlayerStats"]
          }
        ]
      },
      stack: ["Unity", "C#", "Tilemaps", "Event bus", "Strategy pattern", "ScriptableObjects", "URP 2D lights"],
      gallery: [
        { src: ITCH("aW1hZ2UvMzYwNjAyNi8yMTQ4MTcyMC5wbmc=/original/mYer5N.png"), caption: "" },
        { src: ITCH("aW1hZ2UvMzYwNjAyNi8yMTQ4MTcyMi5wbmc=/original/pbfRIg.png"), caption: "" },
        { src: ITCH("aW1hZ2UvMzYwNjAyNi8yMTQ4MTcyOS5wbmc=/original/ksrT4x.png"), caption: "" },
        { src: ITCH("aW1hZ2UvMzYwNjAyNi8yMTQ4MTczNC5wbmc=/original/SusKjH.png"), caption: "" }
      ],
      credits: [
        { label: "Art (Farm RPG asset pack)", name: "EmanuelleDev", url: "https://emanuelledev.itch.io" }
      ]
    }
  },
  {
    slug: "builder-defender",
    title: "Builder Defender",
    summary: "Top-down 2D strategy and survival: gather resources, build a base and hold out against endless enemies. Started from a course, then extended with my own systems.",
    role: "Game Developer",
    year: 2025,
    team: "Solo",
    tags: ["Unity", "C#", "2D", "Strategy"],
    cover: ITCH("aW1hZ2UvMzQxMjczMi8yMDM2ODUyMi5wbmc=/original/yQ04CZ.png"),
    preview: null,
    accent: "#bc6c25",
    featured: false,
    details: {
      engine: "Unity",
      platforms: ["Web (HTML5)"],
      status: "Released",
      links: [
        { label: "Play in browser", url: "https://eyup-guzel.itch.io/builder-defender-game" },
        { label: "Source on GitHub", url: "https://github.com/eyupguzel/Builder-Defender" }
      ],
      glance: {
        pitch: "Build harvesters and towers, protect your headquarters, and survive as the nights get darker and the enemies get tougher.",
        points: [
          { value: "6", label: "systems I added on top of the course" },
          { value: "Every minute", label: "a tougher enemy type can join the attack" },
          { value: "2 min", label: "for day to fade into night, and back" }
        ]
      },
      overview: [
        "Builder Defender is a top-down survival strategy game. You place harvesters next to trees, stone and gold to collect resources, spend them on towers and walls, and keep your headquarters standing while enemies keep coming from every side.",
        "It started from Code Monkey's Builder Defender course, which provided the foundation: resource harvesting, placing buildings, tooltips, and repairing or demolishing buildings. I then used it as a base to practise designing my own systems: a day and night cycle, building upgrades, enemies that find their way with a navigation mesh, an enemy state machine, difficulty that rises over time, and an end-of-game summary."
      ],
      contributions: [
        "A day and night cycle that dims the whole world, with street lights and building lights that switch on by themselves at night",
        "Building upgrades: each level costs resources and raises the building's health and damage",
        "Enemies that walk around obstacles to their target using a 2D navigation mesh, and turn to attack nearby buildings on the way",
        "An enemy state machine for running, attacking and dying, each with its own animation",
        "Difficulty that rises over time: enemies arrive faster, and tougher enemy types join as the minutes pass",
        "An end-of-game summary of the resources you gathered and the enemies you defeated"
      ],
      systems: {
        intro: "The systems I added, in plain words: what the player sees, how it works behind the scenes, and why it was built that way. Click any of them to open it:",
        items: [
          {
            title: "Day & night",
            sees: "The world slowly darkens into night, and lights come on across the base.",
            how: [
              "One global light fades from full daylight to a dim night over two minutes, then back again, on a loop.",
              "Each time day turns to night or night to day, the cycle sends out a single announcement.",
              "Street lights and building lights listen for it and switch themselves on at night and off in the morning, including the lamp animation."
            ],
            why: "New lights or night-time effects only need to listen for that one announcement. The cycle never needs to know they exist.",
            parts: ["DayNightCycle", "StreetLight", "BuildingLight", "URP 2D lights"]
          },
          {
            title: "Building upgrades",
            sees: "Spend resources to level a building up and make it stronger.",
            how: [
              "Every upgradeable building has a list of levels stored as data, each with its own cost, health and damage.",
              "Upgrading checks that you can afford the next level, takes the resources, and applies the new level's numbers.",
              "Buildings that can't be upgraded simply keep their single set of stats."
            ],
            why: "Balancing a building, or giving it more levels, is done by editing data instead of code.",
            parts: ["Building", "BuildingLevelDataSO", "ResourceManager"]
          },
          {
            title: "Enemy pathfinding & targeting",
            sees: "Enemies walk around walls and trees, and stop to attack buildings in their way.",
            how: [
              "The map has a 2D navigation mesh, so each enemy can ask for a route around obstacles instead of walking in a straight line.",
              "Every enemy heads for your headquarters, but a few times a second it looks around, and if a building is close it attacks that first.",
              "Enemies are only placed where there is free space, so a wave never spawns inside a wall."
            ],
            why: "Enemies feel smarter and your base layout really matters, since walls and towers change the routes they take.",
            parts: ["Enemy", "NavMeshAgent", "NavMeshPlus (2D)"]
          },
          {
            title: "Enemy behaviour",
            sees: "Enemies run, swing their weapons and fall, each with the right animation.",
            how: [
              "Each enemy is always in exactly one state: running, attacking or dying.",
              "Each state starts its own animation and decides when to move on, for example from attacking back to running when the target is gone.",
              "Dying is a final state, so a defeated enemy can never accidentally keep fighting."
            ],
            why: "Behaviour stays easy to follow and extend: a new action is a new state, not more conditions piled into one script.",
            parts: ["IState", "RunningState", "SlashingState", "DyingState"]
          },
          {
            title: "Rising difficulty",
            sees: "The longer you survive, the faster and tougher the waves get.",
            how: [
              "The time between enemy spawns shrinks as the game goes on, down to a fifth of the starting gap.",
              "Enemy types are ordered from weakest to strongest. Each passing minute unlocks the next one, and every spawn is picked at random from the types unlocked so far.",
              "Enemy types are kept as data, grouped by level, so adding a new enemy or tier doesn't require new code."
            ],
            why: "A smooth difficulty curve that keeps pressure on without sudden spikes, and is easy to tune.",
            parts: ["EnemyWaveManager", "EnemyTypeData", "EnemiesSO"]
          },
          {
            title: "End-of-game summary",
            sees: "When the headquarters falls, a summary shows what you gathered and who you defeated.",
            how: [
              "Throughout the game, every resource collected and every enemy defeated is counted by type.",
              "The summary screen reads those counts at the end and lists them."
            ],
            why: "It gives the player a sense of progress and a reason to try to beat their last run.",
            parts: ["SummaryManager", "GameOverUI"]
          }
        ]
      },
      learnings: [
        "Using a course as a starting point and then designing my own systems on top of it, which taught me where a codebase is easy to extend and where it isn't.",
        "Event-driven design in practice: one day and night announcement that any number of lights can react to.",
        "Moving from straight-line movement to real pathfinding with a navigation mesh, and from scattered conditions to a clean state machine.",
        "Tuning a difficulty curve with a few numbers and data, instead of hard-coding waves."
      ],
      stack: ["Unity", "C#", "NavMesh (2D)", "State machine", "ScriptableObjects", "URP 2D lights"],
      gallery: [
        { src: ITCH("aW1hZ2UvMzQxMjczMi8yMDM2ODUyMi5wbmc=/original/yQ04CZ.png"), caption: "" },
        { src: ITCH("aW1hZ2UvMzQxMjczMi8yMDM2ODUyNy5wbmc=/original/hNOsT2.png"), caption: "" },
        { src: "https://raw.githubusercontent.com/eyupguzel/Builder-Defender/HEAD/Images/Ss_1.png", caption: "" },
        { src: "https://raw.githubusercontent.com/eyupguzel/Builder-Defender/HEAD/Images/Ss_2.png", caption: "" }
      ],
      credits: [
        { label: "Based on", name: "Code Monkey's Builder Defender course", url: "https://unitycodemonkey.com" },
        { label: "Tileset & characters", name: "CraftPix", url: "https://craftpix.net" },
        { label: "2D navigation mesh", name: "NavMeshPlus", url: "https://github.com/h8man/NavMeshPlus" }
      ]
    }
  },
  {
    slug: "deck-builder",
    title: "Deck Builder",
    summary: "Space deck-building tower defense built by a team of six at UDO Games. I built the combat and the A* pathfinding.",
    role: "Gameplay Programmer",
    year: 2025,
    team: "6 people · UDO Games internship",
    tags: ["Unity", "C#", "3D", "Tower Defense", "Team"],
    cover: "assets/deck/cover.jpg",
    preview: null,
    accent: "#2ea8ff",
    featured: true,
    details: {
      engine: "Unity",
      duration: "1 week",
      status: "Internship project",
      links: [
        { label: "Team repo on GitHub", url: "https://github.com/YunusTurna/UDOEkip1Proje" }
      ],
      glance: {
        pitch: "A space-themed deck-building tower defense, made by a team of six during my internship at UDO Games. Play cards to put troops and towers on the board, and enemies find their way around them to attack.",
        points: [
          { value: "1 week", label: "internship sprint, first commit to playable build" },
          { value: "6", label: "people: 4 developers, 1 artist, 1 designer" },
          { value: "A*", label: "pathfinding I wrote from scratch" }
        ]
      },
      overview: [
        "Before each battle you pick a hand of cards: troops, towers, mines and barricades. Mana fills up over time, and you spend it to drop cards onto a grid while waves of enemies march on your main tower. After every wave you choose a reward, such as a new card or an upgrade.",
        "I was one of four developers, and my job was the gameplay systems: how towers, troops and enemies find and attack each other, how enemies find their way across the board, and an architecture flexible enough that the rest of the team could keep adding new units on top of it."
      ],
      contributions: [
        "Combat between towers, troops and enemies: choosing a target, attacking, taking damage and dying",
        "An A* pathfinding algorithm on the game grid, so enemies reach your buildings by the shortest route around anything in the way",
        "Live re-routing: placing a card changes the board, and every enemy plans a new path",
        "A flexible unit architecture: every unit is built from movement, attack and health parts plus a state machine, so new troops and enemies reuse the same code",
        "Object pooling for enemies and projectiles, and the enemy spawn system"
      ],
      pathfinding: {
        intro: "This is the A* algorithm from the game, running here on the same rules: a grid where occupied cells are blocked, four directions of movement, and the distance to the target as the guide. Watch it search, find the shortest route, then re-plan when a troop is dropped in the way:",
        cols: 15, rows: 9,
        start: [0, 4], goal: [14, 4],
        rocks: [[3, 1], [3, 2], [3, 3], [6, 3], [6, 4], [6, 5], [7, 5], [7, 6], [7, 7], [10, 0], [10, 1], [10, 2], [11, 6], [4, 7], [12, 3]],
        tower: "assets/deck/card-tower.png",
        units: ["assets/deck/card-knight.png", "assets/deck/card-guard.png", "assets/deck/card-wire.png"]
      },
      systems: {
        intro: "The systems I built, in plain words: what the player sees, how it works behind the scenes, and why it was built that way. Click any of them to open it:",
        items: [
          {
            title: "Units built from parts",
            sees: "Enemies and troops that move, fight and die, each in its own way.",
            how: [
              "Every unit is put together from three parts: one that moves it, one that attacks and one that tracks its health.",
              "A small state machine switches each unit between standing still, moving and attacking, and plays the matching animation.",
              "A new unit only rewrites the part that makes it different. A land mine, for example, keeps everything else and only changes how it attacks: it goes off on the first enemy that steps close.",
              "Towers, troops and enemies all follow the same two simple contracts, so any attacker can hit any target."
            ],
            why: "My teammates could add new troops and enemies on top of these parts without touching the combat code.",
            parts: ["BaseMovementHandler", "BaseAttackHandler", "BaseHealthHandler", "EnemyStateMachine", "IBuild / IEnemy"]
          },
          {
            title: "Pathfinding",
            sees: "Enemies walk around everything on the board to reach your buildings.",
            how: [
              "The board is a grid. Cells taken by a card or by the terrain are blocked.",
              "A* starts at the enemy and keeps exploring the cell that looks cheapest: the steps taken so far plus the distance still left to the target. That points the search straight at the goal instead of checking the whole map.",
              "When it reaches the target, it walks back through the cells it came from to build the route, and the enemy follows it point by point."
            ],
            why: "It always finds the shortest route, quickly, for whatever layout the player builds.",
            parts: ["Pathfinding", "Node", "GridSystem"]
          },
          {
            title: "Re-routing when the board changes",
            sees: "Drop a card in an enemy's way and it walks around it.",
            how: [
              "Placing a card marks its cells as taken and sends out a single \"the board changed\" announcement.",
              "Every enemy listens for it, throws away its old route and picks its target again.",
              "Each enemy picks one of the two closest buildings at random, so a wave doesn't all pile onto the same one."
            ],
            why: "One announcement when something changes, instead of every enemy checking the board every frame.",
            parts: ["EventManager", "DraggableUnitCard", "BaseMovementHandler"]
          },
          {
            title: "Targeting & combat",
            sees: "Towers and troops shoot the nearest enemy, and enemies fight back.",
            how: [
              "Every attacker looks around itself within its attack range and picks the closest target that is still alive.",
              "Damage lands at the exact moment of the attack animation, so hits always match what you see.",
              "Towers fire projectiles that fly to the target, and a unit whose health runs out is switched off so it can be reused."
            ],
            why: "The same targeting rules work for every unit, so new units behave correctly from day one.",
            parts: ["BaseTroopAttackHandler", "MainTower", "Projectile"]
          },
          {
            title: "Object pooling & spawning",
            sees: "Waves of enemies and streams of projectiles, without stutter.",
            how: [
              "Enemies and projectiles are created once at the start and reused: hidden when they are done, shown again when needed.",
              "The spawn system places each enemy on a random free spawn cell, so a wave never starts stacked on one spot.",
              "When all enemies are defeated, the pool is cleared for the next round."
            ],
            why: "Creating and destroying objects in the middle of a fight causes hiccups, especially on phones. Reusing them keeps the game smooth.",
            parts: ["ObjectPool", "EnemySpawnSystem", "GameManager"]
          }
        ]
      },
      learnings: [
        "Working on one codebase with five other people: branches, daily merges and resolving conflicts, and writing base classes clear enough that teammates could build on them without asking me.",
        "Writing A* myself instead of using a ready-made tool, which taught me why the distance guess matters and how a grid keeps pathfinding simple and fast.",
        "Designing for change: when the board changes, announce it once and let everything that cares react, instead of having every enemy keep checking.",
        "Splitting units into small parts, so adding a new troop or enemy means writing only what is new about it."
      ],
      stack: ["Unity", "C#", "A* pathfinding", "State machine", "Object pooling", "ScriptableObjects", "Git (team)"],
      credits: [
        { label: "Team", name: "6 people at UDO Games: 4 developers, 1 artist, 1 designer" },
        { label: "Card and UI art", name: "The team's artist" }
      ]
    }
  }
];
