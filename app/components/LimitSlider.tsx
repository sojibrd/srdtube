"use client";

import { useId } from "react";
import { LIMITS, formatLimit } from "../lib/limits";

/** Naming every stop would run the names together on a phone. */
const NAMED_EVERY = 5;

/**
 * "At least this many", dialled in on fixed stops.
 *
 * The slider moves over the stops' positions (0, 1, 2…), not the numbers, so
 * the jump from 10M to 1B is one step like any other.
 */
export default function LimitSlider({
  label,
  value,
  limits = LIMITS,
  onChange,
}: {
  label: string;
  value: number;
  limits?: number[];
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
        {limits.map((limit, index) => (
          <span key={limit}>
            {index % NAMED_EVERY === 0 ? formatLimit(limit) : "·"}
          </span>
        ))}
      </div>
    </div>
  );
}
