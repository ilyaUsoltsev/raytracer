import type { Vec3 } from "./types";
import { add, length, scale } from "./vector";

const movementKeys = new Set(["KeyW", "KeyA", "KeyS", "KeyD", "Space", "KeyC"]);
const speed = 3;
const sensitivity = 0.15;

export function moveCamera(
  position: Vec3,
  yaw: number,
  movement: Vec3,
  seconds: number,
): Vec3 {
  const [right, up, forward] = movement;
  const angle = (yaw * Math.PI) / 180;
  const direction: Vec3 = [
    right * Math.cos(angle) + forward * Math.sin(angle),
    up,
    forward * Math.cos(angle) - right * Math.sin(angle),
  ];
  const magnitude = length(direction);
  return magnitude > 0
    ? add(position, scale(direction, (speed * seconds) / magnitude))
    : position;
}

export function enableFirstPerson(
  canvas: HTMLCanvasElement,
  button: HTMLButtonElement,
  status: HTMLElement,
  onLook: (yawDelta: number, pitchDelta: number) => void,
  onMove: (movement: Vec3, seconds: number) => void,
  onLock: (locked: boolean) => void,
) {
  const keys = new Set<string>();
  let frame: number | undefined;
  let lastTime: number | undefined;
  const locked = () => document.pointerLockElement === canvas;

  function clearMovement() {
    keys.clear();
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = lastTime = undefined;
  }

  function move(time: number) {
    const seconds = Math.min((time - (lastTime ?? time)) / 1000, 0.1);
    lastTime = time;
    const axis = (positive: string, negative: string) =>
      Number(keys.has(positive)) - Number(keys.has(negative));
    onMove(
      [axis("KeyD", "KeyA"), axis("Space", "KeyC"), axis("KeyW", "KeyS")],
      seconds,
    );
    frame = requestAnimationFrame(move);
  }

  function lockFailed() {
    status.textContent =
      "Mouse capture is unavailable in this browser or window.";
  }

  button.addEventListener("click", async () => {
    if (locked()) {
      document.exitPointerLock();
      return;
    }
    try {
      await canvas.requestPointerLock();
    } catch {
      lockFailed();
    }
  });
  document.addEventListener("pointerlockerror", lockFailed);
  document.addEventListener("pointerlockchange", () => {
    clearMovement();
    const active = locked();
    button.textContent = active ? "Exit first person" : "Enter first person";
    status.textContent = "";
    onLock(active);
  });
  document.addEventListener("mousemove", (event) => {
    if (locked())
      onLook(event.movementX * sensitivity, -event.movementY * sensitivity);
  });
  document.addEventListener("keydown", (event) => {
    if (!locked() || !movementKeys.has(event.code)) return;
    event.preventDefault();
    keys.add(event.code);
    if (frame === undefined) frame = requestAnimationFrame(move);
  });
  document.addEventListener("keyup", (event) => {
    keys.delete(event.code);
    if (keys.size === 0) clearMovement();
  });
  window.addEventListener("blur", clearMovement);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearMovement();
  });
}
