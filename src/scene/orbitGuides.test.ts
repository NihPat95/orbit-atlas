import { describe, expect, it } from "vitest";

import { buildMajorOrbitGuides, MAJOR_PLANET_IDS } from "./orbitGuides";

describe("major planet orbit guides", () => {
  it("builds one closed, finite path for each major planet", () => {
    const guides = buildMajorOrbitGuides("ILLUSTRATIVE", 64);

    expect(guides.map(({ id }) => id)).toEqual(MAJOR_PLANET_IDS);
    expect(guides).toHaveLength(8);
    for (const guide of guides) {
      expect(guide.points).toHaveLength(65);
      expect(guide.points.at(-1)).toEqual(guide.points[0]);
      expect(guide.points.flat().every(Number.isFinite)).toBe(true);
    }
  });

  it("uses the existing render scale modes without mutating orbital inputs", () => {
    const illustrative = buildMajorOrbitGuides("ILLUSTRATIVE", 32);
    const relative = buildMajorOrbitGuides("RELATIVE", 32);

    expect(illustrative[2].points).not.toEqual(relative[2].points);
    expect(Math.hypot(...illustrative[7].points[0])).toBeLessThan(
      Math.hypot(...relative[7].points[0]),
    );
  });
});
