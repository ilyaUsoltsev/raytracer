import { renderRows } from "./raytracer";
import type { StripJob } from "./worker-renderer";

self.onmessage = ({ data }: MessageEvent<StripJob>) => {
  const image = new ImageData(data.width, data.lastRow - data.firstRow);
  renderRows(
    image,
    data.firstRow,
    data.height,
    data.scene,
    data.lights,
    data.rotation,
    data.position,
  );
  const pixels = image.data.buffer;
  self.postMessage(pixels, { transfer: [pixels] });
};
