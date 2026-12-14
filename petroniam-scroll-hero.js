
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

// =========================================================
// PETRONIAM | CINEMATIC PETROCHEMICAL ENVIRONMENT
// Golden Hour - Procedural Industrial Refinery
// Version 1.0
// =========================================================

const section = document.querySelector("#pn3d-hero");
const canvas = document.querySelector("#pn3d-canvas");

if (section && canvas) {

  // -------------------------------------------------------
  // 01. SCENE
  // -------------------------------------------------------

  const scene = new THREE.Scene();

  scene.background = new THREE.Color("#473b35");
  scene.fog = new THREE.FogExp2("#514239", 0.009);

  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 300);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance"
  });

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, 1.5)
  );

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  // -------------------------------------------------------
  // 02. LIGHTING - GOLDEN HOUR
  // -------------------------------------------------------

  scene.add(
    new THREE.HemisphereLight(
      0xffdfb5,
      0x25342e,
      2.0
    )
  );

  const sun = new THREE.DirectionalLight(
    0xffbd76,
    4.0
  );

  sun.position.set(-35, 38, 22);
  sun.castShadow = true;

  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -55;
  sun.shadow.camera.right = 55;
  sun.shadow.camera.top = 55;
  sun.shadow.camera.bottom = -55;
  sun.shadow.bias = -0.00015;

  scene.add(sun);

  const warmLight = new THREE.PointLight(
    0xff9b54,
    75,
    110
  );

  warmLight.position.set(-20, 12, -25);
  scene.add(warmLight);

  const greenRim = new THREE.PointLight(
    0x347d5b,
    35,
    100
  );

  greenRim.position.set(20, 15, -20);
  scene.add(greenRim);

  // -------------------------------------------------------
  // 03. MATERIALS
  // -------------------------------------------------------

  const steel = new THREE.MeshStandardMaterial({
    color: 0x84918c,
    metalness: 0.82,
    roughness: 0.34
  });

  const steelDark = new THREE.MeshStandardMaterial({
    color: 0x35443e,
    metalness: 0.8,
    roughness: 0.42
  });

  const steelLight = new THREE.MeshStandardMaterial({
    color: 0xb4b9b2,
    metalness: 0.78,
    roughness: 0.3
  });

  const green = new THREE.MeshStandardMaterial({
    color: 0x174735,
    metalness: 0.55,
    roughness: 0.38
  });

  const gold = new THREE.MeshStandardMaterial({
    color: 0xd6ae48,
    metalness: 0.72,
    roughness: 0.3
  });

  const concrete = new THREE.MeshStandardMaterial({
    color: 0x55534c,
    roughness: 0.95
  });

  const roadMaterial = new THREE.MeshStandardMaterial({
    color: 0x292c29,
    roughness: 0.95
  });

  const dark = new THREE.MeshStandardMaterial({
    color: 0x18251f,
    metalness: 0.55,
    roughness: 0.5
  });

  const warmLamp = new THREE.MeshStandardMaterial({
    color: 0xffd18a,
    emissive: 0xff8b35,
    emissiveIntensity: 2
  });

  const redLamp = new THREE.MeshStandardMaterial({
    color: 0xff3030,
    emissive: 0xff1010,
    emissiveIntensity: 2
  });

  // -------------------------------------------------------
  // 04. WORLD
  // -------------------------------------------------------

  const world = new THREE.Group();
  scene.add(world);

  function addMesh(geometry, material, x, y, z, parent = world) {

    const mesh = new THREE.Mesh(geometry, material);

    mesh.position.set(x, y, z);

    mesh.castShadow = true;
    mesh.receiveShadow = true;

    parent.add(mesh);

    return mesh;
  }

  function box(x, y, z, sx, sy, sz, material = steel, parent = world) {

    return addMesh(
      new THREE.BoxGeometry(sx, sy, sz),
      material,
      x, y, z,
      parent
    );
  }

  function cylinder(x, y, z, rt, rb, h, material = steel, segments = 32, parent = world) {

    return addMesh(
      new THREE.CylinderGeometry(rt, rb, h, segments),
      material,
      x, y, z,
      parent
    );
  }

  function pipe(a, b, radius = 0.12, material = steel, parent = world) {

    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);

    const direction = new THREE.Vector3()
      .subVectors(end, start);

    const mesh = addMesh(
      new THREE.CylinderGeometry(
        radius,
        radius,
        direction.length(),
        12
      ),
      material,
      0, 0, 0,
      parent
    );

    mesh.position.copy(
      start.clone().add(end).multiplyScalar(0.5)
    );

    mesh.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.normalize()
    );

    return mesh;
  }

  // -------------------------------------------------------
  // 05. GROUND AND INDUSTRIAL ROADS
  // -------------------------------------------------------

  const ground = addMesh(
    new THREE.PlaneGeometry(180, 180),
    concrete,
    0, -0.15, 0
  );

  ground.rotation.x = -Math.PI / 2;

  // Main service road
  box(
    0, -0.035, 17,
    90, 0.08, 7,
    roadMaterial
  );

  // Road markings
  for (let x = -42; x < 44; x += 8) {

    box(
      x, 0.012, 17,
      3, 0.025, 0.13,
      gold
    );

  }

  // Concrete equipment foundations
  function foundation(x, z, sx, sz) {

    box(
      x, 0.05, z,
      sx, 0.22, sz,
      dark
    );

  }

  // -------------------------------------------------------
  // 06. INDUSTRIAL DISTILLATION TOWERS
  // -------------------------------------------------------

  function tower(x, z, height, radius) {

    const group = new THREE.Group();
    group.position.set(x, 0, z);
    world.add(group);

    // Main vessel
    cylinder(
      0, height / 2, 0,
      radius, radius * 0.94,
      height,
      steel,
      40,
      group
    );

    // Top head
    cylinder(
      0, height + 0.12, 0,
      radius * 0.94, radius,
      0.25,
      steelDark,
      32,
      group
    );

    // Top nozzle
    cylinder(
      0, height + 0.55, 0,
      0.16, 0.16,
      0.65,
      gold,
      20,
      group
    );

    // Reinforcement rings
    for (let y = 1.2; y < height; y += 1.5) {

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(
          radius * 1.01,
          0.055,
          8,
          40
        ),
        steelDark
      );

      ring.rotation.x = Math.PI / 2;
      ring.position.set(0, y, 0);

      group.add(ring);

    }

    // Access platforms
    for (let y = 3; y < height; y += 3.2) {

      const platform = new THREE.Mesh(
        new THREE.CylinderGeometry(
          radius * 1.85,
          radius * 1.85,
          0.12,
          40,
          1,
          true
        ),
        steelDark
      );

      platform.position.y = y;
      group.add(platform);

      // Platform support
      for (let i = 0; i < 8; i++) {

        const a = i * Math.PI / 4;

        const px = Math.cos(a) * radius * 1.5;
        const pz = Math.sin(a) * radius * 1.5;

        pipe(
          [px, y - 0.5, pz],
          [px, y, pz],
          0.045,
          steel,
          group
        );

      }

      // Safety railings
      for (let i = 0; i < 16; i++) {

        const a = i * Math.PI / 8;

        const px = Math.cos(a) * radius * 1.85;
        const pz = Math.sin(a) * radius * 1.85;

        pipe(
          [px, y + 0.1, pz],
          [px, y + 1.0, pz],
          0.035,
          gold,
          group
        );

      }

    }

    // External process connections
    pipe(
      [radius, height * 0.35, 0],
      [radius + 1.6, height * 0.35, 0],
      0.17,
      gold,
      group
    );

    pipe(
      [-radius, height * 0.62, 0],
      [-radius - 1.5, height * 0.62, 0],
      0.13,
      steelLight,
      group
    );

    // Support structure
    for (let i = 0; i < 4; i++) {

      const a = i * Math.PI / 2 + Math.PI / 4;

      const px = Math.cos(a) * radius * 0.85;
      const pz = Math.sin(a) * radius * 0.85;

      pipe(
        [px, 0.15, pz],
        [px, height * 0.3, pz],
        0.09,
        steelDark,
        group
      );

    }

    // Warning light
    const beacon = addMesh(
      new THREE.SphereGeometry(0.13, 12, 12),
      redLamp,
      0,
      height + 0.85,
      0,
      group
    );

    return group;

  }

  // Main process units
  tower(-12, -12, 20, 1.15);
  tower(-6, -17, 15, 0.85);
  tower(5, -13, 22, 1.25);
  tower(12, -19, 17, 0.95);

  // -------------------------------------------------------
  // 07. STORAGE TANKS
  // -------------------------------------------------------

  function tank(x, z, radius, height) {

    const group = new THREE.Group();
    group.position.set(x, 0, z);
    world.add(group);

    cylinder(
      0, height / 2, 0,
      radius, radius,
      height,
      green,
      40,
      group
    );

    // Tank roof
    const roof = new THREE.Mesh(
      new THREE.SphereGeometry(
        radius,
        32,
        16,
        0,
        Math.PI * 2,
        0,
        Math.PI / 2
      ),
      steel
    );

    roof.position.y = height;
    group.add(roof);

    // Bottom ring
    cylinder(
      0, 0.12, 0,
      radius * 1.04,
      radius * 1.04,
      0.24,
      steelDark,
      40,
      group
    );

    // Roof rim
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(radius, 0.07, 8, 48),
      gold
    );

    rim.rotation.x = Math.PI / 2;
    rim.position.y = height;
    group.add(rim);

    // External ladder
    const lx = radius * 0.82;
    const lz = radius * 0.55;

    pipe(
      [lx, 0.3, lz],
      [lx, height + 0.2, lz],
      0.045,
      gold,
      group
    );

    pipe(
      [lx + 0.35, 0.3, lz],
      [lx + 0.35, height + 0.2, lz],
      0.045,
      gold,
      group
    );

    for (let y = 0.5; y < height; y += 0.55) {

      pipe(
        [lx, y, lz],
        [lx + 0.35, y, lz],
        0.025,
        steelLight,
        group
      );

    }

    // Small roof nozzle
    cylinder(
      0, height + radius * 0.75, 0,
      0.16, 0.16,
      0.4,
      gold,
      16,
      group
    );

  }

  tank(19, -4, 3.1, 7);
  tank(27, -10, 2.5, 6);
  tank(21, -19, 2.7, 6.5);
  tank(30, 1, 2.2, 5);

  // -------------------------------------------------------
  // 08. PIPE RACK
  // -------------------------------------------------------

  function pipeRack(x, zStart, zEnd, width) {

    const group = new THREE.Group();
    world.add(group);

    const levels = [3.2, 4.2, 5.2, 6.2, 7.2];

    for (let z = zStart; z <= zEnd; z += 4) {

      // Steel columns
      for (let side of [-1, 1]) {

        pipe(
          [x + side * width / 2, 0.2, z],
          [x + side * width / 2, 7.5, z],
          0.16,
          steelDark,
          group
        );

      }

      // Horizontal beams
      box(
        x, 7.3, z,
        width + 0.6,
        0.22,
        0.3,
        steel,
        group
      );

      box(
        x, 3.1, z,
        width + 0.6,
        0.18,
        0.3,
        steel,
        group
      );

      // Cross braces
      pipe(
        [x - width / 2, 3.2, z],
        [x + width / 2, 7.2, z + 4],
        0.07,
        steelDark,
        group
      );

      pipe(
        [x + width / 2, 3.2, z],
        [x - width / 2, 7.2, z + 4],
        0.07,
        steelDark,
        group
      );

    }

    // Multiple process pipelines
    const pipeColors = [
      steel,
      gold,
      steelLight,
      green,
      steelDark
    ];

    levels.forEach((y, index) => {

      pipe(
        [x - width / 2 - 0.3, y, zStart],
        [x - width / 2 - 0.3, y, zEnd],
        0.16 - index * 0.012,
        pipeColors[index],
        group
      );

    });

  }

  pipeRack(0, -26, 19, 8);
  pipeRack(10, -26, 10, 5);

  // -------------------------------------------------------
  // 09. PROCESS BUILDINGS
  // -------------------------------------------------------

  function industrialBuilding(x, z, sx, sz) {

    const group = new THREE.Group();
    group.position.set(x, 0, z);
    world.add(group);

    box(
      0, 2.2, 0,
      sx, 4.4, sz,
      steelDark,
      group
    );

    // Roof beams
    for (let i = -sx / 2; i <= sx / 2; i += 2) {

      box(
        i, 4.55, 0,
        0.15, 0.2, sz,
        steel,
        group
      );

    }

    // Front windows
    for (let i = -sx / 2 + 1; i < sx / 2; i += 2) {

      box(
        i, 2.5, sz / 2 + 0.02,
        0.8, 1.2, 0.05,
        warmLamp,
        group
      );

    }

    // Foundation
    foundation(x, z, sx + 1, sz + 1);

  }

  industrialBuilding(-21, -4, 8, 7);
  industrialBuilding(-21, -16, 7, 6);
  industrialBuilding(14, 11, 9, 6);

  // -------------------------------------------------------
  // 10. COOLING TOWERS
  // -------------------------------------------------------

  function coolingTower(x, z, height) {

    const points = [
      new THREE.Vector2(2.4, 0),
      new THREE.Vector2(2.8, height * 0.18),
      new THREE.Vector2(2.2, height * 0.48),
      new THREE.Vector2(2.1, height * 0.7),
      new THREE.Vector2(2.8, height)
    ];

    const geometry = new THREE.LatheGeometry(
      points,
      40
    );

    const material = new THREE.MeshStandardMaterial({
      color: 0x92968d,
      metalness: 0.35,
      roughness: 0.75,
      side: THREE.DoubleSide
    });

    addMesh(
      geometry,
      material,
      x,
      0,
      z
    );

    // Base supports
    for (let i = 0; i < 8; i++) {

      const a = i * Math.PI / 4;

      const px = x + Math.cos(a) * 2.5;
      const pz = z + Math.sin(a) * 2.5;

      pipe(
        [px, 0.2, pz],
        [px, height * 0.3, pz],
        0.12,
        steelDark
      );

    }

  }

  coolingTower(-25, 10, 13);
  coolingTower(-17, 11, 11);

  // -------------------------------------------------------
  // 11. FLARE STACK
  // -------------------------------------------------------

  function flareStack(x, z) {

    pipe(
      [x, 0, z],
      [x, 25, z],
      0.3,
      steelDark
    );

    for (let y = 4; y < 24; y += 4) {

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.07, 8, 24),
        gold
      );

      ring.rotation.x = Math.PI / 2;
      ring.position.set(x, y, z);
      world.add(ring);

    }

    const flame = addMesh(
      new THREE.SphereGeometry(0.38, 16, 16),
      warmLamp,
      x, 25.3, z
    );

    flame.scale.set(0.7, 1.8, 0.7);

  }

  flareStack(34, -26);

  // -------------------------------------------------------
  // 12. PUMPS AND MOTORS
  // -------------------------------------------------------

  function pumpAssembly(x, z) {

    const group = new THREE.Group();
    group.position.set(x, 0, z);
    world.add(group);

    foundation(x, z, 7, 3);

    // Base frame
    box(
      0, 0.45, 0,
      6, 0.55, 2.5,
      steelDark,
      group
    );

    // Pump casing
    cylinder(
      -1.5, 1.5, 0,
      1.05, 0.9, 1.7,
      green,
      32,
      group
    ).rotation.z = Math.PI / 2;

    // Pump front cover
    cylinder(
      -2.4, 1.5, 0,
      0.65, 0.65, 0.2,
      steelLight,
      32,
      group
    ).rotation.z = Math.PI / 2;

    // Motor body
    cylinder(
      1.1, 1.5, 0,
      0.85, 0.85, 2.5,
      steelDark,
      32,
      group
    ).rotation.z = Math.PI / 2;

    // Motor cooling fins
    for (let x = -0.1; x < 2.1; x += 0.3) {

      cylinder(
        x, 1.5, 0,
        0.9, 0.9, 0.08,
        steel,
        24,
        group
      ).rotation.z = Math.PI / 2;

    }

    // Top piping
    pipe(
      [-1.5, 2.2, 0],
      [-1.5, 3.7, 0],
      0.2,
      gold,
      group
    );

    pipe(
      [-1.5, 3.7, 0],
      [2, 3.7, 0],
      0.2,
      gold,
      group
    );

    // Motor terminal box
    box(
      1, 2.55, 0,
      0.9, 0.55, 0.8,
      green,
      group
    );

  }

  pumpAssembly(-7, 10);
  pumpAssembly(5, 11);
  pumpAssembly(17, 12);

  // -------------------------------------------------------
  // 13. INDUSTRIAL VALVES
  // -------------------------------------------------------

  function valve(x, z) {

    const group = new THREE.Group();
    group.position.set(x, 0.5, z);
    world.add(group);

    pipe(
      [-1.5, 0, 0],
      [1.5, 0, 0],
      0.22,
      steelLight,
      group
    );

    cylinder(
      0, 0.3, 0,
      0.65, 0.65, 0.7,
      green,
      32,
      group
    );

    pipe(
      [0, 0.5, 0],
      [0, 1.8, 0],
      0.12,
      gold,
      group
    );

    const wheel = new THREE.Mesh(
      new THREE.TorusGeometry(
        0.7, 0.065, 10, 40
      ),
      gold
    );

    wheel.position.y = 2;
    group.add(wheel);

    for (let i = 0; i < 4; i++) {

      const a = i * Math.PI / 2;

      pipe(
        [0, 2, 0],
        [
          Math.cos(a) * 0.7,
          2,
          Math.sin(a) * 0.7
        ],
        0.05,
        gold,
        group
      );

    }

    return wheel;

  }

  const valveWheels = [
    valve(10, 7),
    valve(14, 8),
    valve(20, 9)
  ];

  // -------------------------------------------------------
  // 14. INDUSTRIAL LIGHTS
  // -------------------------------------------------------

  function industrialLight(x, z) {

    pipe(
      [x, 0, z],
      [x, 7, z],
      0.09,
      steelDark
    );

    pipe(
      [x, 7, z],
      [x + 0.8, 7, z],
      0.07,
      steel
    );

    const lamp = addMesh(
      new THREE.SphereGeometry(0.22, 16, 16),
      warmLamp,
      x + 0.8,
      6.8,
      z
    );

    const light = new THREE.PointLight(
      0xffb66b,
      3,
      12
    );

    light.position.copy(lamp.position);
    scene.add(light);

  }

  for (let x = -25; x <= 30; x += 12) {

    industrialLight(x, 17);

  }

  // -------------------------------------------------------
  // 15. ATMOSPHERIC PARTICLES
  // -------------------------------------------------------

  const dustCount = 250;
  const dustPositions = new Float32Array(dustCount * 3);

  for (let i = 0; i < dustCount; i++) {

    dustPositions[i * 3] =
      (Math.random() - 0.5) * 100;

    dustPositions[i * 3 + 1] =
      Math.random() * 22;

    dustPositions[i * 3 + 2] =
      (Math.random() - 0.5) * 100;

  }

  const dustGeometry = new THREE.BufferGeometry();

  dustGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(dustPositions, 3)
  );

  const dust = new THREE.Points(
    dustGeometry,
    new THREE.PointsMaterial({
      color: 0xffd29a,
      size: 0.07,
      transparent: true,
      opacity: 0.3,
      depthWrite: false
    })
  );

  scene.add(dust);

  // -------------------------------------------------------
  // 16. CAMERA PATH
  // -------------------------------------------------------

  const cameraPath = [
    {
      p: new THREE.Vector3(28, 29, 42),
      look: new THREE.Vector3(0, 5, -7)
    },
    {
      p: new THREE.Vector3(19, 20, 29),
      look: new THREE.Vector3(0, 7, -9)
    },
    {
      p: new THREE.Vector3(10, 13, 17),
      look: new THREE.Vector3(1, 6, -9)
    },
    {
      p: new THREE.Vector3(3, 9, 8),
      look: new THREE.Vector3(0, 4, -4)
    },
    {
      p: new THREE.Vector3(-12, 15, -13),
      look: new THREE.Vector3(0, 7, -14)
    }
  ];

  const clamp = (v, min, max) =>
    Math.max(min, Math.min(max, v));

  function smoothStep(t) {
    return t * t * (3 - 2 * t);
  }

  function samplePath(points, t) {

    const scaled = t * (points.length - 1);

    const index = Math.min(
      points.length - 2,
      Math.floor(scaled)
    );

    const localT = smoothStep(scaled - index);

    return points[index].clone().lerp(
      points[index + 1],
      localT
    );

  }

  // -------------------------------------------------------
  // 17. SCROLL CONTROL
  // -------------------------------------------------------

  let targetProgress = 0;
  let progress = 0;

  let pointerX = 0;
  let pointerY = 0;

  function onScroll() {

    const rect = section.getBoundingClientRect();

    const travel =
      section.offsetHeight - window.innerHeight;

    targetProgress = clamp(
      -rect.top / Math.max(1, travel),
      0,
      1
    );

  }

  function resize() {

    const width =
      canvas.clientWidth || window.innerWidth;

    const height =
      canvas.clientHeight || window.innerHeight;

    camera.aspect = width / height;

    camera.updateProjectionMatrix();

    renderer.setSize(width, height, false);

  }

  window.addEventListener(
    "scroll",
    onScroll,
    { passive: true }
  );

  window.addEventListener(
    "resize",
    resize
  );

  window.addEventListener(
    "pointermove",
    (event) => {

      pointerX =
        (event.clientX / window.innerWidth - 0.5) * 0.1;

      pointerY =
        (event.clientY / window.innerHeight - 0.5) * 0.05;

    },
    { passive: true }
  );

  resize();
  onScroll();

  // -------------------------------------------------------
  // 18. ANIMATION
  // -------------------------------------------------------

  let raf = 0;

  function animate() {

    raf = requestAnimationFrame(animate);

    progress +=
      (targetProgress - progress) * 0.055;

    const cameraPosition = samplePath(
      cameraPath.map(point => point.p),
      progress
    );

    const cameraTarget = samplePath(
      cameraPath.map(point => point.look),
      progress
    );

    camera.position.copy(cameraPosition);

    camera.position.x += pointerX;
    camera.position.y += pointerY;

    camera.lookAt(cameraTarget);

    // Subtle atmospheric movement
    dust.rotation.y += 0.0003;

    // Small mechanical animation
    valveWheels.forEach((wheel, index) => {
      wheel.rotation.z =
        Math.sin(progress * Math.PI) * 0.025 * (index + 1);
    });

    renderer.render(scene, camera);

  }

  animate();

}
