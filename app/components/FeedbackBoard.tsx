"use client";

import { useMemo, useState } from "react";
import {
  CATEGORIES,
  isClassifyError,
  type Category,
  type ClassifiedItem,
  type ClassifyResponse,
} from "@/lib/types";
import { FeedbackCard } from "@/app/components/FeedbackCard";
import { FeedbackInput } from "@/app/components/FeedbackInput";

// Session-only board: holds classified items and the active filter in React
// state, derives per-category counts, and drives the /api/classify request.
// Nothing persists — a reload clears everything.

const CATEGORY_LABELS: Record<Category, string> = {
  bug: "Error",
  "feature-request": "Pedido de funcionalidad",
  praise: "Elogio",
  "pain-point": "Punto de fricción",
  unclassifiable: "Sin clasificar",
};

type Status = "idle" | "loading" | "error";

export function FeedbackBoard() {
  const [items, setItems] = useState<ClassifiedItem[]>([]);
  const [filter, setFilter] = useState<Category | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // Retained so the error state can offer a retry of the same submission.
  const [lastItems, setLastItems] = useState<string[]>([]);

  const counts = useMemo(() => {
    const base: Record<Category, number> = {
      bug: 0,
      "feature-request": 0,
      praise: 0,
      "pain-point": 0,
      unclassifiable: 0,
    };
    for (const item of items) base[item.category] += 1;
    return base;
  }, [items]);

  const visibleItems = useMemo(
    () => (filter ? items.filter((item) => item.category === filter) : items),
    [items, filter],
  );

  async function classify(toClassify: string[]) {
    setStatus("loading");
    setErrorMessage(null);
    setLastItems(toClassify);

    try {
      const response = await fetch("/api/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: toClassify }),
      });
      const data: ClassifyResponse = await response.json();

      if (!response.ok || isClassifyError(data)) {
        const message = isClassifyError(data)
          ? data.error.message
          : "Ocurrió un problema al clasificar. Por favor, intentá de nuevo.";
        setStatus("error");
        setErrorMessage(message);
        return;
      }

      setItems(data.results);
      setFilter(null);
      setStatus("idle");
    } catch {
      setStatus("error");
      setErrorMessage("No se pudo contactar al servicio de clasificación. Por favor, intentá de nuevo.");
    }
  }

  const hasResults = items.length > 0;

  return (
    <div className="flex w-full flex-col gap-8">
      <FeedbackInput onSubmit={classify} isLoading={status === "loading"} />

      {status === "error" ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300"
        >
          <p>{errorMessage}</p>
          {lastItems.length > 0 ? (
            <button
              type="button"
              onClick={() => classify(lastItems)}
              className="inline-flex h-9 w-fit items-center rounded-full border border-red-500/30 px-4 text-sm font-medium text-red-300 transition-colors hover:bg-red-500/10"
            >
              Reintentar
            </button>
          ) : null}
        </div>
      ) : null}

      {hasResults ? (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-2">
            <FilterChip
              label={`Todos (${items.length})`}
              active={filter === null}
              onClick={() => setFilter(null)}
            />
            {CATEGORIES.map((category) => (
              <FilterChip
                key={category}
                label={`${CATEGORY_LABELS[category]} (${counts[category]})`}
                active={filter === category}
                onClick={() => setFilter(category)}
              />
            ))}
          </div>

          {visibleItems.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {visibleItems.map((item, index) => (
                <FeedbackCard key={`${item.category}-${index}`} item={item} />
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-blue-500/10 p-8 text-center text-sm text-gray-500">
              Ningún ítem coincide con el filtro «{filter ? CATEGORY_LABELS[filter] : ""}».
            </p>
          )}
        </div>
      ) : status !== "error" ? (
        <p className="rounded-xl border border-dashed border-blue-500/10 p-8 text-center text-sm text-gray-500">
          Todavía no clasificaste feedback. Pegá feedback arriba y envialo para verlo ordenado por
          categorías.
        </p>
      ) : null}
    </div>
  );
}

function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
        active
          ? "border-blue-500 bg-blue-500 text-white"
          : "border-blue-500/20 bg-transparent text-slate-300 hover:bg-blue-500/10"
      }`}
    >
      {label}
    </button>
  );
}
