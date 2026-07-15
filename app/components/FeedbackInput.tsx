"use client";

import { useState } from "react";
import { MAX_ITEMS } from "@/lib/types";

// Bulk input: a textarea plus submit. Splits pasted text on newlines, drops
// blank lines, and enforces client-side empty/max-items checks before calling
// onSubmit. The parent owns the request lifecycle and passes isLoading down.

type FeedbackInputProps = {
  onSubmit: (items: string[]) => void;
  isLoading: boolean;
};

/** Split raw textarea text into trimmed, non-empty lines. */
export function parseItems(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export function FeedbackInput({ onSubmit, isLoading }: FeedbackInputProps) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const items = parseItems(text);

    if (items.length === 0) {
      setError("Ingresá al menos una línea de feedback.");
      return;
    }
    if (items.length > MAX_ITEMS) {
      setError(`Demasiados ítems (${items.length}). El máximo es ${MAX_ITEMS} por envío.`);
      return;
    }

    setError(null);
    onSubmit(items);
  }

  const count = parseItems(text).length;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <label htmlFor="feedback" className="text-sm font-medium text-gray-300">
        Pegá el feedback — un ítem por línea
      </label>
      <textarea
        id="feedback"
        value={text}
        onChange={(event) => setText(event.target.value)}
        disabled={isLoading}
        rows={8}
        placeholder={"El botón de exportar no hace nada cuando lo toco\nMe encantaría un modo oscuro\n¡Me encanta el nuevo panel!"}
        className="w-full resize-y rounded-xl border border-blue-500/10 bg-[#0d1526] px-3 py-2 text-sm leading-6 text-zinc-100 placeholder:text-gray-600 outline-none focus:border-blue-500/30 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60"
      />

      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-gray-500">
          {count} ítem{count === 1 ? "" : "s"}
          {count > MAX_ITEMS ? ` · máx ${MAX_ITEMS}` : ""}
        </span>
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-blue-400/30 bg-gradient-to-r from-blue-600 to-blue-500 px-5 text-sm font-medium text-white transition-shadow hover:shadow-[0_0_20px_rgba(59,130,246,0.4)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Clasificando…" : "Clasificar feedback"}
        </button>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      ) : null}
    </form>
  );
}
