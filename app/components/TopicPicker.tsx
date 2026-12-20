"use client";

import { CATEGORIES, type Topic } from "../lib/topics";

/** Every category with its sub categories beside it. Both can be picked. */
export default function TopicPicker({
  selectedId,
  onPick,
}: {
  selectedId: string | null;
  onPick: (topic: Topic) => void;
}) {
  const item = (topic: Topic, name: string = topic.label) => (
    <button
      type="button"
      className="row px-2 py-1 text-sm cursor-pointer text-start"
      aria-current={topic.id === selectedId ? "true" : undefined}
      onClick={() => onPick({ id: topic.id, label: name })}
    >
      {topic.label}
    </button>
  );

  return (
    <ul className="flex flex-col gap-4 md:gap-2">
      {CATEGORIES.map((category) => (
        <li
          key={category.id}
          className="grid gap-1 md:grid-cols-[9rem_1fr] md:gap-4 items-start"
        >
          <div className="t-strong">{item(category)}</div>
          {category.subCategories.length > 0 && (
            <ul className="flex flex-wrap gap-1">
              {category.subCategories.map((sub) => (
                <li key={sub.id}>
                  {item(sub, `${category.label} / ${sub.label}`)}
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}
