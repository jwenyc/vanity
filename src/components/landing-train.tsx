"use client";

import { useState } from "react";
import { subwayBadgeColors } from "@/components/subway-bullet";

// A little train that rolls across the bottom of the landing page and, each
// time a new one arrives, wears a different line's badge and stripe.
const LINES = ["F", "A", "1", "N", "7", "G", "4", "L", "6", "J"];
const CAR_COUNT = 4;

export function LandingTrain() {
  const [index, setIndex] = useState(0);
  const line = LINES[index];
  const { background, text } = subwayBadgeColors(line);

  return (
    <>
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-2 bg-[#4a362c] dark:bg-[#16100d]"
      />
      <div
        aria-hidden="true"
        className="vanity-train vanity-anim absolute bottom-2 left-0 flex gap-[3px]"
        style={{ animation: "vanity-train-run 22s linear 3s infinite backwards" }}
        // The animation ends with the train parked off screen to the right,
        // so this is the moment to swap in the next line.
        onAnimationIteration={() => setIndex((i) => (i + 1) % LINES.length)}
      >
        {Array.from({ length: CAR_COUNT }, (_, car) => (
          <div
            key={car}
            className="relative flex h-[22px] w-[78px] items-center justify-evenly overflow-hidden rounded-t-[5px] rounded-b-[2px] bg-[#7a5543] px-1 dark:bg-[#5a3f31]"
          >
            {car === CAR_COUNT - 1 && (
              <span
                className="flex h-[15px] w-[15px] flex-none items-center justify-center rounded-full text-[9px] font-bold"
                style={{ backgroundColor: background, color: text }}
              >
                {line}
              </span>
            )}
            {Array.from({ length: car === CAR_COUNT - 1 ? 3 : 4 }, (_, w) => (
              <i key={w} className="h-2 w-[9px] flex-none rounded-sm bg-[#ffd9a0]" />
            ))}
            <span
              className="absolute inset-x-0 bottom-0 h-[3px]"
              style={{ backgroundColor: background }}
            />
          </div>
        ))}
      </div>
    </>
  );
}
