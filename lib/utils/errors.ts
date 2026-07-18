type SupabaseLikeError = {
  code?: string;
  message?: string;
};

const KNOWN_CODE_MESSAGES: Record<string, string> = {
  "23505": "Ese slug ya está en uso. Prueba con otro.",
};

const GENERIC_MESSAGE = "Ocurrió un error inesperado. Intenta de nuevo.";

export function mapSupabaseError(error: SupabaseLikeError): string {
  if (error.code && KNOWN_CODE_MESSAGES[error.code]) {
    return KNOWN_CODE_MESSAGES[error.code];
  }

  // P0001 is a Postgres `raise exception` from one of our own RPCs/triggers
  // (create_order_with_items, enforce_order_status_transition) — its message
  // is already written for end users, so surface it as-is.
  if (error.code === "P0001" && error.message) {
    return error.message;
  }

  return GENERIC_MESSAGE;
}
