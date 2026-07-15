import type { ReactNode } from "react";
import type { Category, ClassifiedItem, Sentiment } from "@/lib/types";

// Presentational card for a single classified feedback item. Pure — no state.
// Dark theme: subtle-bordered card, glowing primary text, muted rationale,
// translucent category badge, and an icon-led sentiment indicator.

const CATEGORY_STYLES: Record<Category, { label: string; badge: string }> = {
  bug: {
    label: "Error",
    badge: "bg-red-500/10 text-red-400 border-red-500/20",
  },
  "feature-request": {
    label: "Pedido de funcionalidad",
    badge: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  },
  praise: {
    label: "Elogio",
    badge: "bg-green-500/10 text-green-400 border-green-500/20",
  },
  "pain-point": {
    label: "Punto de fricción",
    badge: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  },
  unclassifiable: {
    label: "Sin clasificar",
    badge: "bg-gray-500/10 text-gray-400 border-gray-500/20",
  },
};

const ArrowUp = () => (
  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden>
    <path
      d="M8 13V3M8 3l-4 4M8 3l4 4"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ArrowDown = () => (
  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden>
    <path
      d="M8 3v10M8 13l-4-4M8 13l4-4"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ArrowFlat = () => (
  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden>
    <path
      d="M3 8h10M13 8l-4-4M13 8l-4 4"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const SENTIMENT_STYLES: Record<Sentiment, { label: string; className: string; icon: ReactNode }> = {
  positive: { label: "Positivo", className: "text-green-400", icon: <ArrowUp /> },
  negative: { label: "Negativo", className: "text-red-400", icon: <ArrowDown /> },
  neutral: { label: "Neutral", className: "text-gray-400", icon: <ArrowFlat /> },
};

export function FeedbackCard({ item }: { item: ClassifiedItem }) {
  const category = CATEGORY_STYLES[item.category];
  const sentiment = SENTIMENT_STYLES[item.sentiment];

  return (
    <article className="flex flex-col gap-3 rounded-xl border border-blue-500/10 bg-[#0d1526] p-4">
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${category.badge}`}
        >
          {category.label}
        </span>
        <span className={`inline-flex items-center gap-1 text-xs font-medium ${sentiment.className}`}>
          {sentiment.icon}
          {sentiment.label}
        </span>
      </div>

      <p className="text-sm leading-6 text-zinc-50 [text-shadow:0_0_6px_rgba(147,197,253,0.18)]">
        {item.text}
      </p>

      <p className="text-xs leading-5 text-gray-400">
        <span className="font-medium text-gray-300">Por qué: </span>
        {item.rationale}
      </p>
    </article>
  );
}
