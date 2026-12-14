/* =========================================================
   PETRONIAM | HERO 3D INDUSTRIAL ASSEMBLY
   Three.js procedural model: pump + motor + pipework + valve + gauge
   Mouse movement: subtle camera parallax
   Scroll: controlled scene rotation / depth response
========================================================= */

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.getElementById('petroniam-hero-3d');
const hero = document.querySelector('.hero-section');

if (canvas && hero) {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.matchMedia('(max-width: 700px)').matches;

    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: !isMobile,
            powerPreference: 'low-power'
        });
    } catch (error) {
        console.warn('Petroniam 3D scene is unavailable:', error);
    }

    if (renderer) {
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.7));
        renderer.setSize(hero.clientWidth, hero.clientHeight, false);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.12;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(39, hero.clientWidth / hero.clientHeight, 0.1, 100);
        camera.position.set(0, 2.1, 10.8);
        camera.lookAt(-1.15, 0.15, 0);

        const group = new THREE.Group();
        group.position.set(-1.35, -0.12, 0);
        group.rotation.y = -0.16;
        scene.add(group);

        const mat = (color, metalness = 0.65, roughness = 0.32) => new THREE.MeshStandardMaterial({
            color, metalness, roughness
        });
        const steel = mat(0x87918b, 0.82, 0.27);
        const darkSteel = mat(0x35443e, 0.78, 0.34);
        const green = mat(0x174735, 0.72, 0.3);
        const gold = mat(0xd6ae48, 0.72, 0.24);
        const black = mat(0x17221d, 0.48, 0.4);
        const glass = new THREE.MeshStandardMaterial({ color: 0xc4d8d0, metalness: 0.25, roughness: 0.12, transparent: true, opacity: 0.42 });

        const addMesh = (geometry, material, position, rotation = [0, 0, 0], parent = group) => {
            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.set(...position);
            mesh.rotation.set(...rotation);
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            parent.add(mesh);
            return mesh;
        };

        const cylinderBetween = (radius, length, material, a, b, segments = 32) => {
            const start = new THREE.Vector3(...a);
            const end = new THREE.Vector3(...b);
            const direction = new THREE.Vector3().subVectors(end, start);
            const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, segments), material);
            mesh.position.copy(start).add(end).multiplyScalar(0.5);
            mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
            mesh.castShadow = true;
            group.add(mesh);
            return mesh;
        };

        // Base skid and vibration isolators
        addMesh(new THREE.BoxGeometry(5.9, 0.18, 1.75), darkSteel, [0, -1.23, 0]);
        for (const x of [-2.25, -0.75, 0.85, 2.25]) {
            addMesh(new THREE.BoxGeometry(0.48, 0.22, 1.35), steel, [x, -1.04, 0]);
            addMesh(new THREE.BoxGeometry(0.38, 0.12, 1.2), black, [x, -0.89, 0]);
        }

        // Electric motor: cylindrical body, end bells, cooling ribs and terminal box
        addMesh(new THREE.CylinderGeometry(0.76, 0.76, 2.0, 48), green, [-1.65, -0.12, 0], [0, 0, Math.PI / 2]);
        addMesh(new THREE.CylinderGeometry(0.79, 0.79, 0.18, 48), darkSteel, [-2.68, -0.12, 0], [0, 0, Math.PI / 2]);
        addMesh(new THREE.CylinderGeometry(0.79, 0.79, 0.18, 48), steel, [-0.62, -0.12, 0], [0, 0, Math.PI / 2]);
        for (let i = 0; i < 13; i++) {
            const x = -2.45 + i * 0.135;
            addMesh(new THREE.TorusGeometry(0.765, 0.025, 8, 48), darkSteel, [x, -0.12, 0], [0, Math.PI / 2, 0]);
        }
        addMesh(new THREE.BoxGeometry(0.76, 0.34, 0.72), darkSteel, [-1.62, 0.78, 0]);
        addMesh(new THREE.BoxGeometry(0.64, 0.08, 0.6), gold, [-1.62, 0.99, 0]);
        addMesh(new THREE.CylinderGeometry(0.18, 0.18, 0.16, 32), gold, [-0.45, -0.12, 0], [0, 0, Math.PI / 2]);

        // Coupling guard and shaft
        addMesh(new THREE.CylinderGeometry(0.28, 0.28, 0.62, 32), gold, [-0.1, -0.12, 0], [0, 0, Math.PI / 2]);
        addMesh(new THREE.CylinderGeometry(0.12, 0.12, 0.34, 24), steel, [0.38, -0.12, 0], [0, 0, Math.PI / 2]);
        addMesh(new THREE.CylinderGeometry(0.39, 0.39, 0.12, 40), darkSteel, [0.15, -0.12, 0], [0, 0, Math.PI / 2]);

        // Centrifugal pump casing and front cover
        addMesh(new THREE.SphereGeometry(1.03, 48, 36), steel, [1.05, -0.12, 0]);
        addMesh(new THREE.SphereGeometry(0.88, 48, 36), darkSteel, [1.05, -0.12, 0.16]);
        addMesh(new THREE.TorusGeometry(0.88, 0.09, 12, 64), gold, [1.05, -0.12, 0.82], [0, 0, 0]);
        addMesh(new THREE.CylinderGeometry(0.33, 0.33, 0.5, 40), steel, [1.05, -0.12, 1.0], [Math.PI / 2, 0, 0]);
        addMesh(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 32), gold, [1.05, -0.12, 1.31], [Math.PI / 2, 0, 0]);

        // Suction and discharge piping with flanges
        cylinderBetween(0.22, 1.5, steel, [1.05, 0.92, 0], [1.05, 2.42, 0]);
        cylinderBetween(0.25, 1.8, steel, [1.05, 2.42, 0], [2.85, 2.42, 0]);
        cylinderBetween(0.2, 1.7, darkSteel, [1.95, -0.12, 0], [3.55, -0.12, 0]);
        for (const [x, y, z, rot] of [[1.05, 1.12, 0, 0], [1.05, 2.42, 0, Math.PI / 2], [2.45, 2.42, 0, Math.PI / 2], [2.8, -0.12, 0, Math.PI / 2]]) {
            addMesh(new THREE.CylinderGeometry(0.38, 0.38, 0.12, 40), gold, [x, y, z], [Math.PI / 2, 0, rot]);
            addMesh(new THREE.CylinderGeometry(0.29, 0.29, 0.08, 40), darkSteel, [x, y, z + 0.07], [Math.PI / 2, 0, rot]);
        }

        // Valve body on the upper pipe
        addMesh(new THREE.SphereGeometry(0.42, 32, 24), green, [2.25, 2.42, 0]);
        addMesh(new THREE.CylinderGeometry(0.17, 0.17, 0.56, 24), steel, [2.25, 2.91, 0]);
        addMesh(new THREE.CylinderGeometry(0.34, 0.34, 0.12, 32), gold, [2.25, 3.2, 0]);
        addMesh(new THREE.TorusGeometry(0.43, 0.045, 8, 48), gold, [2.25, 3.47, 0], [Math.PI / 2, 0, 0]);
        cylinderBetween(0.055, 0.95, steel, [2.25, 3.2, 0], [2.25, 4.12, 0]);
        addMesh(new THREE.BoxGeometry(0.82, 0.09, 0.12), gold, [2.25, 4.12, 0]);

        // Pressure gauge with bezel and glass
        addMesh(new THREE.CylinderGeometry(0.31, 0.31, 0.12, 40), gold, [0.45, 2.95, 0.04], [Math.PI / 2, 0, 0]);
        addMesh(new THREE.CylinderGeometry(0.255, 0.255, 0.08, 40), black, [0.45, 2.95, 0.12], [Math.PI / 2, 0, 0]);
        addMesh(new THREE.CircleGeometry(0.22, 40), glass, [0.45, 2.95, 0.17]);
        const needle = addMesh(new THREE.BoxGeometry(0.018, 0.18, 0.018), gold, [0.45, 2.98, 0.2]);
        needle.rotation.z = -0.55;

        // Small instrumentation lines and bolts
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const bx = 1.05 + Math.cos(angle) * 0.77;
            const by = -0.12 + Math.sin(angle) * 0.77;
            addMesh(new THREE.SphereGeometry(0.045, 12, 10), gold, [bx, by, 0.91]);
        }

        // Lighting: warm gold highlights and cool industrial fill
        scene.add(new THREE.HemisphereLight(0xc8ded2, 0x14251d, 2.0));
        const keyLight = new THREE.DirectionalLight(0xffe0a0, 3.2);
        keyLight.position.set(-3, 6, 7);
        scene.add(keyLight);
        const rimLight = new THREE.PointLight(0x4f9a75, 32, 15);
        rimLight.position.set(2, 1.5, -3);
        scene.add(rimLight);
        const frontLight = new THREE.PointLight(0xffffff, 18, 12);
        frontLight.position.set(-1, 1, 6);
        scene.add(frontLight);

        // Subtle floor shadow plane
        const floor = new THREE.Mesh(
            new THREE.PlaneGeometry(13, 7),
            new THREE.ShadowMaterial({ opacity: 0.2 })
        );
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(-0.4, -1.34, 0);
        floor.receiveShadow = true;
        scene.add(floor);

        const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
        let scrollTarget = 0;
        let scrollValue = 0;
        let frame = 0;
        let visible = true;
        let lastWidth = hero.clientWidth;
        let lastHeight = hero.clientHeight;

        const onPointerMove = (event) => {
            const rect = hero.getBoundingClientRect();
            pointer.targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
            pointer.targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
        };
        const resetPointer = () => { pointer.targetX = 0; pointer.targetY = 0; };
        const onScroll = () => {
            const rect = hero.getBoundingClientRect();
            const travel = Math.max(1, hero.offsetHeight + window.innerHeight);
            scrollTarget = THREE.MathUtils.clamp((window.innerHeight - rect.top) / travel, 0, 1);
        };
        hero.addEventListener('pointermove', onPointerMove, { passive: true });
        hero.addEventListener('pointerleave', resetPointer, { passive: true });
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();

        const resize = () => {
            const width = hero.clientWidth;
            const height = hero.clientHeight;
            if (!width || !height) return;
            renderer.setSize(width, height, false);
            camera.aspect = width / height;
            camera.fov = width < 700 ? 43 : 39;
            camera.position.z = width < 700 ? 13.4 : width < 1050 ? 12 : 10.8;
            camera.updateProjectionMatrix();
            group.scale.setScalar(width < 700 ? 0.68 : width < 1050 ? 0.82 : 1);
            group.position.x = width < 700 ? -0.55 : -1.35;
            lastWidth = width;
            lastHeight = height;
        };
        window.addEventListener('resize', resize, { passive: true });
        resize();

        const render = () => {
            frame = requestAnimationFrame(render);
            if (!visible) return;
            pointer.x += (pointer.targetX - pointer.x) * 0.035;
            pointer.y += (pointer.targetY - pointer.y) * 0.035;
            scrollValue += (scrollTarget - scrollValue) * 0.025;

            if (!reducedMotion) {
                group.rotation.y = -0.16 + pointer.x * 0.13 + scrollValue * 0.12;
                group.rotation.x = pointer.y * 0.045 - scrollValue * 0.035;
                group.position.y = -0.12 + Math.sin(performance.now() * 0.00045) * 0.025 - scrollValue * 0.08;
                camera.position.x = pointer.x * 0.22;
                camera.position.y = 2.1 - pointer.y * 0.12;
                camera.lookAt(-1.15, 0.15, 0);
            } else {
                group.rotation.y = -0.16;
                camera.lookAt(-1.15, 0.15, 0);
            }
            renderer.render(scene, camera);
        };

        const observer = new IntersectionObserver((entries) => {
            visible = entries[0].isIntersecting;
        }, { threshold: 0.01 });
        observer.observe(hero);

        document.addEventListener('visibilitychange', () => {
            visible = !document.hidden;
        });

        render();
    }
}
