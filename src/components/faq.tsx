"use client";

import { useId, useState } from "react";

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const id = useId();

  return (
    <div>
      {items.map(({ q, a }, i) => {
        const isOpen = open === i;
        return (
          <div className="faq-item" key={q} data-open={isOpen || undefined}>
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`${id}-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
              >
                {q}
                <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden>
                  <path d="M3 10h14" />
                  <path d="M10 3v14" className="faq-bar" />
                </svg>
              </button>
            </h3>
            <div className="faq-answer" id={`${id}-${i}`}>
              <div>
                <p>{a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
