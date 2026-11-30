import type { PreviewObject } from "../data/previewCatalog";

export type TextureKind =
  | "sun"
  | "mercury"
  | "venus"
  | "earth"
  | "mars"
  | "jupiter"
  | "saturn"
  | "ice"
  | "neptune"
  | "rocky"
  | "moon"
  | "io"
  | "europa"
  | "titan"
  | "pluto";

export interface CelestialVisualProfile {
  texture: TextureKind;
  roughness: number;
  rotationHours: number;
  axialTiltDegrees?: number;
  emissive?: string;
  emissiveIntensity?: number;
  atmosphere?: string;
  rings?: {
    color: string;
    innerRadius: number;
    outerRadius: number;
    opacity: number;
  };
}

export type SpacecraftModelKind =
  "iss" | "hubble" | "jwst" | "voyager" | "parker";

const rockyFallback: CelestialVisualProfile = {
  texture: "rocky",
  roughness: 0.92,
  rotationHours: 24,
};

const categoryFallbacks: Record<
  Exclude<PreviewObject["category"], "SPACECRAFT" | "SATELLITE" | "TELESCOPE">,
  CelestialVisualProfile
> = {
  STAR: {
    texture: "sun",
    roughness: 0.55,
    rotationHours: 609,
    emissive: "#ffad47",
    emissiveIntensity: 1.8,
  },
  PLANET: { ...rockyFallback, roughness: 0.78 },
  MOON: { ...rockyFallback, texture: "rocky" },
  DWARF_PLANET: rockyFallback,
  COMET: rockyFallback,
};

const profiles: Record<string, CelestialVisualProfile> = {
  sun: categoryFallbacks.STAR,
  mercury: { texture: "mercury", roughness: 0.95, rotationHours: 1407.6 },
  venus: {
    texture: "venus",
    roughness: 0.82,
    rotationHours: -5832.5,
    axialTiltDegrees: 177.4,
    atmosphere: "#e6b866",
  },
  earth: {
    texture: "earth",
    roughness: 0.68,
    rotationHours: 23.93,
    axialTiltDegrees: 23.4,
    atmosphere: "#75b9ef",
  },
  moon: { texture: "moon", roughness: 0.98, rotationHours: 655.7 },
  mars: {
    texture: "mars",
    roughness: 0.96,
    rotationHours: 24.6,
    axialTiltDegrees: 25.2,
    atmosphere: "#d78355",
  },
  jupiter: {
    texture: "jupiter",
    roughness: 0.72,
    rotationHours: 9.9,
    axialTiltDegrees: 3.1,
  },
  saturn: {
    texture: "saturn",
    roughness: 0.76,
    rotationHours: 10.7,
    axialTiltDegrees: 26.7,
    rings: {
      color: "#d8c79b",
      innerRadius: 1.28,
      outerRadius: 2.2,
      opacity: 0.72,
    },
  },
  uranus: {
    texture: "ice",
    roughness: 0.66,
    rotationHours: -17.2,
    axialTiltDegrees: 97.8,
    rings: {
      color: "#9fcbd1",
      innerRadius: 1.38,
      outerRadius: 1.85,
      opacity: 0.3,
    },
  },
  neptune: {
    texture: "neptune",
    roughness: 0.64,
    rotationHours: 16.1,
    axialTiltDegrees: 28.3,
  },
  io: { texture: "io", roughness: 0.9, rotationHours: 42.5 },
  europa: { texture: "europa", roughness: 0.92, rotationHours: 85.2 },
  ganymede: { texture: "moon", roughness: 0.94, rotationHours: 171.7 },
  callisto: { texture: "rocky", roughness: 0.96, rotationHours: 400.5 },
  titan: {
    texture: "titan",
    roughness: 0.8,
    rotationHours: 382.7,
    atmosphere: "#d59a46",
  },
  triton: { texture: "ice", roughness: 0.92, rotationHours: -141 },
  ceres: { ...rockyFallback, rotationHours: 9.1 },
  pluto: { texture: "pluto", roughness: 0.96, rotationHours: -153.3 },
};

const spacecraftModels: Record<string, SpacecraftModelKind> = {
  iss: "iss",
  hubble: "hubble",
  jwst: "jwst",
  "voyager-1": "voyager",
  "parker-solar-probe": "parker",
};

export function getVisualProfile(
  objectId: string,
  category: PreviewObject["category"],
): CelestialVisualProfile {
  const profile = profiles[objectId];
  if (profile) return profile;
  if (
    category === "SPACECRAFT" ||
    category === "SATELLITE" ||
    category === "TELESCOPE"
  ) {
    return rockyFallback;
  }
  return categoryFallbacks[category];
}

export function spacecraftModelFor(
  objectId: string,
): SpacecraftModelKind | undefined {
  return spacecraftModels[objectId];
}

export function isSpacecraftObject(object: PreviewObject): boolean {
  return isSpacecraftCategory(object.category);
}

function isSpacecraftCategory(category: PreviewObject["category"]): boolean {
  return (
    category === "SPACECRAFT" ||
    category === "SATELLITE" ||
    category === "TELESCOPE"
  );
}
