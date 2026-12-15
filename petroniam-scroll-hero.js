
/* =========================================================
   PETRONIAM | CINEMATIC 3D SCROLL HERO
   Version: 4.0
   Three.js photo-based 2.5D camera movement
========================================================= */

import * as THREE from
    "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

(() => {
    "use strict";

    // -----------------------------------------------------
    // 01. ELEMENTS
    // -----------------------------------------------------

    const section = document.querySelector("#pn3d-hero");
    const stage = section?.querySelector(".pn3d-stage");
    const canvas = document.querySelector("#pn3d-canvas");

    if (!section || !stage || !canvas) {
        console.warn("PETRONIAM 3D: Required elements not found.");
        return;
    }

    // -----------------------------------------------------
    // 02. SETTINGS
    // -----------------------------------------------------

    const settings = {
        imagePath: "./hero.jpg",

        cameraStartZ: 24,
        cameraEndZ: 15.5,

        cameraStartX: 0,
        cameraEndX: 0.75,

        cameraStartY: 0,
        cameraEndY: 0.35,

        cameraRotation: 0.012,

        smoothing: 0.075,

        maxPixelRatio: 1.7
    };

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    const mobileQuery = window.matchMedia(
        "(max-width: 700px)"
    );

    // -----------------------------------------------------
    // 03. STATE
    // -----------------------------------------------------

    let renderer;
    let scene;
    let camera;
    let imagePlane;
    let imageTexture;

    let animationFrame = null;
    let isVisible = true;
    let isReady = false;

    let targetProgress = 0;
    let currentProgress = 0;

    let targetPointerX = 0;
    let targetPointerY = 0;

    let currentPointerX = 0;
    let currentPointerY = 0;

    let viewportWidth = window.innerWidth;
    let viewportHeight = window.innerHeight;

    // -----------------------------------------------------
    // 04. HELPERS
    // -----------------------------------------------------

    const clamp = (value, min, max) =>
        Math.max(min, Math.min(max, value));

    const lerp = (start, end, amount) =>
        start + (end - start) * amount;

    const smoothStep = (value) =>
        value * value * (3 - 2 * value);

    // -----------------------------------------------------
    // 05. CREATE THREE.JS SCENE
    // -----------------------------------------------------

    function createScene() {

        scene = new THREE.Scene();

        scene.background = new THREE.Color("#20372c");

        camera = new THREE.PerspectiveCamera(
            42,
            viewportWidth / viewportHeight,
            0.1,
            200
        );

        camera.position.set(
            settings.cameraStartX,
            settings.cameraStartY,
            settings.cameraStartZ
        );

        renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            alpha: false,
            powerPreference: "high-performance"
        });

        renderer.setPixelRatio(
            Math.min(
                window.devicePixelRatio || 1,
                settings.maxPixelRatio
            )
        );

        renderer.setSize(
            viewportWidth,
            viewportHeight,
            false
        );

        renderer.outputColorSpace = THREE.SRGBColorSpace;

        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.0;
    }

    // -----------------------------------------------------
    // 06. LOAD INDUSTRIAL PHOTOGRAPH
    // -----------------------------------------------------

    function loadIndustrialImage() {

        const loader = new THREE.TextureLoader();

        loader.load(
            settings.imagePath,

            (texture) => {

                imageTexture = texture;

                imageTexture.colorSpace = THREE.SRGBColorSpace;
                imageTexture.anisotropy =
                    renderer.capabilities.getMaxAnisotropy();

                createImagePlane();

                isReady = true;

                calculateScrollProgress();
                updateCamera(true);
                requestAnimation();

                console.info(
                    "PETRONIAM 3D: Industrial image loaded."
                );
            },

            undefined,

            (error) => {

                console.error(
                    "PETRONIAM 3D: Could not load hero.jpg.",
                    error
                );

                // The CSS background remains visible
            }
        );
    }

    // -----------------------------------------------------
    // 07. CREATE PHOTO PLANE
    // -----------------------------------------------------

    function createImagePlane() {

        const imageAspect =
            imageTexture.image.width /
            imageTexture.image.height;

        const viewHeight =
            2 *
            settings.cameraStartZ *
            Math.tan(
                THREE.MathUtils.degToRad(42 / 2)
            );

        const viewWidth =
            viewHeight *
            (viewportWidth / viewportHeight);

        // Oversized plane keeps the image covering
        // the viewport during camera movement.
        const planeWidth = Math.max(
            viewWidth * 1.9,
            viewHeight * 1.9 * imageAspect
        );

        const planeHeight = planeWidth / imageAspect;

        const geometry = new THREE.PlaneGeometry(
            planeWidth,
            planeHeight,
            1,
            1
        );

        const material = new THREE.MeshBasicMaterial({
            map: imageTexture,
            color: 0xffffff,
            side: THREE.DoubleSide
        });

        imagePlane = new THREE.Mesh(
            geometry,
            material
        );

        imagePlane.position.set(0, 0, 0);

        scene.add(imagePlane);
    }

    // -----------------------------------------------------
    // 08. CALCULATE SCROLL PROGRESS
    // -----------------------------------------------------

    function calculateScrollProgress() {

        const rect = section.getBoundingClientRect();

        const scrollDistance =
            section.offsetHeight - stage.offsetHeight;

        if (scrollDistance <= 0) {
            targetProgress = 0;
            return;
        }

        targetProgress = clamp(
            -rect.top / scrollDistance,
            0,
            1
        );
    }

    // -----------------------------------------------------
    // 09. POINTER MOVEMENT
    // -----------------------------------------------------

    function handlePointerMove(event) {

        if (
            reducedMotion.matches ||
            mobileQuery.matches
        ) {
            return;
        }

        targetPointerX =
            (event.clientX / viewportWidth - 0.5) * 2;

        targetPointerY =
            (event.clientY / viewportHeight - 0.5) * 2;

        requestAnimation();
    }

    function resetPointer() {
        targetPointerX = 0;
        targetPointerY = 0;
        requestAnimation();
    }

    // -----------------------------------------------------
    // 10. CAMERA MOVEMENT
    // -----------------------------------------------------

    function updateCamera(immediate = false) {

        if (!camera || !isReady) return;

        const progress = smoothStep(currentProgress);

        const cameraZ = lerp(
            settings.cameraStartZ,
            settings.cameraEndZ,
            progress
        );

        const cameraX = lerp(
            settings.cameraStartX,
            settings.cameraEndX,
            progress
        );

        const cameraY = lerp(
            settings.cameraStartY,
            settings.cameraEndY,
            progress
        );

        const pointerX = mobileQuery.matches
            ? 0
            : currentPointerX;

        const pointerY = mobileQuery.matches
            ? 0
            : currentPointerY;

        const pointerAmount = reducedMotion.matches
            ? 0
            : 0.12;

        const nextX =
            cameraX + pointerX * pointerAmount;

        const nextY =
            cameraY - pointerY * pointerAmount;

        if (immediate) {

            camera.position.set(
                nextX,
                nextY,
                cameraZ
            );

        } else {

            camera.position.x = nextX;
            camera.position.y = nextY;
            camera.position.z = cameraZ;
        }

        camera.lookAt(0, 0, 0);

        camera.rotation.z =
            reducedMotion.matches
                ? 0
                : Math.sin(progress * Math.PI) *
                  settings.cameraRotation;
    }

    // -----------------------------------------------------
    // 11. RENDER LOOP
    // -----------------------------------------------------

    function render() {

        animationFrame = null;

        if (!isVisible || !isReady) return;

        if (reducedMotion.matches) {

            currentProgress = targetProgress;

            currentPointerX = 0;
            currentPointerY = 0;

            updateCamera(true);

            renderer.render(scene, camera);

            return;
        }

        currentProgress = lerp(
            currentProgress,
            targetProgress,
            settings.smoothing
        );

        currentPointerX = lerp(
            currentPointerX,
            targetPointerX,
            settings.smoothing
        );

        currentPointerY = lerp(
            currentPointerY,
            targetPointerY,
            settings.smoothing
        );

        updateCamera();

        renderer.render(scene, camera);

        const progressDifference = Math.abs(
            targetProgress - currentProgress
        );

        const pointerDifference =
            Math.abs(targetPointerX - currentPointerX) +
            Math.abs(targetPointerY - currentPointerY);

        if (
            progressDifference > 0.0005 ||
            pointerDifference > 0.001
        ) {
            requestAnimation();
        }
    }

    // -----------------------------------------------------
    // 12. REQUEST ANIMATION
    // -----------------------------------------------------

    function requestAnimation() {

        if (
            animationFrame !== null ||
            !isVisible ||
            !isReady
        ) {
            return;
        }

        animationFrame = requestAnimationFrame(render);
    }

    // -----------------------------------------------------
    // 13. RESIZE
    // -----------------------------------------------------

    function handleResize() {

        viewportWidth = window.innerWidth;
        viewportHeight = window.innerHeight;

        if (!renderer || !camera) return;

        camera.aspect =
            viewportWidth / viewportHeight;

        camera.updateProjectionMatrix();

        renderer.setPixelRatio(
            Math.min(
                window.devicePixelRatio || 1,
                settings.maxPixelRatio
            )
        );

        renderer.setSize(
            viewportWidth,
            viewportHeight,
            false
        );

        // Rebuild plane to preserve image coverage
        if (imagePlane && imageTexture) {

            scene.remove(imagePlane);

            imagePlane.geometry.dispose();
            imagePlane.material.dispose();

            createImagePlane();
        }

        calculateScrollProgress();
        requestAnimation();
    }

    // -----------------------------------------------------
    // 14. VISIBILITY
    // -----------------------------------------------------

    const observer = new IntersectionObserver(
        (entries) => {

            isVisible = entries[0].isIntersecting;

            if (isVisible) {

                calculateScrollProgress();
                requestAnimation();

            } else if (animationFrame !== null) {

                cancelAnimationFrame(animationFrame);
                animationFrame = null;
            }
        },
        {
            threshold: 0
        }
    );

    observer.observe(section);

    // -----------------------------------------------------
    // 15. EVENTS
    // -----------------------------------------------------

    window.addEventListener(
        "scroll",
        () => {
            calculateScrollProgress();
            requestAnimation();
        },
        { passive: true }
    );

    window.addEventListener(
        "resize",
        handleResize,
        { passive: true }
    );

    window.addEventListener(
        "pointermove",
        handlePointerMove,
        { passive: true }
    );

    window.addEventListener(
        "pointerleave",
        resetPointer,
        { passive: true }
    );

    if (reducedMotion.addEventListener) {

        reducedMotion.addEventListener(
            "change",
            () => {
                calculateScrollProgress();
                requestAnimation();
            }
        );
    }

    // -----------------------------------------------------
    // 16. INITIALIZE
    // -----------------------------------------------------

    try {

        createScene();
        loadIndustrialImage();

        calculateScrollProgress();

        window.addEventListener(
            "load",
            () => {
                calculateScrollProgress();
                requestAnimation();
            },
            { once: true }
        );

        console.info(
            "PETRONIAM 3D: Camera system initialized."
        );

    } catch (error) {

        console.error(
            "PETRONIAM 3D: Initialization failed.",
            error
        );
    }

})();
