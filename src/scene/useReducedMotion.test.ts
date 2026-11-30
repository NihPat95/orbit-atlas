import { describe, expect, it, vi } from "vitest";

import { getReducedMotionPreference } from "./useReducedMotion";

describe("reduced motion", () => {
  it("reads the operating-system motion preference", () => {
    const matchMedia = vi.fn().mockReturnValue({ matches: true });

    expect(
      getReducedMotionPreference({ matchMedia } as Pick<Window, "matchMedia">),
    ).toBe(true);
    expect(matchMedia).toHaveBeenCalledWith("(prefers-reduced-motion: reduce)");
  });
});
