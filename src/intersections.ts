import { spheres } from "./scene";
import type { Sphere, Vec3 } from "./types";
import { dot, subtract } from "./vector";

// Listing 2-5
export function intersectRaySphere(o: Vec3, d: Vec3, sphere: Sphere) {
  const co = subtract(o, sphere.center);
  const a = dot(d, d);
  const b = 2 * dot(co, d);
  const c = dot(co, co) - sphere.radius ** 2;
  const discriminant = b * b - 4 * a * c;
  const root = Math.sqrt(discriminant);
  const roots: readonly [number, number] =
    discriminant < 0 || a === 0
      ? [Infinity, Infinity]
      : [(-b + root) / (2 * a), (-b - root) / (2 * a)];
  return { a, b, c, discriminant, roots };
}

// Listing 4-1
export function closestIntersection(
  o: Vec3,
  d: Vec3,
  tMin: number,
  tMax: number,
  scene = spheres,
) {
  let closestT = Infinity;
  let closestSphere: Sphere | undefined;
  for (const sphere of scene) {
    for (const t of intersectRaySphere(o, d, sphere).roots) {
      if (t >= tMin && t <= tMax && t < closestT) {
        closestT = t;
        closestSphere = sphere;
      }
    }
  }
  return { t: closestT, sphere: closestSphere };
}
