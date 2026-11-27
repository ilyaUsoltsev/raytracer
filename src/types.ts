export type Vec3 = readonly [number, number, number];
export type Color = Vec3;

export interface Sphere {
  name: string;
  center: Vec3;
  radius: number;
  color: Color;
  specular?: number;
  reflective?: number;
}

export type Light =
  | { type: "ambient"; intensity: number }
  | { type: "point"; intensity: number; position: Vec3 }
  | { type: "directional"; intensity: number; direction: Vec3 };
