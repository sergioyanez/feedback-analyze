import { auth } from "@clerk/nextjs/server";
import { classifyFeedback } from "@/lib/classify";
import {
  MAX_ITEMS,
  type ClassifyError,
  type ClassifyErrorCode,
  type ClassifySuccess,
} from "@/lib/types";

// POST /api/classify — the server-side boundary for classification. Keeps the
// ANTHROPIC_API_KEY off the client and re-enforces input limits before calling
// the Claude API. See openspec/changes/feedback-classification/design.md.

// Map each error code to an appropriate HTTP status.
const STATUS_BY_CODE: Record<ClassifyErrorCode, number> = {
  invalid_request: 400,
  not_configured: 503,
  upstream_error: 502,
};

function errorResponse(code: ClassifyErrorCode, message: string): Response {
  const body: ClassifyError = { error: { code, message } };
  return Response.json(body, { status: STATUS_BY_CODE[code] });
}

export async function POST(request: Request): Promise<Response> {
  // Defense-in-depth alongside proxy.ts: reject unauthenticated callers with a
  // JSON 401 before touching the request body or the Claude API.
  const { userId } = await auth();
  if (!userId) {
    return Response.json(
      { error: { code: "unauthorized", message: "Iniciá sesión para clasificar feedback." } },
      { status: 401 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return errorResponse("invalid_request", "El cuerpo de la solicitud debe ser JSON válido.");
  }

  if (typeof payload !== "object" || payload === null || !("items" in payload)) {
    return errorResponse("invalid_request", "El cuerpo debe incluir un arreglo 'items'.");
  }

  const rawItems = (payload as { items: unknown }).items;
  if (!Array.isArray(rawItems)) {
    return errorResponse("invalid_request", "'items' debe ser un arreglo de cadenas.");
  }

  // Server is the trust boundary: drop blank/whitespace-only lines and trim,
  // independent of any client-side hygiene.
  const items = rawItems
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  if (items.length === 0) {
    return errorResponse("invalid_request", "Ingresá al menos un ítem de feedback no vacío.");
  }

  if (items.length > MAX_ITEMS) {
    return errorResponse(
      "invalid_request",
      `Demasiados ítems: se pueden clasificar como máximo ${MAX_ITEMS} a la vez.`,
    );
  }

  const result = await classifyFeedback(items);
  if (!result.ok) {
    return errorResponse(result.code, result.message);
  }

  const body: ClassifySuccess = { results: result.results };
  return Response.json(body, { status: 200 });
}
