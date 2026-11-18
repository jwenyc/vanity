// The warm skyline behind the signed-out landing page: a slow-rising sun,
// drifting clouds, and three layers of buildings whose windows light up and
// fade. Pure CSS animation (no JavaScript), drawn once on the server from a
// fixed seed so the server and browser always agree on every shape.

const VIEW_W = 1200;
const VIEW_H = 200;

// Small seeded random number generator: same numbers every time.
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A piece of a building: a plain block, or a polygon (for pointed tops).
type Piece =
  | { kind: "rect"; x: number; y: number; w: number; h: number; windows?: boolean }
  | { kind: "poly"; points: string };

type Footprint = { x: number; w: number };

// Heights skew low with an occasional tall tower, like a real skyline.
function skewedHeight(rand: () => number, minH: number, maxH: number, power: number) {
  return minH + Math.round(Math.pow(rand(), power) * (maxH - minH));
}

// Recognizable towers, always drawn at the same spots. Each is described from
// the ground up; `y` is the ground line.
function landmark(kind: "empire" | "chrysler" | "spire" | "freedom" | "slim", x: number): { pieces: Piece[]; foot: Footprint } {
  const g = VIEW_H;
  const rect = (rx: number, top: number, w: number, h: number, windows = false): Piece => ({
    kind: "rect",
    x: rx,
    y: top,
    w,
    h,
    windows,
  });
  if (kind === "empire") {
    // Stepped tiers with a needle on top.
    return {
      foot: { x, w: 52 },
      pieces: [
        rect(x, g - 80, 52, 80, true),
        rect(x + 8, g - 110, 36, 30, true),
        rect(x + 15, g - 132, 22, 22),
        rect(x + 21, g - 148, 10, 16),
        rect(x + 25, g - 176, 2, 28),
      ],
    };
  }
  if (kind === "chrysler") {
    // A stack of arches narrowing to a spire.
    const top = g - 105;
    return {
      foot: { x, w: 34 },
      pieces: [
        rect(x, top, 34, 105, true),
        {
          kind: "poly",
          points: [
            [x + 2, top],
            [x + 4, top - 10],
            [x + 8, top - 20],
            [x + 13, top - 28],
            [x + 17, top - 34],
            [x + 21, top - 28],
            [x + 26, top - 20],
            [x + 30, top - 10],
            [x + 32, top],
          ]
            .map((pt) => pt.join(","))
            .join(" "),
        },
        rect(x + 16, top - 60, 2, 26),
      ],
    };
  }
  if (kind === "spire") {
    // A tall block with a pointed top and a long mast.
    const top = g - 105;
    return {
      foot: { x, w: 40 },
      pieces: [
        rect(x, top, 40, 105, true),
        { kind: "poly", points: `${x},${top} ${x + 40},${top} ${x + 20},${top - 45}` },
        rect(x + 19, top - 73, 2, 28),
      ],
    };
  }
  if (kind === "freedom") {
    // One World Trade: a wide base, a tall tapering shaft with an angled top,
    // and a long spire.
    return {
      foot: { x, w: 36 },
      pieces: [
        rect(x, g - 34, 36, 34),
        rect(x + 3, g - 132, 30, 98, true),
        { kind: "poly", points: `${x + 3},${g - 132} ${x + 33},${g - 132} ${x + 18},${g - 144}` },
        rect(x + 17, g - 192, 2, 48),
      ],
    };
  }
  // A very slim supertall.
  return {
    foot: { x, w: 22 },
    pieces: [rect(x, g - 150, 22, 150, true), rect(x + 6, g - 164, 10, 14)],
  };
}

const SLIM_X = 762;
const FREEDOM_X = 830;

const LANDMARKS = [
  landmark("spire", 330),
  landmark("empire", 540),
  landmark("chrysler", 690),
  landmark("slim", SLIM_X),
  landmark("freedom", FREEDOM_X),
  landmark("slim", 150),
];

function overlapsLandmark(x: number, w: number) {
  return LANDMARKS.some((l) => x < l.foot.x + l.foot.w + 4 && x + w > l.foot.x - 4);
}

function layer(
  seed: number,
  minH: number,
  maxH: number,
  options: { power: number; windows: boolean; details: boolean; avoidLandmarks: boolean },
): Piece[] {
  const rand = seeded(seed);
  const pieces: Piece[] = [];
  let x = -30;
  while (x < VIEW_W + 30) {
    const w = 36 + Math.round(rand() * 56);
    const h = skewedHeight(rand, minH, maxH, options.power);
    const top = VIEW_H - h;
    const gap = Math.round(rand() * 8);
    if (options.avoidLandmarks && overlapsLandmark(x, w)) {
      x += 8;
      continue;
    }
    pieces.push({ kind: "rect", x, y: top, w, h, windows: options.windows });
    if (options.details) {
      // A smaller block stacked on top (a setback), a rooftop water tank, or a mast.
      const roll = rand();
      if (w > 52 && h > 50 && roll < 0.3) {
        pieces.push({
          kind: "rect",
          x: x + Math.round(w * 0.2),
          y: top - Math.round(h * 0.22),
          w: Math.round(w * 0.6),
          h: Math.round(h * 0.22),
          windows: options.windows,
        });
      } else if (roll < 0.55) {
        const tx = x + Math.round(w * 0.3);
        pieces.push({ kind: "rect", x: tx, y: top - 14, w: 9, h: 9 });
        pieces.push({ kind: "poly", points: `${tx - 1},${top - 14} ${tx + 4.5},${top - 19} ${tx + 10},${top - 14}` });
        pieces.push({ kind: "rect", x: tx + 1, y: top - 5, w: 1.6, h: 5 });
        pieces.push({ kind: "rect", x: tx + 6.4, y: top - 5, w: 1.6, h: 5 });
      } else if (h > 80 && roll < 0.7) {
        pieces.push({ kind: "rect", x: x + Math.round(w / 2) - 1, y: top - 16, w: 2, h: 16 });
      }
    }
    x += w + gap;
  }
  return pieces;
}

const BACK = layer(11, 40, 150, { power: 1.7, windows: false, details: false, avoidLandmarks: false });
const MID = layer(23, 36, 125, { power: 1.6, windows: false, details: true, avoidLandmarks: false });
const FRONT = [
  ...layer(37, 24, 90, { power: 1.5, windows: true, details: true, avoidLandmarks: true }),
  ...LANDMARKS.flatMap((l) => l.pieces),
];

type Win = { x: number; y: number; delay: number; duration: number; lit: boolean; twinkle: boolean };

function windows(pieces: Piece[], seed: number): Win[] {
  const rand = seeded(seed);
  const out: Win[] = [];
  for (const b of pieces) {
    if (b.kind !== "rect" || !b.windows) continue;
    for (let y = b.y + 10; y < VIEW_H - 8; y += 14) {
      if (y > b.y + b.h - 8) break;
      for (let x = b.x + 8; x < b.x + b.w - 10; x += 12) {
        out.push({
          x,
          y,
          delay: -Math.round(rand() * 8000),
          duration: 4000 + Math.round(rand() * 5000),
          lit: rand() < 0.42,
          twinkle: rand() < 0.16,
        });
      }
    }
  }
  return out;
}

const WINDOWS = windows(FRONT, 91);

function Shapes({ pieces }: { pieces: Piece[] }) {
  return (
    <>
      {pieces.map((p, i) =>
        p.kind === "rect" ? (
          <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} />
        ) : (
          <polygon key={i} points={p.points} />
        ),
      )}
    </>
  );
}

// Lights on the landmark towers, drawn over the dark silhouettes. The x
// positions match the LANDMARKS list above (g = the ground line).
const G = VIEW_H;
const EMPIRE_X = 540;
const CHRYSLER_X = 690;
const CHRYSLER_TOP = G - 105;
const SPIRE_X = 330;

// Empire State style: the upper tiers and needle change color, one after the
// other from the bottom up.
const EMPIRE_LIGHTS = [
  { x: EMPIRE_X + 8, y: G - 110, w: 36, h: 6, delay: 0 },
  { x: EMPIRE_X + 15, y: G - 132, w: 22, h: 22, delay: 0.5 },
  { x: EMPIRE_X + 21, y: G - 148, w: 10, h: 16, delay: 1 },
  { x: EMPIRE_X + 25, y: G - 176, w: 2, h: 28, delay: 1.5 },
];

// Chrysler style: bands across the crown that light up from the bottom to the
// tip, like the sunburst arches.
const CROWN_BANDS = [
  { x: CHRYSLER_X + 3.2, y: CHRYSLER_TOP - 7, w: 27.6, delay: 0 },
  { x: CHRYSLER_X + 5.6, y: CHRYSLER_TOP - 15, w: 22.8, delay: 0.35 },
  { x: CHRYSLER_X + 9.3, y: CHRYSLER_TOP - 23, w: 15.4, delay: 0.7 },
  { x: CHRYSLER_X + 14.3, y: CHRYSLER_TOP - 31, w: 5.4, delay: 1.05 },
];

// Slow-blinking red aircraft lights on the tallest tips.
const BEACONS = [
  { x: SPIRE_X + 20, y: G - 179, r: 2, delay: 0, color: "#ff6a5a" },
  { x: SLIM_X + 11, y: G - 165, r: 1.8, delay: -1.1, color: "#ff6a5a" },
  { x: 150 + 11, y: G - 165, r: 1.8, delay: -2, color: "#ff6a5a" },
  { x: CHRYSLER_X + 17, y: CHRYSLER_TOP - 61, r: 1.4, delay: -0.6, color: "#ff6a5a" },
  // One World Trade's bright white tip light.
  { x: FREEDOM_X + 18, y: G - 194, r: 2.4, delay: -0.4, color: "#fff4dc" },
];

// One World Trade's angled top glows red, white and blue in turn.
const FREEDOM_TOP = `${FREEDOM_X + 3},${G - 132} ${FREEDOM_X + 33},${G - 132} ${FREEDOM_X + 18},${G - 144}`;

function LandmarkLights() {
  return (
    <>
      {/* Soft glow behind the colored tiers */}
      <g style={{ filter: "blur(3px)" }} opacity={0.55}>
        {EMPIRE_LIGHTS.map((l, i) => (
          <rect
            key={i}
            x={l.x}
            y={l.y}
            width={l.w}
            height={l.h}
            fill="#ffd9a0"
            className="vanity-anim"
            style={{ animation: `vanity-tower-colors 24s ease-in-out ${l.delay}s infinite` }}
          />
        ))}
      </g>
      {EMPIRE_LIGHTS.map((l, i) => (
        <rect
          key={i}
          x={l.x}
          y={l.y}
          width={l.w}
          height={l.h}
          fill="#ffd9a0"
          opacity={0.92}
          className="vanity-anim"
          style={{ animation: `vanity-tower-colors 24s ease-in-out ${l.delay}s infinite` }}
        />
      ))}
      {CROWN_BANDS.map((b, i) => (
        <rect
          key={i}
          x={b.x}
          y={b.y}
          width={b.w}
          height={1.8}
          fill="#ffe6b8"
          opacity={0.6}
          className="vanity-anim"
          style={{ animation: `vanity-crown-light 4.5s ease-in-out ${b.delay}s infinite` }}
        />
      ))}
      <polygon
        points={FREEDOM_TOP}
        fill="#ff9a8a"
        opacity={0.9}
        className="vanity-anim"
        style={{ animation: "vanity-tower-flag 9s ease-in-out infinite" }}
      />
      {BEACONS.map((b, i) => (
        <g key={i} fill={b.color}>
          <circle
            cx={b.x}
            cy={b.y}
            r={b.r * 2.6}
            opacity={0.25}
            className="vanity-anim"
            style={{ animation: `vanity-beacon 3.2s ease-in-out ${b.delay}s infinite` }}
          />
          <circle
            cx={b.x}
            cy={b.y}
            r={b.r}
            opacity={0.9}
            className="vanity-anim"
            style={{ animation: `vanity-beacon 3.2s ease-in-out ${b.delay}s infinite` }}
          />
        </g>
      ))}
    </>
  );
}

const CLOUDS = [
  { top: "14%", width: 90, duration: 70, delay: -12 },
  { top: "30%", width: 60, duration: 95, delay: -55 },
  { top: "8%", width: 70, duration: 120, delay: -90 },
];

const BIRDS = [
  { top: "16%", width: 20, duration: 34, delay: -6, flapDelay: 0 },
  { top: "24%", width: 16, duration: 44, delay: -24, flapDelay: -0.2 },
  { top: "11%", width: 14, duration: 52, delay: -38, flapDelay: -0.35 },
];

export function LandingSkyline() {
  return (
    <>
      {BIRDS.map((b, i) => (
        <svg
          key={i}
          aria-hidden="true"
          viewBox="0 0 20 11"
          width={b.width}
          className="vanity-bird vanity-anim absolute left-0"
          style={{
            top: b.top,
            animation: `vanity-bird-fly ${b.duration}s linear ${b.delay}s infinite`,
          }}
        >
          <path
            d="M1 9 Q5 0 10 7 Q15 0 19 9"
            fill="none"
            strokeWidth="1.6"
            strokeLinecap="round"
            className="vanity-anim stroke-[#4a362c] dark:stroke-[#a98068]"
            style={{
              transformOrigin: "50% 100%",
              animation: `vanity-bird-flap 0.55s ease-in-out ${b.flapDelay}s infinite alternate`,
            }}
          />
        </svg>
      ))}

      {CLOUDS.map((c, i) => (
        <div
          key={i}
          aria-hidden="true"
          className="vanity-anim absolute left-0 h-3 rounded-full bg-[#fff8f3]/70 dark:bg-[#3a2a22]/70"
          style={{
            top: c.top,
            width: c.width,
            animation: `vanity-cloud-drift ${c.duration}s linear ${c.delay}s infinite`,
          }}
        />
      ))}

      <div
        aria-hidden="true"
        className="vanity-anim absolute bottom-[56px] left-1/2 -ml-[70px] h-[140px] w-[140px] rounded-full bg-[#f2b98a] md:bottom-[84px] dark:bg-[#8a5a3c]"
        style={{ animation: "vanity-sun-rise 9s ease-in-out infinite alternate" }}
      />

      <svg
        aria-hidden="true"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-0 h-[130px] w-full md:h-[200px]"
      >
        <g className="fill-[#d9b99f] dark:fill-[#2f221b]">
          <Shapes pieces={BACK} />
        </g>
        <g className="fill-[#a98068] dark:fill-[#3f2e24]">
          <Shapes pieces={MID} />
        </g>
        <g className="fill-[#4a362c] dark:fill-[#16100d]">
          <Shapes pieces={FRONT} />
        </g>
        <g fill="#ffd9a0">
          {WINDOWS.map((w, i) => (
            <rect
              key={i}
              x={w.x}
              y={w.y}
              width={5}
              height={7}
              opacity={w.lit ? 0.95 : 0.16}
              className={w.twinkle ? "vanity-anim" : undefined}
              style={
                w.twinkle
                  ? {
                      animation: `vanity-window-twinkle ${w.duration}ms ease-in-out ${w.delay}ms infinite`,
                    }
                  : undefined
              }
            />
          ))}
        </g>
        <LandmarkLights />
      </svg>
    </>
  );
}
