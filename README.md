# Three Raytraced Spheres

A TypeScript implementation of the final scene from Gabriel Gambetta’s [Basic Raytracing](https://gabrielgambetta.com/computer-graphics-from-scratch/02-basic-raytracing.html) chapter.

Run `npm install` and `npm run dev`, then open the URL Vite prints. Run `npm run build` to type-check and build the site into `dist/`.

[`index.html`](index.html) defines a 480 × 480 canvas. [`src/main.ts`](src/main.ts) allocates the canvas pixel buffer, calls the renderer, and draws the result with `putImageData`.

| Chapter listing | Function in [`src/raytracer.ts`](src/raytracer.ts) |
| --- | --- |
| 2-1 and 2-2 | `render` loops over the canvas and writes each traced color with `putPixel`. |
| 2-3 | `canvasToViewport` maps centered canvas coordinates to the projection plane. |
| 2-4 | `traceRay` selects the closest valid hit or returns the background color. |
| 2-5 | `intersectRaySphere` solves the ray–sphere intersection quadratic. |
