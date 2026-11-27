import { identityRotation, rotateDirection } from "./camera";
import type { RotationMatrix } from "./camera";
import { closestIntersection } from "./intersections";
import { computeLighting } from "./lighting";
import { background, lights, origin, spheres, viewport } from "./scene";
import type { Color, Sphere, Vec3 } from "./types";
import { add, length, pointOnRay, reflectRay, scale, subtract } from "./vector";

export { closestIntersection, intersectRaySphere } from "./intersections";
export { computeLighting } from "./lighting";
export { background, lights, origin, spheres, viewport } from "./scene";
export type { Color, Light, Sphere, Vec3 } from "./types";
export { dot, pointOnRay, reflectRay } from "./vector";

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

const reflectionDepth = 2;
const reflectionRayMin = 0.001;

// Listing 4-4
export function traceRay(
  o: Vec3,
  d: Vec3,
  tMin: number,
  tMax: number,
  scene = spheres,
  sceneLights = lights,
  depth = reflectionDepth,
): { t: number; sphere: Sphere | undefined; color: Color } {
  const hit = closestIntersection(o, d, tMin, tMax, scene);
  if (!hit.sphere) {
    return { ...hit, color: background };
  }

  const point = pointOnRay(o, d, hit.t);
  const outward = subtract(point, hit.sphere.center);
  const normal = scale(outward, 1 / length(outward));
  const view = scale(d, -1);
  const intensity = computeLighting(
    point,
    normal,
    sceneLights,
    scene,
    view,
    hit.sphere.specular,
  );
  const localColor = scale(hit.sphere.color, intensity);
  const reflective = hit.sphere.reflective ?? 0;
  if (depth <= 0 || reflective <= 0) {
    return { ...hit, color: localColor };
  }

  const reflected = traceRay(
    point,
    reflectRay(view, normal),
    reflectionRayMin,
    Infinity,
    scene,
    sceneLights,
    depth - 1,
  );
  return {
    ...hit,
    color: add(
      scale(localColor, 1 - reflective),
      scale(reflected.color, reflective),
    ),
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
export function render(
  image: ImageData,
  scene = spheres,
  sceneLights = lights,
  rotation: RotationMatrix = identityRotation,
  cameraPosition: Vec3 = origin,
) {
  renderRows(
    image,
    0,
    image.height,
    scene,
    sceneLights,
    rotation,
    cameraPosition,
  );
}

export function renderRows(
  image: ImageData,
  firstRow: number,
  frameHeight: number,
  scene = spheres,
  sceneLights = lights,
  rotation: RotationMatrix = identityRotation,
  cameraPosition: Vec3 = origin,
) {
  for (let row = 0; row < image.height; row++) {
    for (let column = 0; column < image.width; column++) {
      const [x, y] = centeredPixel(
        column,
        firstRow + row,
        image.width,
        frameHeight,
      );
      const direction = rotateDirection(
        rotation,
        canvasToViewport(x, y, image.width, frameHeight),
      );
      const { color } = traceRay(
        cameraPosition,
        direction,
        1,
        Infinity,
        scene,
        sceneLights,
        reflectionDepth,
      );
      putPixel(image, column, row, color);
    }
  }
}
