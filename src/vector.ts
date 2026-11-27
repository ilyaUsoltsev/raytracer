import type { Vec3 } from "./types";

export function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

export function subtract(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

export function scale(v: Vec3, factor: number): Vec3 {
  return [v[0] * factor, v[1] * factor, v[2] * factor];
}

export function length(v: Vec3): number {
  return Math.sqrt(dot(v, v));
}

export function pointOnRay(o: Vec3, d: Vec3, t: number): Vec3 {
  return [o[0] + t * d[0], o[1] + t * d[1], o[2] + t * d[2]];
}

export function add(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

// The ray points toward its source and the normal has unit length.
export function reflectRay(ray: Vec3, normal: Vec3): Vec3 {
  return subtract(scale(normal, 2 * dot(normal, ray)), ray);
}
