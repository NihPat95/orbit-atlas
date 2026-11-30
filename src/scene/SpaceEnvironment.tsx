import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  AdditiveBlending,
  BackSide,
  CanvasTexture,
  SRGBColorSpace,
  type Group,
  type Points,
} from "three";

interface SpaceEnvironmentProps {
  reducedMotion: boolean;
}

export function SpaceEnvironment({ reducedMotion }: SpaceEnvironmentProps) {
  const starsRef = useRef<Points>(null);
  const milkyWayRef = useRef<Group>(null);
  const stars = useMemo(() => createStars(1_400, 0x51a7), []);
  const milkyWay = useMemo(() => createMilkyWay(3_200, 0x8c23), []);
  const milkyWayTexture = useMemo(() => createMilkyWayTexture(), []);

  useEffect(() => () => milkyWayTexture.dispose(), [milkyWayTexture]);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    if (starsRef.current)
      starsRef.current.rotation.y = clock.elapsedTime * 0.0015;
    if (milkyWayRef.current)
      milkyWayRef.current.rotation.z = -0.28 + clock.elapsedTime * 0.0005;
  });

  return (
    <group renderOrder={-10}>
      <mesh renderOrder={-11} rotation={[0.5, 0.12, -0.38]}>
        <sphereGeometry args={[96, 40, 24]} />
        <meshBasicMaterial
          blending={AdditiveBlending}
          depthWrite={false}
          fog={false}
          map={milkyWayTexture}
          opacity={0.82}
          side={BackSide}
          transparent
        />
      </mesh>
      <points frustumCulled={false} ref={starsRef}>
        <bufferGeometry>
          <bufferAttribute
            args={[stars.positions, 3]}
            attach="attributes-position"
          />
          <bufferAttribute args={[stars.colors, 3]} attach="attributes-color" />
        </bufferGeometry>
        <pointsMaterial
          depthWrite={false}
          fog={false}
          opacity={0.88}
          size={0.08}
          sizeAttenuation
          transparent
          vertexColors
        />
      </points>
      <group ref={milkyWayRef} rotation={[0.5, 0.12, -0.28]}>
        <points frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute
              args={[milkyWay.positions, 3]}
              attach="attributes-position"
            />
            <bufferAttribute
              args={[milkyWay.colors, 3]}
              attach="attributes-color"
            />
          </bufferGeometry>
          <pointsMaterial
            blending={AdditiveBlending}
            depthWrite={false}
            fog={false}
            opacity={0.2}
            size={0.34}
            sizeAttenuation
            transparent
            vertexColors
          />
        </points>
      </group>
    </group>
  );
}

function createMilkyWayTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas textures are unavailable");
  const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, "rgb(2 8 14 / 0%)");
  gradient.addColorStop(0.22, "rgb(38 69 104 / 22%)");
  gradient.addColorStop(0.42, "rgb(92 124 161 / 52%)");
  gradient.addColorStop(0.5, "rgb(184 204 226 / 76%)");
  gradient.addColorStop(0.58, "rgb(85 117 153 / 48%)");
  gradient.addColorStop(0.78, "rgb(38 69 104 / 20%)");
  gradient.addColorStop(1, "rgb(2 8 14 / 0%)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createStars(count: number, seed: number) {
  const random = mulberry32(seed);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const palette = [
    [0.72, 0.82, 1],
    [1, 0.9, 0.72],
    [0.9, 0.94, 1],
  ];
  for (let index = 0; index < count; index += 1) {
    const radius = 34 + random() * 70;
    const theta = random() * Math.PI * 2;
    const phi = Math.acos(2 * random() - 1);
    positions.set(
      [
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.cos(phi),
        radius * Math.sin(phi) * Math.sin(theta),
      ],
      index * 3,
    );
    const color = palette[Math.floor(random() * palette.length)];
    const brightness = 0.55 + random() * 0.45;
    colors.set(
      color.map((channel) => channel * brightness),
      index * 3,
    );
  }
  return { positions, colors };
}

function createMilkyWay(count: number, seed: number) {
  const random = mulberry32(seed);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) {
    const angle = random() * Math.PI * 2;
    const radius = 46 + random() * 30;
    const thickness = gaussian(random) * 4.5;
    positions.set(
      [Math.cos(angle) * radius, thickness, Math.sin(angle) * radius],
      index * 3,
    );
    const brightness = 0.45 + random() * 0.45;
    colors.set([0.54 * brightness, 0.66 * brightness, brightness], index * 3);
  }
  return { positions, colors };
}

function gaussian(random: () => number): number {
  return (
    Math.sqrt(-2 * Math.log(Math.max(random(), 0.0001))) *
    Math.cos(2 * Math.PI * random())
  );
}

function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
}
