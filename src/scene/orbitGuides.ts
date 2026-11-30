import type { Vector3 } from "../domain/types";
import { toRenderPosition } from "../simulation/renderTransform";

export const MAJOR_PLANET_IDS = [
  "mercury",
  "venus",
  "earth",
  "mars",
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
] as const;

interface OrbitalGuideDefinition {
  id: (typeof MAJOR_PLANET_IDS)[number];
  semiMajorAxisKm: number;
  eccentricity: number;
  inclinationRadians: number;
}

export interface MajorOrbitGuide {
  id: OrbitalGuideDefinition["id"];
  points: Vector3[];
}

const definitions: readonly OrbitalGuideDefinition[] = [
  {
    id: "mercury",
    semiMajorAxisKm: 57_909_050,
    eccentricity: 0.2056,
    inclinationRadians: 0.122,
  },
  {
    id: "venus",
    semiMajorAxisKm: 108_208_000,
    eccentricity: 0.0068,
    inclinationRadians: 0.059,
  },
  {
    id: "earth",
    semiMajorAxisKm: 149_598_023,
    eccentricity: 0.0167,
    inclinationRadians: 0,
  },
  {
    id: "mars",
    semiMajorAxisKm: 227_939_366,
    eccentricity: 0.0934,
    inclinationRadians: 0.032,
  },
  {
    id: "jupiter",
    semiMajorAxisKm: 778_479_000,
    eccentricity: 0.0489,
    inclinationRadians: 0.023,
  },
  {
    id: "saturn",
    semiMajorAxisKm: 1_433_529_000,
    eccentricity: 0.0565,
    inclinationRadians: 0.043,
  },
  {
    id: "uranus",
    semiMajorAxisKm: 2_872_463_000,
    eccentricity: 0.0457,
    inclinationRadians: 0.013,
  },
  {
    id: "neptune",
    semiMajorAxisKm: 4_495_060_000,
    eccentricity: 0.0113,
    inclinationRadians: 0.031,
  },
];

export function buildMajorOrbitGuides(
  scaleMode: "ILLUSTRATIVE" | "RELATIVE",
  segments = 128,
): MajorOrbitGuide[] {
  if (!Number.isInteger(segments) || segments < 8) {
    throw new Error("Orbit guides require at least 8 segments");
  }
  return definitions.map((definition) => {
    const points = Array.from({ length: segments }, (_, index) => {
      const angle = (index / segments) * Math.PI * 2;
      const radius =
        (definition.semiMajorAxisKm *
          (1 - definition.eccentricity * definition.eccentricity)) /
        (1 + definition.eccentricity * Math.cos(angle));
      const scientificPosition: Vector3 = [
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
        Math.sin(angle) * radius * Math.sin(definition.inclinationRadians),
      ];
      return toRenderPosition(scientificPosition, {
        cameraOriginKm: [0, 0, 0],
        scaleMode,
      });
    });
    points.push([...points[0]] as Vector3);
    return { id: definition.id, points };
  });
}
