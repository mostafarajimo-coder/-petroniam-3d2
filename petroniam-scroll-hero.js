
/* =========================================================
   PETRONIAM | CONTINUOUS CINEMATIC IMAGE SCROLL
   Version 6.0
   Six images - continuous scroll transitions
========================================================= */

(() => {
    "use strict";

    const section = document.querySelector("#pn3d-hero");
    const stage = document.querySelector(".pn3d-stage");

    const scenes = [
        ...document.querySelectorAll(".pn3d-scene")
    ];

    const progressFill = document.querySelector(
        ".pn3d-progress-fill"
    );

    const currentLabel = document.querySelector(
        ".pn3d-current"
    );

    if (!section || !stage || scenes.length !== 6) {
        console.error("PETRONIAM: Hero elements or images missing.");
        return;
    }

    const images = scenes.map(scene =>
        scene.querySelector("img")
    );

    if (images.some(image => !image)) {
        console.error("PETRONIAM: One or more image elements are missing.");
        return;
    }

    let progress = 0;
    let targetProgress = 0;
    let frame = null;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    const clamp = (v, min, max) =>
        Math.max(min, Math.min(max, v));

    const lerp = (a, b, t) =>
        a + (b - a) * t;

    function calculateProgress() {
        const rect = section.getBoundingClientRect();

        const distance =
            section.offsetHeight - stage.offsetHeight;

        if (distance <= 0) {
            targetProgress = 0;
            return;
        }

        targetProgress = clamp(
            -rect.top / distance,
            0,
            1
        );

        requestRender();
    }

    function render() {
        frame = null;

        const easing = reducedMotion.matches ? 1 : 0.12;

        progress = lerp(
            progress,
            targetProgress,
            easing
        );

        // Position between six scenes
        const position = progress * (scenes.length - 1);

        const activeIndex = Math.min(
            Math.floor(position),
            scenes.length - 1
        );

        const fraction = position - activeIndex;

        // Update each image continuously
        scenes.forEach((scene, index) => {
            let opacity = 0;

            if (index === activeIndex) {
                opacity = 1 - fraction;
            } else if (index === activeIndex + 1) {
                opacity = fraction;
            }

            if (progress >= 1 && index === scenes.length - 1) {
                opacity = 1;
            }

            scene.style.visibility =
                opacity > 0.001 ? "visible" : "hidden";

            scene.style.opacity = opacity;
            scene.style.zIndex = opacity > 0 ? "2" : "1";

            const image = images[index];

            const sceneProgress = clamp(
                position - index,
                0,
                1
            );

            const scale = lerp(
                1.08,
                1.23,
                sceneProgress
            );

            const direction = index % 2 === 0 ? 1 : -1;

            const x = reducedMotion.matches
                ? 0
                : direction * sceneProgress * 22;

            const y = reducedMotion.matches
                ? 0
                : -sceneProgress * 10;

            image.style.transform =
                `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
        });

        // Progress indicator
        if (progressFill) {
            progressFill.style.width =
                `${Math.max(1, progress * 100)}%`;
        }

        if (currentLabel) {
            currentLabel.textContent =
                String(activeIndex + 1).padStart(2, "0");
        }

        // Continue smoothing until target is reached
        if (Math.abs(targetProgress - progress) > 0.0005) {
            requestRender();
        }
    }

    function requestRender() {
        if (frame === null) {
            frame = requestAnimationFrame(render);
        }
    }

    // Preload all six images
    images.forEach((image, index) => {
        image.loading = "eager";
        image.decoding = "async";

        image.addEventListener("error", () => {
            console.error(
                `PETRONIAM: Image ${index + 1} failed:`,
                image.src
            );
        });

        if (image.complete && image.naturalWidth === 0) {
            console.error(
                `PETRONIAM: Image file not found: ${image.src}`
            );
        }
    });

    // Scroll
    window.addEventListener(
        "scroll",
        calculateProgress,
        { passive: true }
    );

    // Resize
    window.addEventListener(
        "resize",
        calculateProgress,
        { passive: true }
    );

    // Reduced motion preference
    if (reducedMotion.addEventListener) {
        reducedMotion.addEventListener(
            "change",
            calculateProgress
        );
    }

    // Initial state
    scenes.forEach(scene => {
        scene.style.transition = "none";
        scene.style.visibility = "hidden";
        scene.style.opacity = "0";
    });

    calculateProgress();

    progress = targetProgress;
    render();

    console.info(
        "PETRONIAM: Continuous six-image scroll initialized."
    );

})();
