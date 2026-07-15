import Anthropic from "@anthropic-ai/sdk";
import {
  CATEGORIES,
  SENTIMENTS,
  type Category,
  type ClassifiedItem,
  type ClassifyErrorCode,
  type Sentiment,
} from "@/lib/types";

// Server-side classification against the Claude API. This module is the trust
// boundary between the model and the UI: it builds one structured-output batch
// request and re-validates the response (count + enum membership) before any
// result is allowed out. See openspec/changes/feedback-classification/design.md.

const MODEL = "claude-haiku-4-5";

/** Internal result of a classification attempt — mapped to HTTP by the route. */
export type ClassifyResult =
  | { ok: true; results: ClassifiedItem[] }
  | { ok: false; code: ClassifyErrorCode; message: string };

// JSON schema constraining the model to a validated array of classifications.
// Structured outputs cannot enforce array length (no minItems/maxItems), so the
// server re-checks the count after the call — see validateClassifications below.
const OUTPUT_SCHEMA = {
  type: "object",
  properties: {
    results: {
      type: "array",
      items: {
        type: "object",
        properties: {
          category: { type: "string", enum: [...CATEGORIES] },
          sentiment: { type: "string", enum: [...SENTIMENTS] },
          rationale: { type: "string" },
        },
        required: ["category", "sentiment", "rationale"],
        additionalProperties: false,
      },
    },
  },
  required: ["results"],
  additionalProperties: false,
} as const;

const SYSTEM_PROMPT = `Clasificás feedback de usuarios para un equipo de producto.

Para cada ítem de feedback, asigná una categoría (usá estos valores exactos en inglés):
- "bug": algo está roto o no funciona como se espera.
- "feature-request": pide funcionalidad nueva o faltante.
- "praise": feedback positivo sin un pedido accionable.
- "pain-point": fricción, confusión o frustración que no es un bug ni un pedido de funcionalidad claro.
- "unclassifiable": el texto no es feedback de producto útil (spam, mensaje vacío o sin sentido, o fuera de tema).

Reglas:
- Exclusividad: cada ítem pertenece a EXACTAMENTE una categoría. Nunca asignes más de una.
- Ambigüedad: si un ítem podría encajar en varias categorías, elegí la más prominente: la intención principal que expresa el usuario.

Asigná también un sentimiento ("positive", "neutral" o "negative") y escribí una justificación de una sola oración, EN ESPAÑOL, explicando la categoría.

Devolvé un resultado por cada ítem de entrada, en el mismo orden en que se dan. La cantidad de resultados DEBE ser igual a la cantidad de ítems.`;

/** Build the numbered user prompt for a batch of feedback items. */
function buildUserPrompt(items: string[]): string {
  const numbered = items.map((text, i) => `${i + 1}. ${text}`).join("\n");
  return `Clasificá los siguientes ${items.length} ítem(s) de feedback:\n\n${numbered}`;
}

type RawClassification = { category: string; sentiment: string; rationale: string };

/**
 * Re-validate the model output against the input and the allowed enums.
 * Returns the paired ClassifiedItem[] or null if anything is out of range.
 */
function validateClassifications(
  items: string[],
  raw: unknown,
): ClassifiedItem[] | null {
  if (typeof raw !== "object" || raw === null || !("results" in raw)) return null;
  const results = (raw as { results: unknown }).results;
  if (!Array.isArray(results) || results.length !== items.length) return null;

  const categorySet = new Set<string>(CATEGORIES);
  const sentimentSet = new Set<string>(SENTIMENTS);
  const validated: ClassifiedItem[] = [];

  for (let i = 0; i < results.length; i++) {
    const entry = results[i] as Partial<RawClassification>;
    if (
      typeof entry?.category !== "string" ||
      typeof entry?.sentiment !== "string" ||
      typeof entry?.rationale !== "string" ||
      !categorySet.has(entry.category) ||
      !sentimentSet.has(entry.sentiment)
    ) {
      return null;
    }
    validated.push({
      text: items[i],
      category: entry.category as Category,
      sentiment: entry.sentiment as Sentiment,
      rationale: entry.rationale,
    });
  }

  return validated;
}

/**
 * Classify a batch of feedback items via the Claude API.
 * `items` is assumed already trimmed, non-empty, and within the count cap —
 * the route enforces that before calling here.
 */
export async function classifyFeedback(items: string[]): Promise<ClassifyResult> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return {
      ok: false,
      code: "not_configured",
      message: "La clasificación no está configurada: falta ANTHROPIC_API_KEY en el servidor.",
    };
  }

  const client = new Anthropic({ apiKey });

  let message: Anthropic.Message;
  try {
    message = await client.messages.create({
      model: MODEL,
      max_tokens: 16000,
      system: SYSTEM_PROMPT,
      output_config: { format: { type: "json_schema", schema: OUTPUT_SCHEMA } },
      messages: [{ role: "user", content: buildUserPrompt(items) }],
    });
  } catch {
    return {
      ok: false,
      code: "upstream_error",
      message: "El servicio de clasificación no está disponible por el momento. Intentá de nuevo.",
    };
  }

  if (message.stop_reason === "refusal" || message.stop_reason === "max_tokens") {
    return {
      ok: false,
      code: "upstream_error",
      message: "El servicio de clasificación devolvió un resultado incompleto. Intentá de nuevo.",
    };
  }

  const textBlock = message.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    return {
      ok: false,
      code: "upstream_error",
      message: "El servicio de clasificación devolvió una respuesta inesperada. Intentá de nuevo.",
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(textBlock.text);
  } catch {
    return {
      ok: false,
      code: "upstream_error",
      message: "El servicio de clasificación devolvió datos con formato inválido. Intentá de nuevo.",
    };
  }

  const validated = validateClassifications(items, parsed);
  if (!validated) {
    return {
      ok: false,
      code: "upstream_error",
      message: "El servicio de clasificación devolvió datos inválidos. Intentá de nuevo.",
    };
  }

  return { ok: true, results: validated };
}
