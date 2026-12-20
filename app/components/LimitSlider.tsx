"use client";

import { useId } from "react";
import { LIMITS, formatLimit } from "../lib/limits";

/**
 * "At least this many", dialled in on fixed stops: Any, 1M, 2M, 3M.
 *
 * The slider moves over the stops' positions (0–3), not the numbers, so the
 * list in `lib/limits` can grow unevenly without the marks drifting.
 */
export default function LimitSlider({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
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
        max={LIMITS.length - 1}
        step={1}
        value={LIMITS.indexOf(value)}
        aria-valuetext={reading}
        onChange={(event) => onChange(LIMITS[Number(event.target.value)])}
      />
      <div className="slider-scale t-label" aria-hidden="true">
        {LIMITS.map((limit) => (
          <span key={limit}>{formatLimit(limit)}</span>
        ))}
      </div>
    </div>
  );
}
