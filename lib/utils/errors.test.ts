import { describe, it, expect } from "vitest";
import { mapSupabaseError } from "./errors";

describe("mapSupabaseError", () => {
  it("maps rate-limit (429) to a friendly slow-down message", () => {
    expect(mapSupabaseError({ code: "429", message: "too many" })).toBe(
      "Estás enviando pedidos muy rápido. Espera un momento e intenta de nuevo."
    );
  });

  it("maps email_not_confirmed to a confirm-email message", () => {
    expect(mapSupabaseError({ code: "email_not_confirmed" })).toBe(
      "Confirma tu correo antes de iniciar sesión. Revisa tu bandeja de entrada."
    );
  });

  it("maps a unique_violation (23505) to a friendly slug-taken message", () => {
    expect(mapSupabaseError({ code: "23505", message: "duplicate key value" })).toBe(
      "Ese slug ya está en uso. Prueba con otro."
    );
  });

  it("maps a raised business-rule exception (P0001) by surfacing its own message", () => {
    expect(
      mapSupabaseError({ code: "P0001", message: "Product xyz is not available" })
    ).toBe("Product xyz is not available");
  });

  it("falls back to a generic message for an unrecognized error code", () => {
    expect(mapSupabaseError({ code: "99999", message: "something obscure" })).toBe(
      "Ocurrió un error inesperado. Intenta de nuevo."
    );
  });

  it("falls back to a generic message when there is no code at all", () => {
    expect(mapSupabaseError({ message: "network error" })).toBe(
      "Ocurrió un error inesperado. Intenta de nuevo."
    );
  });
});
