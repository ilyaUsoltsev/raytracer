import { closestIntersection } from "./intersections";
import { lights, spheres } from "./scene";
import type { Vec3 } from "./types";
import { dot, length, subtract } from "./vector";

const shadowRayMin = 0.001;

// Listing 4-3, diffuse lighting with shadows
export function computeLighting(
  point: Vec3,
  normal: Vec3,
  sceneLights = lights,
  scene = spheres,
): number {
  let intensity = 0;
  const normalLength = length(normal);

  for (const light of sceneLights) {
    if (light.type === "ambient") {
      intensity += light.intensity;
      continue;
    }

    const direction =
      light.type === "point"
        ? subtract(light.position, point)
        : light.direction;
    const alignment = dot(normal, direction);
    if (alignment > 0) {
      // The point light is at t = 1 along the unnormalized direction.
      const tMax = light.type === "point" ? 1 : Infinity;
      if (closestIntersection(point, direction, shadowRayMin, tMax, scene).sphere) {
        continue;
      }
      intensity +=
        (light.intensity * alignment) / (normalLength * length(direction));
    }
  }

  return intensity;
}
