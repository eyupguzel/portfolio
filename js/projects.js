// Single source of truth for all projects.
// - Homepage shows projects with `featured: true` (in this order).
// - projects.html lists all of them.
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
    details: (window.PROJECT_DETAILS || {}).cubely
  },
  {
    slug: "passenger-flow",
    title: "Passenger Flow",
    summary: "In-development project built from day one around clean software design and memory-conscious code.",
    role: "Game Developer",
    year: 2026,
    team: "Solo",
    tags: ["Unity", "C#", "Architecture", "In Development"],
    cover: null,
    preview: null,
    accent: "#2a9d8f",
    featured: true,
    details: {
      engine: "Unity",
      status: "In development",
      overview: [
        "While developing Cubely I read Agile Principles, Patterns, and Practices in C#, A Philosophy of Software Design and Pro .NET Memory Management. Some of those ideas would have required extensive refactoring to apply to the existing game.",
        "Passenger Flow is where I apply those lessons from the very beginning — particularly in software design and memory management. TODO: describe the game itself."
      ],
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
      controls: "W A D · Left / Right click",
      links: [
        { label: "Play in browser", url: "https://eyup-guzel.itch.io/katana-chase-demo-v1" },
        { label: "Source on GitHub", url: "https://github.com/eyupguzel/Katana-Chase-Source-Code" }
      ],
      overview: [
        "Katana Chase is a 2D action platformer. I created enemy types with different behaviours and implemented the game's combat mechanics."
      ],
      contributions: [
        "Implemented the player's melee combat",
        "Created multiple enemy types with distinct behaviours",
        "TODO: add more detail"
      ],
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
      status: "Demo v0.5 · In development",
      links: [
        { label: "Play in browser", url: "https://eyup-guzel.itch.io/whispering-valley-demo" },
        { label: "Source on GitHub", url: "https://github.com/eyupguzel/Whispering-Valley-Source-Code" }
      ],
      overview: [
        "Whispering Valley is a pixel-art farming game. I built its core simulation systems: time, crops, inventory and daily routines."
      ],
      contributions: [
        "Calendar and day progression system",
        "Crop growing and harvesting mechanics",
        "Inventory with chest storage",
        "Daily activities such as sleeping"
      ],
      gallery: [
        { src: ITCH("aW1hZ2UvMzYwNjAyNi8yMTQ4MTcyMC5wbmc=/original/mYer5N.png"), caption: "" },
        { src: ITCH("aW1hZ2UvMzYwNjAyNi8yMTQ4MTcyMi5wbmc=/original/pbfRIg.png"), caption: "" },
        { src: ITCH("aW1hZ2UvMzYwNjAyNi8yMTQ4MTcyOS5wbmc=/original/ksrT4x.png"), caption: "" },
        { src: ITCH("aW1hZ2UvMzYwNjAyNi8yMTQ4MTczNC5wbmc=/original/SusKjH.png"), caption: "" }
      ],
      credits: [
        { label: "Tileset", name: "Farm RPG by emanuelledev", url: "https://emanuelledev.itch.io/farm-rpg" }
      ]
    }
  },
  {
    slug: "builder-defender",
    title: "Builder Defender",
    summary: "Top-down 2D strategy/survival game: gather resources, build and defend.",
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
      overview: ["TODO: short write-up."],
      gallery: [
        { src: ITCH("aW1hZ2UvMzQxMjczMi8yMDM2ODUyMi5wbmc=/original/yQ04CZ.png"), caption: "" },
        { src: ITCH("aW1hZ2UvMzQxMjczMi8yMDM2ODUyNy5wbmc=/original/hNOsT2.png"), caption: "" }
      ],
      credits: [
        { label: "Tileset & characters", name: "CraftPix", url: "https://craftpix.net" }
      ]
    }
  }
];
