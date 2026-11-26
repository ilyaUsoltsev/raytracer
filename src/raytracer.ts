export type Vec3 = readonly [number, number, number];
export type Color = Vec3;

export interface Sphere {
  name: string;
  center: Vec3;
  radius: number;
  color: Color;
}

export const origin: Vec3 = [0, 0, 0];
export const viewport = { width: 1, height: 1, distance: 1 };
export const background: Color = [255, 255, 255];
export const spheres: readonly Sphere[] = [
  { name: "Red", center: [0, -1, 13], radius: 1, color: [255, 0, 0] },
  { name: "Blue", center: [2, 0, 4], radius: 1, color: [0, 0, 255] },
  { name: "Green", center: [-2, 0, 4], radius: 1, color: [0, 255, 0] },
  { name: "Floor", center: [0, -5001, 0], radius: 5000, color: [255, 255, 0] },
];

export type Light =
  | { type: "ambient"; intensity: number }
  | { type: "point"; intensity: number; position: Vec3 }
  | { type: "directional"; intensity: number; direction: Vec3 };

export const lights: readonly Light[] = [
  { type: "ambient", intensity: 0.2 },
  { type: "point", intensity: 0.6, position: [2, 1, 0] },
  { type: "directional", intensity: 0.2, direction: [1, 4, 4] },
];

export function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function subtract(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function scale(v: Vec3, factor: number): Vec3 {
  return [v[0] * factor, v[1] * factor, v[2] * factor];
}

function length(v: Vec3): number {
  return Math.sqrt(dot(v, v));
}

// Listing 3-1
export function computeLighting(
  point: Vec3,
  normal: Vec3,
  sceneLights = lights,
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
      intensity +=
        (light.intensity * alignment) / (normalLength * length(direction));
    }
  }

  return intensity;
}

export function pointOnRay(o: Vec3, d: Vec3, t: number): Vec3 {
  return [o[0] + t * d[0], o[1] + t * d[1], o[2] + t * d[2]];
}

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

// Listing 2-4
export function traceRay(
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
  if (!closestSphere) {
    return { t: closestT, sphere: closestSphere, color: background };
  }

  const point = pointOnRay(o, d, closestT);
  const outward = subtract(point, closestSphere.center);
  const normal = scale(outward, 1 / length(outward));
  return {
    t: closestT,
    sphere: closestSphere,
    color: scale(closestSphere.color, computeLighting(point, normal)),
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
