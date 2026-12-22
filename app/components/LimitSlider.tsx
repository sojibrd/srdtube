"use client";

import { useId } from "react";
import { LIMITS, NAMED_LIMITS, formatLimit } from "../lib/limits";

/**
 * "At least this many", dialled in on fixed stops.
 *
 * The slider moves over the stops' positions (0, 1, 2…), not the numbers, so
 * the jump from 10M to 50M is one step like any other. The round stops are
 * named below it and the rest are dots, which need a wide screen to fit.
 */
export default function LimitSlider({
  label,
  value,
  limits = LIMITS,
  namedLimits = NAMED_LIMITS,
  onChange,
}: {
  label: string;
  value: number;
  limits?: number[];
  namedLimits?: ReadonlySet<number>;
  onChange: (limit: number) => void;
}) {
  const id = useId();
  const reading = value === 0 ? "Any" : `${formatLimit(value)} or more`;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-4">
        <label className="t-label" htmlFor={id}>
          {label}
        </label>
        <output className="t-mono text-xs" htmlFor={id}>
          {reading}
        </output>
      </div>
      <input
        id={id}
        type="range"
        className="slider"
        min={0}
        max={limits.length - 1}
        step={1}
        value={limits.indexOf(value)}
        aria-valuetext={reading}
        onChange={(event) => onChange(limits[Number(event.target.value)])}
      />
      <div className="slider-scale t-label" aria-hidden="true">
        {limits.map((limit) =>
          namedLimits.has(limit) ? (
            <span key={limit}>{formatLimit(limit)}</span>
          ) : (
            <span key={limit} className="max-lg:invisible">
              ·
            </span>
          )
        )}
      </div>
    </div>
  );
}
