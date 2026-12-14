import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const section = document.querySelector("#pn3d-hero");
const canvas = document.querySelector("#pn3d-canvas");

if (section && canvas) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#081b14");
  scene.fog = new THREE.FogExp2("#081b14", 0.018);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 240);
  camera.position.set(19, 11, 27);

  const renderer = new THREE.WebGLRenderer({
    canvas, antialias: true, alpha: false, powerPreference: "high-performance"
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  scene.add(new THREE.HemisphereLight(0xc8dfd1, 0x17251d, 2.0));
  const sun = new THREE.DirectionalLight(0xffd99a, 3.2);
  sun.position.set(-18, 28, 16);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  scene.add(sun);
  const rim = new THREE.PointLight(0x4a9b72, 38, 90);
  rim.position.set(15, 13, -18);
  scene.add(rim);

  const steel = new THREE.MeshStandardMaterial({color:0x75877e, metalness:.82, roughness:.3});
  const darkSteel = new THREE.MeshStandardMaterial({color:0x263a32, metalness:.78, roughness:.36});
  const green = new THREE.MeshStandardMaterial({color:0x174735, metalness:.58, roughness:.34});
  const gold = new THREE.MeshStandardMaterial({color:0xd6ae48, metalness:.72, roughness:.25});
  const concrete = new THREE.MeshStandardMaterial({color:0x25342e, roughness:.88});
  const glow = new THREE.MeshStandardMaterial({color:0xffc96a, emissive:0x8a4d13, emissiveIntensity:1.5});

  const world = new THREE.Group();
  scene.add(world);

  function addMesh(geometry, material, x,y,z, parent=world) {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x,y,z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
  }
  function box(x,y,z,sx,sy,sz,mat=steel,parent=world) {
    return addMesh(new THREE.BoxGeometry(sx,sy,sz),mat,x,y,z,parent);
  }
  function cylinder(x,y,z,rTop,rBottom,h,mat=steel,segments=24,parent=world) {
    return addMesh(new THREE.CylinderGeometry(rTop,rBottom,h,segments),mat,x,y,z,parent);
  }
  function pipe(a,b,r=.13,mat=gold,parent=world) {
    const start=new THREE.Vector3(...a), end=new THREE.Vector3(...b);
    const dir=new THREE.Vector3().subVectors(end,start);
    const mesh=addMesh(new THREE.CylinderGeometry(r,r,dir.length(),12),mat,
      ...(start.clone().add(end).multiplyScalar(.5).toArray()),parent);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());
    return mesh;
  }
  function tank(x,z,r,h) {
    cylinder(x,h/2,z,r,r,h,green,32);
    cylinder(x,h,z,r,r,.12,gold,32);
    cylinder(x,.08,z,r*1.04,r*1.04,.16,darkSteel,32);
    // roof rim and access ladder
    const ladderX=x+r*.72;
    for(let y=.4;y<h;y+=.55) pipe([ladderX,y,z+r*.78],[ladderX,y+.22,z+r*.78],.035,gold);
    pipe([ladderX,.3,z+r*.78],[ladderX,h+.3,z+r*.78],.045,gold);
    pipe([ladderX+.22,.3,z+r*.78],[ladderX+.22,h+.3,z+r*.78],.045,gold);
  }
  function tower(x,z,h,r) {
    cylinder(x,h/2,z,r,r*.92,h,steel,32);
    cylinder(x,h+.12,z,r*1.12,r*1.12,.18,gold,32);
    for(let y=1.1;y<h;y+=1.4) {
      const ring=new THREE.Mesh(new THREE.TorusGeometry(r*1.015,.045,6,32),darkSteel);
      ring.rotation.x=Math.PI/2; ring.position.set(x,y,z); world.add(ring);
    }
    // support legs and platforms
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2+Math.PI/4, px=x+Math.cos(a)*r*.8, pz=z+Math.sin(a)*r*.8;
      pipe([px,.1,pz],[px,h*.34,pz],.075,darkSteel);
    }
    for(let y=h*.38;y<h;y+=h*.28){
      const platform=new THREE.Mesh(new THREE.CylinderGeometry(r*1.65,r*1.65,.09,32),darkSteel);
      platform.position.set(x,y,z); world.add(platform);
    }
    pipe([x,h,z],[x,h+1.2,z],.09,gold);
  }

  // Ground plane and industrial grid
  const ground=addMesh(new THREE.PlaneGeometry(150,150),concrete,0,-.12,0);
  ground.rotation.x=-Math.PI/2;
  const grid=new THREE.GridHelper(140,70,0x456354,0x243e31);
  grid.position.y=-.105; world.add(grid);

  // Main refinery skyline
  tower(-7,-8,16,1.05);
  tower(-1,-13,12,0.82);
  tower(7,-9,19,1.15);
  tank(-13,-1,2.5,6);
  tank(-8,5,1.9,5);
  tank(12,1,2.4,6.5);
  tank(16,-7,1.7,4.8);

  // Pipe racks: repeated steel frames and parallel pipelines
  for(let z=-17;z<13;z+=3.4){
    box(3,3.4,z,.22,6.8,.22,darkSteel);
    box(8,3.4,z,.22,6.8,.22,darkSteel);
    box(5.5,6.65,z,5.2,.2,.22,gold);
    box(5.5,3.2,z,5.2,.14,.22,steel);
  }
  for(let y of [4.2,4.8,5.4,6.0]){
    pipe([.8,y,-18],[.8,y,14],.095,y===5.4?gold:steel);
    pipe([4.2,y,-18],[4.2,y,14],.095,steel);
  }

  // Large pump and motor assembly in foreground
  const pumpGroup=new THREE.Group(); pumpGroup.position.set(-2,0,8); world.add(pumpGroup);
  box(0,.35,0,6,.45,2.2,darkSteel,pumpGroup);
  box(-1.25,1.25,0,2.0,1.8,1.65,green,pumpGroup);
  cylinder(-1.25,1.25,0,.9,.9,1.8,steel,32,pumpGroup).rotation.z=Math.PI/2;
  cylinder(-2.25,1.25,0,.56,.56,.18,gold,32,pumpGroup).rotation.z=Math.PI/2;
  box(1.15,1.25,0,2.1,1.55,1.55,steel,pumpGroup);
  for(let x=.35;x<2.2;x+=.35){
    box(x,1.25,0,.09,1.42,1.65,darkSteel,pumpGroup);
  }
  cylinder(1.15,2.05,0,.22,.22,.16,gold,20,pumpGroup);
  pipe([-1.25,2.05,0],[-1.25,4.2,0],.18,gold,pumpGroup);
  pipe([-1.25,4.2,0],[1.5,4.2,0],.18,gold,pumpGroup);

  // Valve with handwheel
  const valve=new THREE.Group(); valve.position.set(10,1.3,8); world.add(valve);
  pipe([-1.7,0,0],[1.7,0,0],.24,steel,valve);
  cylinder(0,.25,0,.65,.65,.55,green,24,valve);
  pipe([0,.4,0],[0,1.65,0],.12,gold,valve);
  const wheel=new THREE.Mesh(new THREE.TorusGeometry(.72,.075,10,40),gold);
  wheel.position.set(0,1.85,0); valve.add(wheel);
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2;
    pipe([0,1.85,0],[Math.cos(a)*.72,1.85,Math.sin(a)*.72],.055,gold,valve);
  }

  // Scattered pipe elbows, gauges and industrial lights
  for(let i=0;i<6;i++){
    const x=-15+i*5.5;
    pipe([x,.6,13],[x,2.8,13],.13,steel);
    pipe([x,2.8,13],[x+1.2,2.8,13],.13,gold);
    cylinder(x+1.2,3.45,13,.48,.48,.18,darkSteel,24);
    const face=new THREE.Mesh(new THREE.CircleGeometry(.38,32),glow);
    face.position.set(x+1.2,3.45,13.1); world.add(face);
  }
  // distant plant structures
  for(let i=0;i<9;i++){
    const x=-24+i*6;
    box(x,2,-25,3.2,4,3.2,darkSteel);
    box(x,5,-25,2.3,2,2.3,green);
    pipe([x-1,6,-25],[x+1,6,-25],.09,gold);
  }

  // Atmospheric particles / sparks kept subtle
  const dustGeo=new THREE.BufferGeometry();
  const dustCount=500, dustPos=new Float32Array(dustCount*3);
  for(let i=0;i<dustCount;i++){
    dustPos[i*3]=(Math.random()-.5)*75;
    dustPos[i*3+1]=Math.random()*24;
    dustPos[i*3+2]=(Math.random()-.5)*75;
  }
  dustGeo.setAttribute("position",new THREE.BufferAttribute(dustPos,3));
  const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xd8c18b,size:.055,transparent:true,opacity:.42}));
  scene.add(dust);

  // =========================================================
  // PETRONIAM | CINEMATIC SCROLL CAMERA
  // Scroll-controlled refinery journey
  // =========================================================

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  let targetProgress = 0;
  let progress = 0;
  let pointerX = 0;
  let pointerY = 0;
  let raf = 0;

  // Scroll progress
  function onScroll() {
    const rect = section.getBoundingClientRect();
    const travel = section.offsetHeight - window.innerHeight;

    targetProgress = clamp(
      -rect.top / Math.max(1, travel),
      0,
      1
    );
  }

  // Camera path: aerial view to inside the refinery
  const path = [
    {
      p: new THREE.Vector3(4, 25, 39),
      look: new THREE.Vector3(0, 5, -8)
    },
    {
      p: new THREE.Vector3(5, 17, 25),
      look: new THREE.Vector3(2, 5, -7)
    },
    {
      p: new THREE.Vector3(4, 10, 12),
      look: new THREE.Vector3(4, 5, -5)
    },
    {
      p: new THREE.Vector3(-3, 8, 3),
      look: new THREE.Vector3(-2, 3, 8)
    },
    {
      p: new THREE.Vector3(0, 17, -23),
      look: new THREE.Vector3(0, 7, -10)
    }
  ];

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

  // Mouse movement: very subtle camera response
  window.addEventListener("pointermove", (event) => {
    pointerX = (event.clientX / window.innerWidth - 0.5) * 0.12;
    pointerY = (event.clientY / window.innerHeight - 0.5) * 0.06;
  }, { passive: true });

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", resize);

  resize();
  onScroll();

  // Cinematic animation
  function animate() {
    raf = requestAnimationFrame(animate);

    progress += (targetProgress - progress) * 0.055;

    const camPos = samplePath(
      path.map(point => point.p),
      progress
    );

    const lookAt = samplePath(
      path.map(point => point.look),
      progress
    );

    camera.position.copy(camPos);

    camera.position.x += pointerX;
    camera.position.y += pointerY;

    camera.lookAt(lookAt);

    // Atmospheric movement
    wheel.rotation.z = progress * 0.18;
    dust.rotation.y = progress * 0.025;

    renderer.render(scene, camera);
  }

  animate();

