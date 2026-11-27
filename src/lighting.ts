import { closestIntersection } from "./intersections";
import { lights, spheres } from "./scene";
import type { Vec3 } from "./types";
import { dot, length, reflectRay, subtract } from "./vector";

const shadowRayMin = 0.001;

// Listing 4-3, diffuse and specular lighting with shadows
export function computeLighting(
  point: Vec3,
  normal: Vec3,
  sceneLights = lights,
  scene = spheres,
  view?: Vec3,
  specular = -1,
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
      if (
        closestIntersection(point, direction, shadowRayMin, tMax, scene).sphere
      ) {
        continue;
      }
      intensity +=
        (light.intensity * alignment) / (normalLength * length(direction));

      if (view && specular >= 0) {
        const reflected = reflectRay(direction, normal);
        const facing = dot(reflected, view);
        if (facing > 0) {
          const cosine = Math.min(
            1,
            facing / (length(reflected) * length(view)),
          );
          intensity += light.intensity * cosine ** specular;
        }
      }
    }
  }

  return intensity;
}
