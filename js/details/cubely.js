// Detail page content for Cubely: Block Puzzle.
// Written for two readers: recruiters/HR (plain language, visuals, outcomes)
// and engineers (code is tucked into collapsible "Under the hood" boxes).
window.PROJECT_DETAILS = window.PROJECT_DETAILS || {};

(function () {
  const PLAY = (id, w) => `https://play-lh.googleusercontent.com/${id}=w${w}`;
  const SHOTS = [
    "94Ghdzizio9aSFCP88qd5SGt-BuaTbl_loQ6cs0wGiewAsN40HW7LtTuilSM4rdLQ2C54MbhXHlRgA48SWF9Ig",
    "OwvmQ9SFCPySgD_sffWlQTnGIOVcnf0owkD1H3NbOWRbQSWFjP7ky8Xmv5_hOfn3Hd3YIGdid2l0eqkPzKFduQ",
    "b0JqQ1F-ObQ6IWHJB6nTLGvPc2ePIPhOrMbfOp6r_op0vMeuUNnGdHuVVMqt9iIWnbY5xQe-b16rrD1tjPAs",
    "zG-dFzgGh3m9APXg9MG7eN-b8uZaYUNvSheSe6runuI3CE_J5az8dt0xCp3fveL_5yDduoNFbVP0yWSQfoozqg",
    "nqXcR6C8F1nRBIQgbUnUNdmHDAxXZCfmOAlpFC-ZFj9Q8exw8C0tG7dHvNZjogORXFD_s5Yr6WREVCpxrrw8",
    "6-f885-_OcW8mx8KkiI47wT56wy4ys24CDY6VjiwHLKTS4sWTslc6NbNC_Oita3kj42zvteO57lFEWoyhrFe"
  ];
  const A = "assets/cubely/";
  const O = A + "obstacles/";
  const V = A + "vfx/";
  // Gameplay clips go in assets/cubely/clips/ (mp4 preferred, gif also works).
  // Set an obstacle's `clip` (plays on hover) or a highlight's `image` to the file path.

  // Break effects recreated from the game's own Unity particle systems
  // (Prefabs/Effects/BreakEffects): same textures, burst counts, start size,
  // start speed and rotation ranges, 1 s lifetime, 30° cone, gravity 1.
  // Sizes/speeds are in Unity units; 1 unit ≈ one board cell.
  const P = (tex, count, size, speed, rot = 90) => ({ tex, count, size, speed, rot });
  const VFX = {
    gem:   { states: [O + "gem-red.png", null],
             systems: [P(V + "gem-red.png", 1, [0.175, 0.2], [0.8, 1.25]), P(V + "stone.png", 4, [0.025, 0.125], [0.8, 1.25])] },
    chain: { states: [O + "chain.png", null],
             systems: [P(V + "chain.png", 4, [0.5, 0.53], [0.8, 1.25])] },
    // Grass plays on a 3×3 mini board, following GrassCellBehavior:
    // clearing dark grass turns it light and spreads light grass to its four
    // neighbours (left/right/up/down) after spreadDuration 0.25 s; light grass
    // breaks on the next clear and does not spread.
    grass: { kind: "spread", dark: O + "grass-dark.png", light: O + "grass-light.png", spreadDelay: 0.25,
             board: [
               [A + "block-yellow.png", A + "block-orange.png", null],
               [A + "block-green.png", "grass", null],
               [null, A + "block-darkblue.png", A + "block-pink.png"]
             ],
             systems: [P(V + "leaf.png", 5, [0.125, 0.225], [1, 1.5])] },
    ice:   { states: [O + "ice-0.png", O + "ice-1.png", O + "ice-2.png", null],
             systems: [P(V + "ice.png", 5, [0.1, 0.15], [1, 1.5])] },
    wood:  { states: [O + "wood-0.png", O + "wood-1.png", O + "wood-2.png", null],
             systems: [P(V + "wood.png", 4, [0.125, 0.225], [1, 1.5])] },
    lock:  { states: [O + "lock.png", null],
             systems: [P(V + "lock-1.png", 1, [0.2, 0.2], [0.8, 1.25], 30), P(V + "lock-2.png", 1, [0.2, 0.2], [0.8, 1.25], 30), P(V + "lock-3.png", 1, [0.2, 0.2], [0.8, 1.25], 30)] }
  };

  window.PROJECT_DETAILS.cubely = {
    engine: "Unity 6 · URP",
    platforms: ["Android"],
    status: "Live on Google Play",
    links: [
      { label: "Get it on Google Play", url: "https://play.google.com/store/apps/details?id=com.likapa.cubely_blockpuzzle" }
    ],
    video: null,
    // Sleeping cat lying on top of this part of the title (decoration in the page header)
    nap: { on: "C" },
    // Gameplay videos (the UA test ad creatives) shown side by side at the top.
    // Drop the files into assets/cubely/ads/ with these names; missing files are
    // skipped automatically and the screenshots below are shown instead.
    heroVideos: [
      { src: A + "ads/ad-1.mp4", caption: "" },
      { src: A + "ads/ad-2.mp4", caption: "" },
      { src: A + "ads/ad-3.mp4", caption: "" },
      { src: A + "ads/ad-4.mp4", caption: "" }
    ],
    heroShots: SHOTS.slice(0, 4).map((id) => PLAY(id, 720)),

    // ---------- 1. At a glance (the part every recruiter reads) ----------
    glance: {
      pitch: "I designed, built and shipped a complete mobile puzzle game on my own — then put it in front of real players through Voodoo's publishing test.",
      points: [
        { value: "Solo", label: "Design, code, level design & polish" },
        { value: "100", label: "Levels, built with my own editor tool" },
        { value: "4", label: "Major iterations, each one deeper in architecture" },
        { value: "Voodoo", label: "Market-tested with real players" }
      ]
    },

    // ---------- The journey: how the project grew beyond its plan ----------
    journey: {
      intro: [
        "I started Cubely planning to finish it in two months. It took longer, and that turned out to be the most valuable part of the project. Better code alone was not enough to make a good game. I also had to become the game designer, the artist and the person thinking about the product. A game stands on four legs, like a chair, and on this one I had to be all four."
      ],
      legs: [
        { title: "Engineering", body: "Architecture, gameplay systems and performance" },
        { title: "Game design", body: "Rules, difficulty and a 100-level journey" },
        { title: "Art", body: "Visual style, effects and the polish that makes it feel good" },
        { title: "Product", body: "Researching the market and what keeps players coming back" }
      ],
      outro: [
        "Along the way I rebuilt the game through four major iterations, and each one took my software architecture a level deeper. It was demanding, technically and mentally, and it taught me what it takes to carry a project past its original plan and still ship it."
      ]
    },

    overview: [
      "Cubely is a level-based block puzzle. Players drag shapes onto the board and clear full rows and columns. Every level has a goal — reach a score, or collect obstacles hidden on the board — and new obstacles are introduced one at a time over 100 levels.",
      "I joined Voodoo Academy in the final stretch of development. There I integrated Voodoo's analytics SDK and ran a user acquisition test to see how real players responded."
    ],

    // ---------- 2. Obstacles ----------
    obstacles: {
      intro: "Each obstacle changes how you think about the board. Hover or tap a card to break it — the effects use the game's own particle art and settings.",
      items: [
        { key: "gem", name: "Gemstones", clip: null, vfx: VFX.gem, img: O + "gem-red.png", alt: O + "gem-orange.png", unlock: 5,
          desc: "Clear the line a gemstone sits on to collect it. Most levels ask you to collect a number of them." },
        { key: "chain", name: "Chain", clip: null, vfx: VFX.chain, img: O + "chain.png", base: A + "block-darkblue.png", overlay: true, unlock: 21,
          desc: "Wraps around a block. Clear its line once to break the chain, again to clear the block." },
        { key: "grass", name: "Grass", clip: null, vfx: VFX.grass, img: O + "grass-dark.png", alt: O + "grass-light.png", unlock: 36,
          desc: "Clearing thick grass doesn't remove it — it thins out and spreads to the four cells around it. Light grass breaks on the next clear." },
        { key: "ice", name: "Ice", clip: null, vfx: VFX.ice, frames: [O + "ice-0.png", O + "ice-1.png", O + "ice-2.png"], base: A + "block-pink.png", overlay: true, unlock: 61,
          desc: "Freezes a block. It cracks a little with every clear and takes three hits to break." },
        { key: "wood", name: "Wooden box", clip: null, vfx: VFX.wood, frames: [O + "wood-0.png", O + "wood-1.png", O + "wood-2.png"], unlock: 71,
          desc: "A crate that takes up space on the board. Comes in 1-, 2- and 3-hit versions." },
        { key: "lock", name: "Key & lock", clip: null, vfx: VFX.lock, img: O + "lock.png", alt: O + "key.png", base: A + "block-yellow.png", overlay: true, unlock: null,
          desc: "A locked block stays shut until you clear the line holding its key." }
      ],
      // "One engine, many obstacles" diagram
      engine: {
        title: "Five obstacles, one piece of code",
        body: "Gemstones, chains, ice and all three wooden boxes are the same 'breakable' behaviour in code. What makes them different is data: how many hits they take, which picture they show, which effect plays. A designer can create a new obstacle by filling in a settings file — no programmer needed.",
        recipe: "Breakable",
        rows: [
          { name: "Red gemstone", img: O + "gem-red.png", hits: 1, mode: "Standalone" },
          { name: "Chain", img: O + "chain.png", hits: 1, mode: "On top of a block" },
          { name: "Ice", img: O + "ice-0.png", hits: 3, mode: "On top of a block" },
          { name: "Wooden box", img: O + "wood-0.png", hits: "1 · 2 · 3", mode: "Standalone" }
        ]
      },
      code: {
        lang: "C#",
        caption: "Every obstacle implements one small interface. A factory builds the right behaviour from its ScriptableObject config, and a per-cell runner stacks, removes and even spawns behaviours on neighbouring cells (that's how grass spreads).",
        snippet: `public interface ICellBehavior
{
    int Priority { get; }
    bool ShouldRemove { get; }
    bool CanPlace();
    bool IsFilled();
    void SetRunner(MonoCellBehaviorRunner runner);
    CellBehaviorConfig Config { get; }
    CellVisualState GetVisualState();
}

// Ice, chain, gemstones and wooden boxes are all this one class —
// they only differ in their config asset.
public class BreakableCellBehaviorConfig : CellBehaviorConfig
{
    public int currentHit;
    public int targetHit;
}`
      }
    },

    // ---------- 3. Progression ----------
    progression: {
      intro: "One new idea at a time. Each obstacle gets its own stretch of levels before the next one arrives, and earlier ones keep coming back in new combinations.",
      total: 100,
      ranges: [
        { from: 1, to: 4, label: "Basics", img: A + "block-green.png" },
        { from: 5, to: 20, label: "Gemstones", img: O + "gem-red.png" },
        { from: 21, to: 35, label: "Chains", img: O + "chain.png" },
        { from: 36, to: 60, label: "Grass", img: O + "grass-dark.png" },
        { from: 61, to: 70, label: "Ice", img: O + "ice-0.png" },
        { from: 71, to: 100, label: "Wooden boxes", img: O + "wood-0.png" }
      ],
      note: "The full plan — every level's goal, obstacles and difficulty — is documented in the repository and was rebalanced as the game grew from 69 to 100 levels."
    },

    // ---------- 4. Adaptive difficulty demo ----------
    difficulty: {
      intro: "When the board gets crowded, the game quietly helps. It watches how full the board is and how many of your pieces no longer fit, turns that into a 'stress' score, and offers simpler shapes as stress rises. Players feel challenged, not stuck — and stuck players are the ones who quit.",
      shapes: [
        { name: "Single", score: 5, cells: [[0,0]] },
        { name: "Domino", score: 12, cells: [[0,0],[1,0]] },
        { name: "Square", score: 12, cells: [[0,0],[1,0],[0,1],[1,1]] },
        { name: "Stairs", score: 12, cells: [[0,0],[1,0],[0,1]] },
        { name: "L", score: 25, cells: [[0,0],[1,0],[0,1],[0,2]] },
        { name: "T", score: 25, cells: [[0,0],[1,0],[2,0],[1,1]] },
        { name: "Z", score: 25, cells: [[0,0],[1,0],[1,1],[2,1]] },
        { name: "Line 3", score: 40, cells: [[0,0],[1,0],[2,0]] },
        { name: "Line 4", score: 40, cells: [[0,0],[1,0],[2,0],[3,0]] },
        { name: "Diagonal", score: 40, cells: [[0,0],[1,1]] },
        { name: "Rectangle", score: 40, cells: [[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]] },
        { name: "Big L", score: 70, cells: [[0,0],[1,0],[2,0],[0,1],[0,2]] },
        { name: "Big diagonal", score: 70, cells: [[0,0],[1,1],[2,2]] },
        { name: "3×3", score: 70, cells: [[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]] }
      ],
      code: {
        lang: "C#",
        caption: "Each difficulty metric (board occupancy, blocked slots) implements IDifficultyMetric with a weight. DifficultyManager combines them into a 0–100 stress score, and the spawner caps shape complexity with a biased curve — the same formula this demo uses.",
        snippet: `float t = stressScore / 100f;
float tBiased = Mathf.Pow(t, 0.75f);
float maxComplexity = Mathf.Lerp(100f, 5f, tBiased);

candidates.Clear();
foreach (ShapeDefinition def in _shapeDefinitions)
    if (def.ComplexityScore <= maxComplexity)
        candidates.Add(def);`
      }
    },

    // ---------- 5. Market test ----------
    metrics: {
      intro: "Voodoo ran paid ads for Cubely and measured how real players behaved. This is how publishers decide which games are worth scaling.",
      items: [
        { value: "$2.19", label: "Cost per install", explain: "What it cost to bring in one player through ads." },
        { value: "17%", label: "Day-1 retention", explain: "Players who came back the day after installing." },
        { value: "19 min", label: "Average playtime", explain: "Time each player spent in the game on average." },
        { value: "114", label: "Players in the test", explain: "Unique users who installed during the test." }
      ]
    },

    stack: ["Unity 6", "C#", "URP", "Zenject (DI)", "DOTween", "UI Toolkit", "Unity Test Framework", "TinySauce", "GameAnalytics"]
  };
})();
