import {
  CanvasTexture,
  Color,
  LinearFilter,
  RepeatWrapping,
  SRGBColorSpace,
} from "three";

import type { TextureKind } from "./visualProfiles";

const palettes: Record<TextureKind, readonly [string, string, string]> = {
  sun: ["#ff8b22", "#ffc75b", "#fff0a3"],
  mercury: ["#5f5b56", "#948d83", "#c7beb0"],
  venus: ["#9f652c", "#d69a4d", "#f0cf83"],
  earth: ["#071b3d", "#1766a3", "#75b7dc"],
  mars: ["#642615", "#a94627", "#d88755"],
  jupiter: ["#7b4e3a", "#c69b72", "#ead4ad"],
  saturn: ["#8e784c", "#cfbd82", "#eadcae"],
  ice: ["#73a9b0", "#a8d4d8", "#d7f0ef"],
  neptune: ["#172b78", "#2855bd", "#7399ef"],
  rocky: ["#352f2c", "#6f655e", "#aaa098"],
  moon: ["#4b4b49", "#878783", "#c3c1ba"],
  io: ["#7c5d1f", "#d2a83c", "#f1db78"],
  europa: ["#8a7962", "#c9b89c", "#ebe0c9"],
  titan: ["#7c4d1f", "#c47c2d", "#e4b75e"],
  pluto: ["#55443c", "#9d806c", "#d5bda9"],
};

export function createProceduralTexture(kind: TextureKind): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas textures are unavailable");

  const [dark, middle, light] = palettes[kind];
  const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, dark);
  gradient.addColorStop(0.5, light);
  gradient.addColorStop(1, dark);
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const seed = kind
    .split("")
    .reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const random = mulberry32(seed);
  context.globalAlpha = 0.38;
  for (let index = 0; index < 280; index += 1) {
    const radius = 1 + random() * 7;
    context.fillStyle = random() > 0.5 ? middle : dark;
    context.beginPath();
    context.ellipse(
      random() * canvas.width,
      random() * canvas.height,
      radius * (1 + random() * 2.5),
      radius,
      random() * Math.PI,
      0,
      Math.PI * 2,
    );
    context.fill();
  }

  if (
    ["jupiter", "saturn", "venus", "titan", "neptune", "ice"].includes(kind)
  ) {
    drawBands(context, canvas.height, middle, light);
  }
  if (kind === "earth") drawEarth(context);
  if (kind === "jupiter") drawJupiterStorm(context);
  if (["mars", "moon", "mercury", "rocky", "pluto"].includes(kind)) {
    drawCraters(context, random, dark, canvas.width, canvas.height);
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearFilter;
  texture.wrapS = RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

function drawBands(
  context: CanvasRenderingContext2D,
  height: number,
  middle: string,
  light: string,
): void {
  context.globalAlpha = 0.28;
  for (let y = 5; y < height; y += 9) {
    context.fillStyle = y % 18 === 5 ? light : middle;
    context.fillRect(0, y, 256, 3 + (y % 4));
  }
}

function drawEarth(context: CanvasRenderingContext2D): void {
  context.globalAlpha = 0.9;
  context.fillStyle = "#477c3d";
  const land = [
    [40, 38, 28, 13, -0.3],
    [78, 70, 17, 29, 0.35],
    [146, 37, 42, 16, 0.1],
    [175, 67, 23, 19, -0.4],
    [218, 84, 17, 9, 0.2],
  ] as const;
  for (const [x, y, rx, ry, rotation] of land) {
    context.beginPath();
    context.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 0.35;
  context.strokeStyle = "#ffffff";
  context.lineWidth = 2;
  for (let y = 15; y < 120; y += 18) {
    context.beginPath();
    context.moveTo(0, y);
    context.bezierCurveTo(70, y - 7, 170, y + 8, 256, y - 2);
    context.stroke();
  }
}

function drawJupiterStorm(context: CanvasRenderingContext2D): void {
  context.globalAlpha = 0.75;
  context.fillStyle = "#a84f34";
  context.beginPath();
  context.ellipse(184, 78, 19, 8, -0.08, 0, Math.PI * 2);
  context.fill();
}

function drawCraters(
  context: CanvasRenderingContext2D,
  random: () => number,
  color: string,
  width: number,
  height: number,
): void {
  context.globalAlpha = 0.28;
  context.strokeStyle = color;
  for (let index = 0; index < 28; index += 1) {
    context.lineWidth = 1 + random();
    context.beginPath();
    context.arc(
      random() * width,
      random() * height,
      2 + random() * 7,
      0,
      Math.PI * 2,
    );
    context.stroke();
  }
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

export function textureBaseColor(kind: TextureKind): Color {
  return new Color(palettes[kind][1]);
}
