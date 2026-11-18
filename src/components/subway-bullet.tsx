// The round subway-line badge, in the official MTA colors. Yellow (N Q R W)
// needs dark text to be readable; every other color takes white.
export const SUBWAY_COLORS: Record<string, string> = {
  "1": "#EE352E",
  "2": "#EE352E",
  "3": "#EE352E",
  "4": "#00933C",
  "5": "#00933C",
  "6": "#00933C",
  "7": "#B933AD",
  A: "#0039A6",
  C: "#0039A6",
  E: "#0039A6",
  B: "#FF6319",
  D: "#FF6319",
  F: "#FF6319",
  M: "#FF6319",
  G: "#6CBE45",
  J: "#996633",
  Z: "#996633",
  L: "#A7A9AC",
  N: "#FCCC0A",
  Q: "#FCCC0A",
  R: "#FCCC0A",
  W: "#FCCC0A",
  S: "#808183",
};

const DARK_TEXT = new Set(["N", "Q", "R", "W"]);

export function subwayBadgeColors(line: string): { background: string; text: string } {
  return {
    background: SUBWAY_COLORS[line] ?? "#808183",
    text: DARK_TEXT.has(line) ? "#1a1512" : "#ffffff",
  };
}

export function SubwayBullet({ line }: { line: string }) {
  const { background, text } = subwayBadgeColors(line);
  return (
    <span
      className="inline-flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold"
      style={{ backgroundColor: background, color: text }}
      title={`${line} train`}
    >
      <span className="sr-only">{line} train</span>
      <span aria-hidden="true">{line}</span>
    </span>
  );
}
