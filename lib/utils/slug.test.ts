import { describe, it, expect } from "vitest";
import { slugify } from "./slug";

describe("slugify", () => {
  it("lowercases and replaces spaces with hyphens", () => {
    expect(slugify("Pizza House")).toBe("pizza-house");
  });

  it("strips accents/diacritics", () => {
    expect(slugify("Café Á La Carte")).toBe("cafe-a-la-carte");
  });

  it("removes characters outside [a-z0-9-]", () => {
    expect(slugify("Pizza House!! #1")).toBe("pizza-house-1");
  });

  it("collapses repeated separators into a single hyphen", () => {
    expect(slugify("Pizza   House --- Deluxe")).toBe("pizza-house-deluxe");
  });

  it("trims leading and trailing hyphens", () => {
    expect(slugify("  -Pizza House-  ")).toBe("pizza-house");
  });
});
