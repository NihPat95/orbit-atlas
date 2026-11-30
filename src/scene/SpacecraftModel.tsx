import type { SpacecraftModelKind } from "./visualProfiles";

interface SpacecraftModelProps {
  kind?: SpacecraftModelKind;
  selected: boolean;
}

const metal = "#c8d1d2";
const darkMetal = "#56636a";
const solar = "#285b86";
const gold = "#d8a84f";

export function SpacecraftModel({ kind, selected }: SpacecraftModelProps) {
  return (
    <group>
      {kind === "iss" ? <Iss /> : null}
      {kind === "hubble" ? <Hubble /> : null}
      {kind === "jwst" ? <Jwst /> : null}
      {kind === "voyager" ? <Voyager /> : null}
      {kind === "parker" ? <Parker /> : null}
      {!kind ? <FallbackSatellite /> : null}
      {selected ? (
        <mesh scale={1.55}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshBasicMaterial
            color="#9be7f2"
            depthWrite={false}
            opacity={0.13}
            transparent
          />
        </mesh>
      ) : null}
    </group>
  );
}

function Panel({
  position,
  scale,
}: {
  position: [number, number, number];
  scale: [number, number, number];
}) {
  return (
    <mesh position={position} scale={scale}>
      <boxGeometry />
      <meshStandardMaterial color={solar} metalness={0.35} roughness={0.42} />
    </mesh>
  );
}

function Iss() {
  return (
    <group rotation={[0, 0, Math.PI / 2]}>
      <mesh scale={[0.15, 1.25, 0.15]}>
        <boxGeometry />
        <meshStandardMaterial color={metal} metalness={0.72} roughness={0.3} />
      </mesh>
      <Panel position={[-0.62, 0, 0]} scale={[0.44, 1.05, 0.035]} />
      <Panel position={[0.62, 0, 0]} scale={[0.44, 1.05, 0.035]} />
      <mesh position={[0, 0.75, 0]} scale={[0.42, 0.12, 0.12]}>
        <boxGeometry />
        <meshStandardMaterial
          color={darkMetal}
          metalness={0.7}
          roughness={0.35}
        />
      </mesh>
    </group>
  );
}

function Hubble() {
  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      <mesh scale={[0.36, 0.85, 0.36]}>
        <cylinderGeometry args={[1, 1, 2, 20]} />
        <meshStandardMaterial color={metal} metalness={0.8} roughness={0.24} />
      </mesh>
      <Panel position={[-0.78, 0, 0]} scale={[0.48, 0.55, 0.035]} />
      <Panel position={[0.78, 0, 0]} scale={[0.48, 0.55, 0.035]} />
    </group>
  );
}

function Jwst() {
  return (
    <group rotation={[0.3, 0, 0]}>
      <mesh position={[0, 0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.58, 0.58, 0.12, 6]} />
        <meshStandardMaterial color={gold} metalness={0.62} roughness={0.35} />
      </mesh>
      <mesh position={[0, -0.25, 0]} scale={[1.25, 0.06, 0.72]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color="#d7b468"
          metalness={0.45}
          roughness={0.38}
        />
      </mesh>
    </group>
  );
}

function Voyager() {
  return (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.7, 0.3, 24, 1, true]} />
        <meshStandardMaterial
          color={metal}
          metalness={0.62}
          roughness={0.4}
          side={2}
        />
      </mesh>
      <mesh position={[0, -0.5, 0]} scale={[0.2, 0.5, 0.2]}>
        <boxGeometry />
        <meshStandardMaterial color={gold} metalness={0.58} roughness={0.4} />
      </mesh>
      <mesh
        position={[0.9, -0.55, 0]}
        rotation={[0, 0, Math.PI / 2]}
        scale={[0.06, 0.95, 0.06]}
      >
        <cylinderGeometry args={[1, 1, 1, 8]} />
        <meshStandardMaterial color={darkMetal} />
      </mesh>
    </group>
  );
}

function Parker() {
  return (
    <group>
      <mesh scale={[0.5, 0.65, 0.5]}>
        <cylinderGeometry args={[0.65, 0.48, 1.3, 16]} />
        <meshStandardMaterial color={gold} metalness={0.62} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.72, 0]} scale={[0.68, 0.08, 0.68]}>
        <cylinderGeometry args={[1, 1, 1, 24]} />
        <meshStandardMaterial
          color="#e8ece5"
          metalness={0.25}
          roughness={0.65}
        />
      </mesh>
      <Panel position={[-0.78, -0.25, 0]} scale={[0.4, 0.38, 0.035]} />
      <Panel position={[0.78, -0.25, 0]} scale={[0.4, 0.38, 0.035]} />
    </group>
  );
}

function FallbackSatellite() {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.75, 0.75, 0.75]} />
        <meshStandardMaterial color={metal} metalness={0.7} roughness={0.34} />
      </mesh>
      <Panel position={[-0.78, 0, 0]} scale={[0.48, 0.42, 0.04]} />
      <Panel position={[0.78, 0, 0]} scale={[0.48, 0.42, 0.04]} />
    </group>
  );
}
