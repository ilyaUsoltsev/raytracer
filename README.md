# Three Raytraced Spheres

A TypeScript raytracer with diffuse shading, specular highlights, hard shadows, and up to three reflection bounces. A large yellow sphere forms the floor beneath the three colored spheres.

Run `npm install` and `npm run dev`, then open the URL Vite prints. Run `npm run build` to type-check and build the site into `dist/`.

[`index.html`](index.html) defines a 480 × 480 canvas. [`src/main.ts`](src/main.ts) allocates the canvas pixel buffer, calls the renderer, and draws the result with `putImageData`.

Scene data lives in [`scene.ts`](src/scene.ts), shared types in [`types.ts`](src/types.ts), and vector helpers in [`vector.ts`](src/vector.ts).

| Chapter listing | Implementation                                                                                                                      |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 2-1 and 2-2     | [`render`](src/raytracer.ts) loops over the canvas and writes each traced color with `putPixel`.                                    |
| 2-3             | [`canvasToViewport`](src/raytracer.ts) maps centered canvas coordinates to the projection plane.                                    |
| 2-5             | [`intersectRaySphere`](src/intersections.ts) solves the ray–sphere intersection quadratic.                                          |
| 4-1             | [`closestIntersection`](src/intersections.ts) finds the nearest hit for camera rays and shadow rays.                                |
| 4-4             | [`traceRay`](src/raytracer.ts) shades the hit and blends in the recursively traced reflection. A miss returns the background color. |
| 4-3             | [`computeLighting`](src/lighting.ts) adds ambient light and diffuse illumination from unblocked lights.                             |

The camera controls set yaw, pitch, and roll in degrees. The renderer applies the resulting rotation matrix to each viewport direction before tracing it from the camera origin. **Reset scene** restores the default orientation.

Choose **Enter first person** to capture the mouse. Use WASD to move relative to the camera heading, Space to rise, and C to descend. Esc releases the mouse. The canvas renders at reduced resolution during navigation and returns to full resolution on exit. **Reset scene** returns the camera to the origin.

Rendering runs in a reusable Web Worker pool. Each worker traces a horizontal strip using the full frame’s viewport coordinates and transfers its pixel buffer back for assembly. While a frame is in flight, edits and movement are combined into the next frame. Browsers that cannot start the worker pool use the same renderer on the main thread.
