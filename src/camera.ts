import type { Vec3 } from "./types";
import { dot } from "./vector";

export type RotationMatrix = readonly [Vec3, Vec3, Vec3];

export const identityRotation: RotationMatrix = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

// R_y(yaw) × R_x(-pitch) × R_z(roll), with angles supplied in degrees.
// Positive yaw looks right and positive pitch looks up.
export function cameraRotation(
  yaw: number,
  pitch: number,
  roll: number,
): RotationMatrix {
  const radians = Math.PI / 180;
  const cy = Math.cos(yaw * radians);
  const sy = Math.sin(yaw * radians);
  const cp = Math.cos(-pitch * radians);
  const sp = Math.sin(-pitch * radians);
  const cr = Math.cos(roll * radians);
  const sr = Math.sin(roll * radians);

  return [
    [cy * cr + sy * sp * sr, -cy * sr + sy * sp * cr, sy * cp],
    [cp * sr, cp * cr, -sp],
    [-sy * cr + cy * sp * sr, sy * sr + cy * sp * cr, cy * cp],
  ];
}

export function rotateDirection(matrix: RotationMatrix, direction: Vec3): Vec3 {
  return [
    dot(matrix[0], direction),
    dot(matrix[1], direction),
    dot(matrix[2], direction),
  ];
}
