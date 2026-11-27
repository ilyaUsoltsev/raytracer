import "./style.css";
import { cameraRotation, identityRotation } from "./camera";
import { enableFirstPerson, moveCamera } from "./first-person";
import { createWorkerRenderer } from "./worker-renderer";
import { lights, origin, spheres } from "./scene";
import type { Color, Light, Sphere, Vec3 } from "./types";

const canvas = document.querySelector<HTMLCanvasElement>("#scene")!;
const context = canvas.getContext("2d");
if (!context) throw new Error("A 2D canvas is required to render the scene.");

const fullWidth = canvas.width;
const fullHeight = canvas.height;
const fullImage = context.createImageData(fullWidth, fullHeight);
const navigationImage = context.createImageData(fullWidth * 2, fullHeight * 2);
let image = fullImage;
const objects = document.querySelector<HTMLSelectElement>("#objects")!;
const add = document.querySelector<HTMLButtonElement>("#add")!;
const remove = document.querySelector<HTMLButtonElement>("#remove")!;
const reset = document.querySelector<HTMLButtonElement>("#reset")!;
const form = document.querySelector<HTMLFormElement>("#properties")!;
const fields = form.querySelector("fieldset")!;
const name = form.querySelector<HTMLInputElement>("#name")!;
const x = form.querySelector<HTMLInputElement>("#x")!;
const y = form.querySelector<HTMLInputElement>("#y")!;
const z = form.querySelector<HTMLInputElement>("#z")!;
const radius = form.querySelector<HTMLInputElement>("#radius")!;
const color = form.querySelector<HTMLInputElement>("#color")!;
const specular = form.querySelector<HTMLInputElement>("#specular")!;
const reflective = form.querySelector<HTMLInputElement>("#reflective")!;
const status = document.querySelector<HTMLElement>("#status")!;

const camera = document.querySelector<HTMLFieldSetElement>("#camera")!;
const yaw = camera.querySelector<HTMLInputElement>("#yaw")!;
const pitch = camera.querySelector<HTMLInputElement>("#pitch")!;
const roll = camera.querySelector<HTMLInputElement>("#roll")!;

let rotation = identityRotation;
let position = origin;
let yawAngle = 0;
let pitchAngle = 0;
let rollAngle = 0;
let scene = [...spheres];
let sceneLights = [...lights];
const renderFrame = createWorkerRenderer();
let busy = false;
let redraw = false;

function draw() {
  redraw = true;
  if (busy) return;
  busy = true;
  requestAnimationFrame(async () => {
    redraw = false;
    const target = image;
    try {
      await renderFrame(target, {
        scene,
        lights: sceneLights,
        rotation,
        position,
      });
      // Keep showing completed frames during movement, but skip obsolete resolutions.
      if (target === image) context!.putImageData(target, 0, 0);
    } finally {
      busy = false;
      if (redraw) draw();
    }
  });
}

function loadSelection() {
  const sphere = scene[objects.selectedIndex];
  fields.disabled = !sphere;
  remove.disabled = !sphere;
  radius.setCustomValidity("");
  status.textContent = sphere ? "" : "Add a sphere to start editing.";
  if (!sphere) {
    form.reset();
    return;
  }

  name.value = sphere.name;
  x.value = String(sphere.center[0]);
  y.value = String(sphere.center[1]);
  z.value = String(sphere.center[2]);
  radius.value = String(sphere.radius);
  specular.value = String(sphere.specular ?? -1);
  reflective.value = String(sphere.reflective ?? 0);
  color.value =
    "#" +
    sphere.color
      .map((channel) => channel.toString(16).padStart(2, "0"))
      .join("");
}

function refreshObjects(index: number) {
  objects.replaceChildren(...scene.map((sphere) => new Option(sphere.name)));
  objects.disabled = scene.length === 0;
  objects.selectedIndex = index;
  loadSelection();
  draw();
}

objects.addEventListener("change", loadSelection);
form.addEventListener("submit", (event) => event.preventDefault());
form.addEventListener("input", () => {
  const index = objects.selectedIndex;
  if (index < 0) return;

  radius.setCustomValidity(
    radius.valueAsNumber <= 0 ? "Enter a radius greater than zero." : "",
  );
  const invalid = form.querySelector<HTMLInputElement>("input:invalid");
  status.textContent = invalid ? invalid.validationMessage : "";
  if (invalid) return;

  const hex = Number.parseInt(color.value.slice(1), 16);
  const rgb: Color = [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
  const sphere: Sphere = {
    name: name.value.trim() || scene[index].name,
    center: [x.valueAsNumber, y.valueAsNumber, z.valueAsNumber],
    radius: radius.valueAsNumber,
    color: rgb,
    specular: specular.valueAsNumber,
    reflective: reflective.valueAsNumber,
  };
  scene[index] = sphere;
  objects.options[index].text = sphere.name;
  draw();
});

let nextNumber = 1;
add.addEventListener("click", () => {
  scene.push({
    name: "Sphere " + nextNumber++,
    center: [0, 0, 4],
    radius: 0.75,
    specular: -1,
    reflective: 0,
    color: [160, 80, 240],
  });
  refreshObjects(scene.length - 1);
});

remove.addEventListener("click", () => {
  const index = objects.selectedIndex;
  if (index < 0) return;
  scene.splice(index, 1);
  refreshObjects(Math.min(index, scene.length - 1));
});

const lightSelect = document.querySelector<HTMLSelectElement>("#lights")!;
const addLight = document.querySelector<HTMLButtonElement>("#add-light")!;
const removeLight = document.querySelector<HTMLButtonElement>("#remove-light")!;
const lightForm = document.querySelector<HTMLFormElement>("#light-properties")!;
const lightFields = lightForm.querySelector("fieldset")!;
const lightType = lightForm.querySelector<HTMLSelectElement>("#light-type")!;
const intensity = lightForm.querySelector<HTMLInputElement>("#intensity")!;
const vectorGroup = lightForm.querySelector<HTMLElement>("#light-vector")!;
const [lightX, lightY, lightZ] = vectorGroup.querySelectorAll("input");
const vectorLabels = vectorGroup.querySelectorAll("span");
const lightStatus = document.querySelector<HTMLElement>("#light-status")!;

const lightNames: Record<Light["type"], string> = {
  ambient: "Ambient",
  point: "Point",
  directional: "Directional",
};

function defaultVector(type: Light["type"]): Vec3 {
  return type === "point" ? [2, 1, 0] : [1, 4, 4];
}

function showVector(type: Light["type"], vector: Vec3) {
  const label = type === "point" ? "Position" : "Direction";
  vectorGroup.hidden = type === "ambient";
  vectorGroup.setAttribute("aria-label", label);
  for (const [index, input] of [lightX, lightY, lightZ].entries()) {
    input.disabled = vectorGroup.hidden;
    input.value = String(vector[index]);
    vectorLabels[index].textContent = label + " " + "XYZ"[index];
  }
}

function loadLight() {
  const light = sceneLights[lightSelect.selectedIndex];
  lightFields.disabled = !light;
  removeLight.disabled = !light;
  lightStatus.textContent = light ? "" : "Add a light to start editing.";
  if (!light) {
    lightForm.reset();
    showVector("ambient", defaultVector("ambient"));
    return;
  }

  lightType.value = light.type;
  intensity.value = String(light.intensity);
  const vector =
    light.type === "point"
      ? light.position
      : light.type === "directional"
        ? light.direction
        : defaultVector(light.type);
  showVector(light.type, vector);
}

function refreshLights(index: number) {
  lightSelect.replaceChildren(
    ...sceneLights.map(
      (light, i) => new Option(lightNames[light.type] + " " + (i + 1)),
    ),
  );
  lightSelect.disabled = sceneLights.length === 0;
  lightSelect.selectedIndex = index;
  loadLight();
  draw();
}

lightSelect.addEventListener("change", loadLight);
lightForm.addEventListener("submit", (event) => event.preventDefault());
lightForm.addEventListener("input", (event) => {
  const index = lightSelect.selectedIndex;
  if (index < 0) return;

  const type = lightType.value as Light["type"];
  if (event.target === lightType) showVector(type, defaultVector(type));

  const invalid = lightForm.querySelector<HTMLInputElement>("input:invalid");
  lightStatus.textContent = invalid ? invalid.validationMessage : "";
  if (invalid) return;

  const vector: Vec3 = [
    lightX.valueAsNumber,
    lightY.valueAsNumber,
    lightZ.valueAsNumber,
  ];
  if (type === "directional" && vector.every((value) => value === 0)) {
    lightStatus.textContent = "Enter a nonzero light direction.";
    return;
  }

  const value = intensity.valueAsNumber;
  if (type === "point") {
    sceneLights[index] = { type, intensity: value, position: vector };
  } else if (type === "directional") {
    sceneLights[index] = { type, intensity: value, direction: vector };
  } else {
    sceneLights[index] = { type, intensity: value };
  }
  lightSelect.options[index].text = lightNames[type] + " " + (index + 1);
  draw();
});

addLight.addEventListener("click", () => {
  sceneLights.push({
    type: "point",
    intensity: 0.4,
    position: defaultVector("point"),
  });
  refreshLights(sceneLights.length - 1);
});

removeLight.addEventListener("click", () => {
  const index = lightSelect.selectedIndex;
  if (index < 0) return;
  sceneLights.splice(index, 1);
  refreshLights(Math.min(index, sceneLights.length - 1));
});

function updateRotation() {
  rotation = cameraRotation(yawAngle, pitchAngle, rollAngle);
  draw();
}

camera.addEventListener("input", () => {
  if (camera.querySelector("input:invalid")) return;
  yawAngle = yaw.valueAsNumber;
  pitchAngle = pitch.valueAsNumber;
  rollAngle = roll.valueAsNumber;
  updateRotation();
});

enableFirstPerson(
  canvas,
  document.querySelector<HTMLButtonElement>("#first-person")!,
  document.querySelector<HTMLElement>("#navigation-status")!,
  (yawDelta, pitchDelta) => {
    yawAngle = (yawAngle + yawDelta) % 360;
    pitchAngle = Math.max(-89, Math.min(89, pitchAngle + pitchDelta));
    yaw.value = yawAngle.toFixed(2);
    pitch.value = pitchAngle.toFixed(2);
    updateRotation();
  },
  (movement, seconds) => {
    if (!seconds || movement.every((value) => value === 0)) return;
    position = moveCamera(position, yawAngle, movement, seconds);
    draw();
  },
  (locked) => {
    image = locked ? navigationImage : fullImage;
    canvas.width = image.width;
    canvas.height = image.height;
    draw();
  },
);

reset.addEventListener("click", () => {
  position = origin;
  yawAngle = pitchAngle = rollAngle = 0;
  yaw.value = pitch.value = roll.value = "0";
  rotation = identityRotation;
  scene = [...spheres];
  sceneLights = [...lights];
  nextNumber = 1;
  refreshObjects(0);
  refreshLights(0);
});

refreshObjects(0);
refreshLights(0);
