import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** Units are metres. Ground level is y = 0, the main facade looks towards +z. */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const range = (p: number, from: number, to: number) =>
  clamp01((p - from) / (to - from));
const settle = (t: number) => 1 - Math.pow(1 - t, 3);
const smooth = (t: number) => t * t * (3 - 2 * t);

const FOV = 28;
const VIEW = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2));

export type HouseScene = {
  setProgress: (p: number) => void;
  resize: () => void;
  dispose: () => void;
};

/** Where the text ends (px from the top) at the start and the end of the scroll. */
export type TextLimits = { start: number; end: number };

/** `textLimits` returns null when the text stands beside the house, not above it. */
export function createHouseScene(
  canvas: HTMLCanvasElement,
  textLimits: () => TextLimits | null,
): HouseScene {
  const small = window.innerWidth < 768;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.75 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04);
  scene.environment = env.texture;
  room.dispose();
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 260);

  const mat = (color: string, roughness = 0.85) =>
    new THREE.MeshStandardMaterial({ color, roughness });
  const concrete = mat("#b4bab9");
  const plaster = mat("#eef0ee");
  const wood = mat("#a8703f", 0.7);
  const deck = mat("#c09465", 0.75);
  const dark = mat("#232b2b", 0.5);
  const grass = mat("#6f8f5c", 1);
  const soil = mat("#6a5747", 1);
  const poplar = mat("#4d7d42", 1);
  poplar.flatShading = true;
  const trunk = mat("#5b4636", 1);
  const water = mat("#3f8ea3", 0.08);
  const panel = mat("#1d3450", 0.2);
  const fabric = mat("#7d8f88", 1);
  const glass = new THREE.MeshStandardMaterial({
    color: "#a9c8d2",
    roughness: 0.06,
    metalness: 0.15,
    transparent: true,
    opacity: 0.3,
    emissive: "#ffb84f",
    emissiveIntensity: 0,
    depthWrite: false,
  });

  const group = () => {
    const g = new THREE.Group();
    scene.add(g);
    return g;
  };
  const box = (
    parent: THREE.Object3D,
    material: THREE.Material,
    size: [number, number, number],
    at: [number, number, number],
  ) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
    mesh.position.set(...at);
    mesh.castShadow = material !== glass;
    mesh.receiveShadow = material !== glass;
    parent.add(mesh);
    return mesh;
  };
  /** Glass pane with a thin dark frame, split into equal sections along x. */
  const glazing = (
    parent: THREE.Object3D,
    x0: number,
    x1: number,
    y0: number,
    h: number,
    z: number,
    sections: number,
  ) => {
    const w = x1 - x0;
    const cx = (x0 + x1) / 2;
    box(parent, glass, [w, h, 0.05], [cx, y0 + h / 2, z]);
    box(parent, dark, [w, 0.09, 0.12], [cx, y0 + 0.045, z]);
    box(parent, dark, [w, 0.09, 0.12], [cx, y0 + h - 0.045, z]);
    for (let i = 0; i <= sections; i++) {
      box(parent, dark, [0.08, h, 0.12], [x0 + (w / sections) * i, y0 + h / 2, z]);
    }
  };

  // Plot: a cut block of land, like an architect's model.
  const plot = group();
  box(plot, grass, [20, 0.3, 15], [0, -0.15, 0]);
  box(plot, soil, [20, 0.8, 15], [0, -0.7, 0]);
  box(plot, concrete, [1.5, 0.08, 3.8], [3.7, 0.03, 5.6]);
  box(plot, deck, [7, 0.22, 1.7], [-2, 0.11, 4.55]);
  box(plot, plaster, [5.4, 0.14, 1.9], [-2.2, 0.04, 6.35]);
  box(plot, water, [5, 0.04, 1.5], [-2.2, 0.115, 6.35]);
  // Pyramidal poplar crown: radius and height along the trunk
  const crownGeometry = new THREE.LatheGeometry(
    [[0, 0], [0.5, 0.35], [0.8, 1.2], [0.85, 2.2], [0.68, 3.6], [0.38, 4.9], [0, 6]].map(
      ([r, y]) => new THREE.Vector2(r, y),
    ),
    9,
  );
  const trees: [number, number, number][] = [
    [-8.2, -5.2, 1.15],
    [-8.7, -1.6, 0.8],
    [-5.2, -6.2, 0.9],
    [1.2, -6.3, 1.05],
    [8.6, -5.6, 1.2],
    [8.9, 5.2, 0.62],
    [-8.7, 5.6, 0.6],
  ];
  for (const [x, z, s] of trees) {
    const t = new THREE.Group();
    box(t, trunk, [0.25, 1.2, 0.25], [0, 0.6, 0]);
    const crown = new THREE.Mesh(crownGeometry, poplar);
    crown.position.y = 0.7;
    crown.castShadow = true;
    crown.receiveShadow = true;
    t.add(crown);
    t.position.set(x, 0, z);
    t.scale.setScalar(s);
    plot.add(t);
  }

  const foundation = group();
  box(foundation, concrete, [11.4, 0.35, 7.4], [0, 0.175, 0]);
  box(foundation, deck, [10.8, 0.03, 6.8], [0, 0.365, 0]);
  box(foundation, concrete, [1.8, 0.18, 0.6], [3.7, 0.09, 4]);

  // Ground floor: 0.35 to 3.15
  const ground = group();
  box(ground, concrete, [11.2, 2.8, 0.26], [0, 1.75, -3.45]);
  box(ground, concrete, [0.26, 2.8, 7.1], [-5.5, 1.75, 0]);
  box(ground, concrete, [0.26, 2.8, 4.6], [5.5, 1.75, -1.2]);
  box(ground, plaster, [0.16, 2.8, 3.6], [1.2, 1.75, -1.6]);
  box(ground, plaster, [3.4, 2.8, 0.16], [-3.8, 1.75, -0.8]);
  box(ground, dark, [3.6, 2.8, 0.14], [3.75, 1.75, 3.36]);
  for (let i = 0; i < 21; i++) {
    const x = 2.02 + i * 0.174;
    if (x > 3.18 && x < 4.25) continue;
    box(ground, wood, [0.1, 2.8, 0.14], [x, 1.75, 3.48]);
  }
  box(ground, wood, [1, 2.3, 0.1], [3.72, 1.5, 3.46]);
  box(ground, fabric, [2.4, 0.5, 0.9], [-2.6, 0.65, 0.6]);
  box(ground, fabric, [2.4, 0.5, 0.25], [-2.6, 1.05, 0.25]);
  box(ground, wood, [1.1, 0.3, 0.6], [-2.6, 0.55, 1.9]);
  box(ground, wood, [1.8, 0.08, 0.9], [0, 1.1, 0.8]);
  box(ground, dark, [0.1, 0.7, 0.6], [0, 0.72, 0.8]);

  const groundGlass = group();
  glazing(groundGlass, -5.35, 1.95, 0.38, 2.75, 3.35, 5);
  const side = new THREE.Group();
  glazing(side, -1.15, 1.15, 0.38, 2.75, 0, 1);
  side.rotation.y = Math.PI / 2;
  side.position.set(5.45, 0, 2.25);
  groundGlass.add(side);

  // Slab with a roof terrace on its left part
  const slab = group();
  box(slab, plaster, [11.9, 0.3, 8], [0, 3.3, 0.15]);
  box(slab, deck, [4.2, 0.04, 7.4], [-3.7, 3.47, 0.15]);
  box(slab, glass, [4.4, 0.95, 0.04], [-3.7, 3.93, 4.05]);
  box(slab, glass, [0.04, 0.95, 7.8], [-5.87, 3.93, 0.15]);
  box(slab, dark, [4.4, 0.05, 0.07], [-3.7, 4.42, 4.05]);
  box(slab, dark, [0.07, 0.05, 7.8], [-5.87, 4.42, 0.15]);

  // Upper floor: 3.45 to 6.25, cantilevered 1.5 m to the right
  const upper = group();
  box(upper, plaster, [8.8, 0.2, 7.5], [2.9, 3.55, 0.2]);
  box(upper, plaster, [8.8, 2.6, 0.26], [2.9, 4.95, -3.42]);
  box(upper, plaster, [0.26, 2.6, 7.5], [7.17, 4.95, 0.2]);
  box(upper, plaster, [0.26, 2.6, 4], [-1.37, 4.95, -1.55]);
  box(upper, plaster, [0.16, 2.6, 6.8], [3.6, 4.95, 0]);
  box(upper, plaster, [0.9, 2.6, 0.26], [6.85, 4.95, 3.82]);
  box(upper, dark, [2.6, 2.6, 0.14], [-0.2, 4.95, 3.74]);
  for (let i = 0; i < 15; i++) {
    box(upper, wood, [0.1, 2.6, 0.14], [-1.4 + i * 0.174, 4.95, 3.86]);
  }
  box(upper, fabric, [1.8, 0.45, 2], [5.4, 3.9, 0.8]);
  box(upper, plaster, [1.7, 0.2, 0.5], [5.4, 4.2, 0.1]);
  box(upper, wood, [1.9, 0.8, 0.12], [5.4, 4.05, -0.25]);

  const upperGlass = group();
  glazing(upperGlass, 1.1, 6.4, 3.65, 2.6, 3.8, 4);
  const sideUp = new THREE.Group();
  glazing(sideUp, -1.6, 1.6, 3.65, 2.6, 0, 2);
  sideUp.rotation.y = Math.PI / 2;
  sideUp.position.set(-1.37, 0, 2.1);
  upperGlass.add(sideUp);

  const roof = group();
  box(roof, dark, [9.6, 0.28, 8.4], [2.9, 6.39, 0.25]);
  box(roof, concrete, [9.1, 0.06, 7.9], [2.9, 6.55, 0.25]);
  box(roof, concrete, [0.9, 1.1, 0.9], [-0.3, 7.0, -2.4]);
  for (let i = 0; i < 4; i++) {
    const p = box(roof, panel, [1.5, 0.06, 2.6], [1.6 + i * 1.65, 6.95, -0.6]);
    p.rotation.x = 0.26;
  }

  // Light
  const hemi = new THREE.HemisphereLight("#dcebf2", "#7d8a72", 1);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight("#fff1d8", 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
  sun.shadow.camera.left = -16;
  sun.shadow.camera.right = 16;
  sun.shadow.camera.top = 20;
  sun.shadow.camera.bottom = -14;
  sun.shadow.camera.far = 70;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.04;
  scene.add(sun);
  const lamps = (
    [
      [-2.6, 2.6, 1.2],
      [3.5, 2.6, 0],
      [1.6, 5.7, 1.4],
      [5.4, 5.7, 1.4],
    ] as const
  ).map(([x, y, z]) => {
    const l = new THREE.PointLight("#ffbf66", 0, 14, 1.8);
    l.position.set(x, y, z);
    scene.add(l);
    return l;
  });

  const hemiDay = new THREE.Color("#dcebf2");
  const hemiDusk = new THREE.Color("#7f9cc4");
  const sunDay = new THREE.Color("#fff1d8");
  const sunDusk = new THREE.Color("#8fa9d8");
  const target = new THREE.Vector3();
  let progress = 0;
  let width = 1;
  let height = 1;
  let limits: TextLimits | null = null;

  // Outline of the model: plot corners, tallest poplars and the moving roof.
  const outline = [
    [-10, -1.1, -7.5], [10, -1.1, -7.5], [-10, -1.1, 7.5], [10, -1.1, 7.5],
    [-8.2, 8, -5.2], [8.6, 8.3, -5.6], [1.2, 7.4, -6.3], [8.9, 4.5, 5.2],
  ].map(([x, y, z]) => new THREE.Vector3(x, y, z));
  const roofOutline = [
    [-1.9, 7.6, -4], [7.7, 7.4, -4], [-1.9, 6.6, 4.5], [7.7, 6.6, 4.5],
  ].map(([x, y, z]) => new THREE.Vector3(x, y, z));
  const point = new THREE.Vector3();
  /** Top and bottom of the model on screen, px. */
  const extent = () => {
    let top = Infinity;
    let bottom = -Infinity;
    const add = (v: THREE.Vector3, lift: number) => {
      point.copy(v);
      point.y += lift;
      point.project(camera);
      const y = ((1 - point.y) / 2) * height;
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    };
    for (const v of outline) add(v, 0);
    for (const v of roofOutline) add(v, roof.position.y);
    return { top, bottom };
  };

  const draw = () => {
    const p = progress;
    const drop = (o: THREE.Object3D, lift: number, a: number, b: number) => {
      o.position.y = lift * (1 - settle(range(p, a, b)));
    };
    drop(ground, 1.9, 0.07, 0.24);
    drop(slab, 3.7, 0.2, 0.38);
    drop(upper, 5, 0.3, 0.54);
    drop(roof, 7.6, 0.4, 0.7);

    const g = 1 - settle(range(p, 0.66, 0.79));
    groundGlass.position.set(0, ground.position.y, 2.6 * g);
    upperGlass.position.set(0, upper.position.y, 2.6 * g);

    const dusk = smooth(range(p, 0.78, 0.94));
    hemi.color.lerpColors(hemiDay, hemiDusk, dusk);
    hemi.intensity = lerp(1, 0.55, dusk);
    sun.color.lerpColors(sunDay, sunDusk, dusk);
    sun.intensity = lerp(2.6, 0.5, dusk);
    sun.position.set(lerp(13, 18, p), lerp(24, 13, p), lerp(13, 15, p));
    scene.environmentIntensity = lerp(0.45, 0.14, dusk);
    glass.emissiveIntensity = 0.75 * dusk;
    glass.opacity = lerp(0.3, 0.42, dusk);
    for (const l of lamps) l.intensity = 34 * dusk;

    const aspect = width / height;
    const wide = !limits;
    const compact = !wide && width <= 360;
    const t = smooth(range(p, 0, 0.9));
    const close = smooth(range(p, 0.34, 0.9));
    const fitH = wide ? lerp(20, 11, close) / (VIEW * (height <= 520 ? 0.68 : 0.82)) : 0;
    const fitW = 23 / (VIEW * aspect * (wide ? 0.6 : compact ? 0.87 : 1));
    let distance = Math.max(fitH, fitW);
    const az = THREE.MathUtils.degToRad(lerp(50, 24, t));
    const el = THREE.MathUtils.degToRad(lerp(22, 13, t));
    target.set(0.4, lerp(6, 2.9, close), 0);
    camera.aspect = aspect;
    const place = () => {
      camera.position.set(
        target.x + Math.sin(az) * Math.cos(el) * distance,
        target.y + Math.sin(el) * distance,
        target.z + Math.cos(az) * Math.cos(el) * distance,
      );
      camera.lookAt(target);
      camera.far = distance + 60;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
    };
    let shiftX = -width * 0.19;
    let shiftY = 0;
    camera.clearViewOffset();
    if (limits) {
      // Text is above: fit the whole model into the space left under it.
      const from = lerp(limits.start, limits.end, close) + 12;
      const free = Math.max(80, height - 20 - from);
      place();
      let box = extent();
      for (let i = 0; i < 3 && box.bottom - box.top > free; i++) {
        distance *= ((box.bottom - box.top) / free) * 1.005;
        place();
        box = extent();
      }
      shiftX = 0;
      shiftY = (box.top + box.bottom) / 2 - (from + free / 2);
    }
    place();
    camera.setViewOffset(width, height, shiftX, shiftY, width, height);
    renderer.render(scene, camera);
  };

  const resize = () => {
    const parent = canvas.parentElement;
    if (!parent) return;
    width = Math.max(1, parent.clientWidth);
    height = Math.max(1, parent.clientHeight);
    limits = textLimits();
    renderer.setSize(width, height, false);
    draw();
  };

  return {
    setProgress(p) {
      progress = clamp01(p);
      draw();
    },
    resize,
    dispose() {
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      });
      sun.dispose();
      env.dispose();
      renderer.dispose();
    },
  };
}
