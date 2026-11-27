import { closestIntersection } from "./intersections";
import { computeLighting } from "./lighting";
import { background, lights, origin, spheres, viewport } from "./scene";
import type { Color, Vec3 } from "./types";
import { length, pointOnRay, scale, subtract } from "./vector";

export { closestIntersection, intersectRaySphere } from "./intersections";
export { computeLighting } from "./lighting";
export { background, lights, origin, spheres, viewport } from "./scene";
export type { Color, Light, Sphere, Vec3 } from "./types";
export { dot, pointOnRay } from "./vector";

// Listing 2-3
export function canvasToViewport(
  x: number,
  y: number,
  width: number,
  height: number,
): Vec3 {
  return [
    (x * viewport.width) / width,
    (y * viewport.height) / height,
    viewport.distance,
  ];
}

// Listing 4-2
export function traceRay(
  o: Vec3,
  d: Vec3,
  tMin: number,
  tMax: number,
  scene = spheres,
) {
  const hit = closestIntersection(o, d, tMin, tMax, scene);
  if (!hit.sphere) {
    return { ...hit, color: background };
  }

  const point = pointOnRay(o, d, hit.t);
  const outward = subtract(point, hit.sphere.center);
  const normal = scale(outward, 1 / length(outward));
  return {
    ...hit,
    color: scale(hit.sphere.color, computeLighting(point, normal, lights, scene)),
  };
}

export function putPixel(
  image: ImageData,
  column: number,
  row: number,
  color: Color,
) {
  const offset = 4 * (row * image.width + column);
  image.data.set([...color, 255], offset);
}

export function centeredPixel(
  column: number,
  row: number,
  width: number,
  height: number,
) {
  return [column + 0.5 - width / 2, height / 2 - row - 0.5] as const;
}

// Listings 2-1 and 2-2
export function render(image: ImageData) {
  for (let row = 0; row < image.height; row++) {
    for (let column = 0; column < image.width; column++) {
      const [x, y] = centeredPixel(column, row, image.width, image.height);
      const direction = canvasToViewport(x, y, image.width, image.height);
      const { color } = traceRay(origin, direction, 1, Infinity);
      putPixel(image, column, row, color);
    }
  }
}
