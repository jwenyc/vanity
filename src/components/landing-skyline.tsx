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

type Building = { x: number; y: number; w: number; h: number };

function layer(seed: number, minH: number, maxH: number): Building[] {
  const rand = seeded(seed);
  const buildings: Building[] = [];
  let x = -30;
  while (x < VIEW_W + 30) {
    const w = 42 + Math.round(rand() * 50);
    const h = minH + Math.round(rand() * (maxH - minH));
    buildings.push({ x, y: VIEW_H - h, w, h });
    x += w + Math.round(rand() * 8);
  }
  return buildings;
}

const BACK = layer(11, 60, 120);
const MID = layer(23, 45, 100);
const FRONT = layer(37, 30, 90);

type Win = { x: number; y: number; delay: number; duration: number; lit: boolean; twinkle: boolean };

function windows(buildings: Building[], seed: number): Win[] {
  const rand = seeded(seed);
  const out: Win[] = [];
  for (const b of buildings) {
    for (let y = b.y + 10; y < VIEW_H - 8; y += 14) {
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

const CLOUDS = [
  { top: "14%", width: 90, duration: 70, delay: -12 },
  { top: "30%", width: 60, duration: 95, delay: -55 },
  { top: "8%", width: 70, duration: 120, delay: -90 },
];

export function LandingSkyline() {
  return (
    <>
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
          {BACK.map((b, i) => (
            <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} />
          ))}
        </g>
        <g className="fill-[#a98068] dark:fill-[#3f2e24]">
          {MID.map((b, i) => (
            <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} />
          ))}
        </g>
        <g className="fill-[#4a362c] dark:fill-[#16100d]">
          {FRONT.map((b, i) => (
            <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} />
          ))}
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
      </svg>
    </>
  );
}
