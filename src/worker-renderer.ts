import type { RotationMatrix } from "./camera";
import { render } from "./raytracer";
import type { Light, Sphere, Vec3 } from "./types";

interface RenderState {
  scene: readonly Sphere[];
  lights: readonly Light[];
  rotation: RotationMatrix;
  position: Vec3;
}

export interface StripJob extends RenderState {
  width: number;
  height: number;
  firstRow: number;
  lastRow: number;
}

// One frame at a time. Each worker has at most one outstanding strip.
export function createWorkerRenderer() {
  const workers: Worker[] = [];
  const count = Math.min(
    8,
    Math.max(1, (navigator.hardwareConcurrency || 2) - 1),
  );

  function stopWorkers() {
    for (const worker of workers) worker.terminate();
    workers.length = 0;
  }

  try {
    for (let i = 0; i < count; i++) {
      workers.push(
        new Worker(new URL("./render-worker.ts", import.meta.url), {
          type: "module",
        }),
      );
    }
  } catch {
    stopWorkers();
  }

  return async (image: ImageData, state: RenderState) => {
    const { width, height } = image;
    const stripCount = Math.min(height, workers.length);

    if (stripCount > 0) {
      try {
        const strips = await Promise.all(
          workers.slice(0, stripCount).map((worker, index) => {
            const firstRow = Math.floor((index * height) / stripCount);
            const lastRow = Math.floor(((index + 1) * height) / stripCount);
            const job: StripJob = {
              ...state,
              width,
              height,
              firstRow,
              lastRow,
            };
            return new Promise<{ firstRow: number; pixels: ArrayBuffer }>(
              (resolve, reject) => {
                worker.onmessage = ({ data }: MessageEvent<ArrayBuffer>) =>
                  resolve({ firstRow, pixels: data });
                worker.onerror = reject;
                worker.onmessageerror = reject;
                worker.postMessage(job);
              },
            );
          }),
        );
        for (const { firstRow, pixels } of strips) {
          image.data.set(new Uint8ClampedArray(pixels), firstRow * width * 4);
        }
        return;
      } catch {
        stopWorkers();
      }
    }

    render(image, state.scene, state.lights, state.rotation, state.position);
  };
}
