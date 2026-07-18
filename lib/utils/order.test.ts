import { describe, it, expect } from "vitest";
import { getNextAllowedStatuses, isTerminalStatus, getStatusLabel } from "./order";

describe("getNextAllowedStatuses", () => {
  it("allows pending to move to confirmed or cancelled", () => {
    expect(getNextAllowedStatuses("pending")).toEqual(["confirmed", "cancelled"]);
  });

  it("allows confirmed to move to preparing or cancelled", () => {
    expect(getNextAllowedStatuses("confirmed")).toEqual(["preparing", "cancelled"]);
  });

  it("allows preparing to move to ready or cancelled", () => {
    expect(getNextAllowedStatuses("preparing")).toEqual(["ready", "cancelled"]);
  });

  it("allows ready to move to delivered or cancelled", () => {
    expect(getNextAllowedStatuses("ready")).toEqual(["delivered", "cancelled"]);
  });

  it("returns no allowed transitions from delivered", () => {
    expect(getNextAllowedStatuses("delivered")).toEqual([]);
  });

  it("returns no allowed transitions from cancelled", () => {
    expect(getNextAllowedStatuses("cancelled")).toEqual([]);
  });
});

describe("isTerminalStatus", () => {
  it("delivered and cancelled are terminal", () => {
    expect(isTerminalStatus("delivered")).toBe(true);
    expect(isTerminalStatus("cancelled")).toBe(true);
  });

  it("pending, confirmed, preparing, ready are not terminal", () => {
    expect(isTerminalStatus("pending")).toBe(false);
    expect(isTerminalStatus("confirmed")).toBe(false);
    expect(isTerminalStatus("preparing")).toBe(false);
    expect(isTerminalStatus("ready")).toBe(false);
  });
});

describe("getStatusLabel", () => {
  it("returns a Spanish label for each status", () => {
    expect(getStatusLabel("pending")).toBe("Pendiente");
    expect(getStatusLabel("confirmed")).toBe("Confirmada");
    expect(getStatusLabel("preparing")).toBe("Preparando");
    expect(getStatusLabel("ready")).toBe("Lista");
    expect(getStatusLabel("delivered")).toBe("Entregada");
    expect(getStatusLabel("cancelled")).toBe("Cancelada");
  });
});
