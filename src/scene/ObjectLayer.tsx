import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import {
  AdditiveBlending,
  BackSide,
  DoubleSide,
  Group,
  type Texture,
  Vector3,
} from "three";

import type { PreviewObject } from "../data/previewCatalog";
import { createProceduralTexture } from "./proceduralTextures";
import { SpacecraftModel } from "./SpacecraftModel";
import {
  getVisualProfile,
  isSpacecraftObject,
  spacecraftModelFor,
  type TextureKind,
} from "./visualProfiles";

interface ObjectLayerProps {
  objects: readonly PreviewObject[];
  positionsRef: MutableRefObject<Float32Array<ArrayBufferLike>>;
  onSelect?: (objectId: string) => void;
  reducedMotion?: boolean;
  selectedId?: string | null;
}

export function ObjectLayer({
  objects,
  positionsRef,
  onSelect,
  reducedMotion = false,
  selectedId,
}: ObjectLayerProps) {
  const textures = useMemo(() => {
    const kinds = new Set(
      objects
        .filter((object) => !isSpacecraftObject(object))
        .map((object) => getVisualProfile(object.id, object.category).texture),
    );
    const result = new Map<TextureKind, Texture>();
    for (const kind of kinds) {
      try {
        result.set(kind, createProceduralTexture(kind));
      } catch {
        // The colored material below is the no-canvas fallback.
      }
    }
    return result;
  }, [objects]);

  useEffect(
    () => () => {
      textures.forEach((texture) => texture.dispose());
    },
    [textures],
  );

  return (
    <group>
      {objects.map((object, index) => (
        <VisualObject
          index={index}
          key={object.id}
          object={object}
          onSelect={onSelect}
          positionsRef={positionsRef}
          reducedMotion={reducedMotion}
          selected={object.id === selectedId}
          texture={textures.get(
            getVisualProfile(object.id, object.category).texture,
          )}
        />
      ))}
    </group>
  );
}

interface VisualObjectProps {
  index: number;
  object: PreviewObject;
  onSelect?: (objectId: string) => void;
  positionsRef: MutableRefObject<Float32Array<ArrayBufferLike>>;
  reducedMotion: boolean;
  selected: boolean;
  texture?: Texture;
}

function VisualObject({
  index,
  object,
  onSelect,
  positionsRef,
  reducedMotion,
  selected,
  texture,
}: VisualObjectProps) {
  const groupRef = useRef<Group>(null);
  const modelRef = useRef<Group>(null);
  const lastPosition = useRef(new Vector3());
  const currentPosition = useRef(new Vector3());
  const direction = useRef(new Vector3());
  const orientationAxis = useRef(new Vector3(0, 1, 0));
  const hasPreviousPosition = useRef(false);
  const profile = getVisualProfile(object.id, object.category);
  const spacecraft = isSpacecraftObject(object);
  const baseScale = displayScale(object);

  useFrame(({ clock }) => {
    const group = groupRef.current;
    const model = modelRef.current;
    const positions = positionsRef.current;
    if (!group || positions.length < index * 3 + 3) return;
    const position = currentPosition.current.fromArray(positions, index * 3);
    group.position.copy(position);
    group.scale.setScalar(selected ? baseScale * 1.42 : baseScale);

    if (model && !reducedMotion) {
      if (spacecraft) {
        direction.current.copy(position).sub(lastPosition.current);
        if (
          hasPreviousPosition.current &&
          direction.current.lengthSq() > 0.000001
        ) {
          model.quaternion.setFromUnitVectors(
            orientationAxis.current,
            direction.current.normalize(),
          );
        }
      } else {
        const relativeRate = Math.min(
          2,
          Math.max(0.02, 24 / Math.abs(profile.rotationHours || 24)),
        );
        model.rotation.y =
          clock.elapsedTime *
          0.035 *
          relativeRate *
          Math.sign(profile.rotationHours || 1);
      }
    }
    lastPosition.current.copy(position);
    hasPreviousPosition.current = true;
  });

  return (
    <group
      onPointerDown={(event) => {
        event.stopPropagation();
        onSelect?.(object.id);
      }}
      ref={groupRef}
    >
      <group
        ref={modelRef}
        rotation={[0, 0, ((profile.axialTiltDegrees ?? 0) * Math.PI) / 180]}
      >
        {spacecraft ? (
          <SpacecraftModel
            kind={spacecraftModelFor(object.id)}
            selected={selected}
          />
        ) : (
          <CelestialBody
            object={object}
            selected={selected}
            texture={texture}
          />
        )}
      </group>
    </group>
  );
}

function CelestialBody({
  object,
  selected,
  texture,
}: {
  object: PreviewObject;
  selected: boolean;
  texture?: Texture;
}) {
  const profile = getVisualProfile(object.id, object.category);
  const comet = object.category === "COMET";
  return (
    <group>
      <mesh scale={comet ? [1.15, 0.72, 0.82] : 1}>
        {comet ? (
          <dodecahedronGeometry args={[1, 2]} />
        ) : (
          <sphereGeometry args={[1, 36, 24]} />
        )}
        <meshStandardMaterial
          color={object.color}
          emissive={profile.emissive}
          emissiveIntensity={profile.emissiveIntensity ?? 0}
          map={texture}
          metalness={0.02}
          roughness={profile.roughness}
        />
      </mesh>
      {profile.atmosphere ? (
        <mesh scale={1.055}>
          <sphereGeometry args={[1, 28, 18]} />
          <meshBasicMaterial
            blending={AdditiveBlending}
            color={profile.atmosphere}
            opacity={0.12}
            side={BackSide}
            transparent
          />
        </mesh>
      ) : null}
      {profile.rings ? (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry
            args={[profile.rings.innerRadius, profile.rings.outerRadius, 96]}
          />
          <meshStandardMaterial
            color={profile.rings.color}
            opacity={profile.rings.opacity}
            roughness={0.72}
            side={DoubleSide}
            transparent
          />
        </mesh>
      ) : null}
      {comet ? (
        <mesh position={[-2.4, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[0.62, 4.5, 20, 1, true]} />
          <meshBasicMaterial
            blending={AdditiveBlending}
            color="#9bd7df"
            depthWrite={false}
            opacity={0.13}
            side={DoubleSide}
            transparent
          />
        </mesh>
      ) : null}
      {selected ? (
        <mesh scale={1.22}>
          <sphereGeometry args={[1, 20, 16]} />
          <meshBasicMaterial
            color="#a7edf5"
            depthWrite={false}
            opacity={0.15}
            side={BackSide}
            transparent
          />
        </mesh>
      ) : null}
      {object.category === "STAR" ? (
        <pointLight color="#ffd6a0" decay={1.3} distance={48} intensity={8} />
      ) : null}
    </group>
  );
}

function displayScale(object: PreviewObject): number {
  if (object.category === "STAR") return 0.54;
  if (isSpacecraftObject(object)) return 0.15;
  if (object.category === "PLANET") return 0.22;
  if (object.category === "MOON") return 0.14;
  return 0.16;
}
