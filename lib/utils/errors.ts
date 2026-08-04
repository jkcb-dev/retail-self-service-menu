import * as Sentry from "@sentry/nextjs";

type SupabaseLikeError = {
  code?: string;
  message?: string;
};

const KNOWN_CODE_MESSAGES: Record<string, string> = {
  "23505": "Ese slug ya está en uso. Prueba con otro.",
  "429": "Estás enviando pedidos muy rápido. Espera un momento e intenta de nuevo.",
  email_not_confirmed: "Confirma tu correo antes de iniciar sesión. Revisa tu bandeja de entrada.",
};

const BUSINESS_CODES = new Set(["23505", "429", "email_not_confirmed", "P0001"]);

const GENERIC_MESSAGE = "Ocurrió un error inesperado. Intenta de nuevo.";

function reportToSentry(error: SupabaseLikeError, userMessage: string) {
  if (!process.env.NEXT_PUBLIC_SENTRY_DSN) return;

  const detail = `Supabase error: ${error.code ?? "unknown"} — ${error.message ?? userMessage}`;

  if (error.code && BUSINESS_CODES.has(error.code)) {
    Sentry.captureMessage(detail, "info");
  } else {
    Sentry.captureException(new Error(detail));
  }
}

export function mapSupabaseError(error: SupabaseLikeError): string {
  if (error.code && KNOWN_CODE_MESSAGES[error.code]) {
    const message = KNOWN_CODE_MESSAGES[error.code];
    reportToSentry(error, message);
    return message;
  }

  // P0001 is a Postgres `raise exception` from one of our own RPCs/triggers
  // (create_order_with_items, enforce_order_status_transition) — its message
  // is already written for end users, so surface it as-is.
  if (error.code === "P0001" && error.message) {
    reportToSentry(error, error.message);
    return error.message;
  }

  reportToSentry(error, GENERIC_MESSAGE);
  return GENERIC_MESSAGE;
}
