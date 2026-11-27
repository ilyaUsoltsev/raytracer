import type { Color, Light, Sphere, Vec3 } from "./types";

export const origin: Vec3 = [0, 0, 0];
export const viewport = { width: 1, height: 1, distance: 1 };
export const background: Color = [255, 255, 255];
export const spheres: readonly Sphere[] = [
  {
    name: "Red",
    center: [0, -1, 3],
    radius: 1,
    color: [255, 0, 0],
    specular: 500,
    reflective: 0.2,
  },
  {
    name: "Blue",
    center: [-2, 0, 4],
    radius: 1,
    color: [0, 0, 255],
    specular: 500,
    reflective: 0.3,
  },
  {
    name: "Green",
    center: [2, 0, 4],
    radius: 1,
    color: [0, 255, 0],
    specular: 10,
    reflective: 0.4,
  },
  {
    name: "Floor",
    center: [0, -5001, 0],
    radius: 5000,
    color: [255, 255, 0],
    specular: 1000,
    reflective: 0.5,
  },
];

export const lights: readonly Light[] = [
  { type: "ambient", intensity: 0.2 },
  { type: "point", intensity: 0.6, position: [2, 1, 0] },
  { type: "directional", intensity: 0.2, direction: [1, 4, 4] },
];
