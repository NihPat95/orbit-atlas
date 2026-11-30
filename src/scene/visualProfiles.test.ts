import { describe, expect, it } from "vitest";

import { previewCatalog, type PreviewObject } from "../data/previewCatalog";
import {
  getVisualProfile,
  isSpacecraftObject,
  spacecraftModelFor,
} from "./visualProfiles";

describe("celestial visual profiles", () => {
  it("provides distinctive profiles for textured worlds", () => {
    expect(getVisualProfile("earth", "PLANET")).toMatchObject({
      texture: "earth",
      atmosphere: "#75b9ef",
    });
    expect(getVisualProfile("saturn", "PLANET").rings).toBeDefined();
    expect(getVisualProfile("uranus", "PLANET").rings).toBeDefined();
  });

  it("falls back to a category profile for unknown catalog objects", () => {
    expect(getVisualProfile("future-moon", "MOON")).toMatchObject({
      texture: "rocky",
      roughness: 0.92,
    });
  });

  it("maps all five human-made objects to distinct models", () => {
    expect(
      ["iss", "hubble", "jwst", "voyager-1", "parker-solar-probe"].map(
        spacecraftModelFor,
      ),
    ).toEqual(["iss", "hubble", "jwst", "voyager", "parker"]);
  });

  it("classifies human-made categories independently of catalog identity", () => {
    const earth = previewCatalog.find(({ id }) => id === "earth");
    const satellite = {
      ...earth,
      id: "test-satellite",
      category: "SATELLITE",
    } as PreviewObject;

    expect(earth && isSpacecraftObject(earth)).toBe(false);
    expect(isSpacecraftObject(satellite)).toBe(true);
  });
});
