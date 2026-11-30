import { useEffect, useMemo } from "react";
import { BufferGeometry, LineBasicMaterial, LineLoop, Vector3 } from "three";

import { buildMajorOrbitGuides } from "./orbitGuides";

interface OrbitGuideLayerProps {
  referenceFrame: "SUN_CENTERED" | "EARTH_CENTERED";
  scaleMode: "ILLUSTRATIVE" | "RELATIVE";
}

export function OrbitGuideLayer({
  referenceFrame,
  scaleMode,
}: OrbitGuideLayerProps) {
  const lines = useMemo(
    () =>
      buildMajorOrbitGuides(scaleMode).map(({ id, points }, index) => {
        const geometry = new BufferGeometry().setFromPoints(
          points.map((point) => new Vector3(...point)),
        );
        const material = new LineBasicMaterial({
          color: index < 4 ? "#477982" : "#315761",
          opacity: index < 4 ? 0.34 : 0.24,
          transparent: true,
        });
        const line = new LineLoop(geometry, material);
        line.name = `orbit-guide-${id}`;
        return line;
      }),
    [scaleMode],
  );

  useEffect(
    () => () => {
      for (const line of lines) {
        line.geometry.dispose();
        line.material.dispose();
      }
    },
    [lines],
  );

  return (
    <group visible={referenceFrame === "SUN_CENTERED"}>
      {lines.map((line) => (
        <primitive key={line.name} object={line} />
      ))}
    </group>
  );
}
