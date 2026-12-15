
/* =========================================================
   PETRONIAM | CINEMATIC INDUSTRIAL SCROLL
   Version 5.0
   Six JPG scenes with scroll-controlled depth movement
========================================================= */

(() => {
    "use strict";

    // 01. Find Hero elements
    const section = document.querySelector("#pn3d-hero");
    const stage = section?.querySelector(".pn3d-stage");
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
        console.error(
            "PETRONIAM: Hero section or six image scenes not found."
        );
        return;
    }

    // 02. Settings
    const settings = {
        smoothing: 0.09,
        maxParallax: 22,
        startScale: 1.08,
        endScale: 1.22
    };

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    // 03. State
    let targetProgress = 0;
    let currentProgress = 0;

    let activeScene = -1;
    let animationFrame = null;

    let pointerX = 0;
    let pointerY = 0;

    let isVisible = true;

    const clamp = (value, min, max) =>
        Math.max(min, Math.min(max, value));

    const lerp = (a, b, t) =>
        a + (b - a) * t;

    const smoothStep = (value) =>
        value * value * (3 - 2 * value);

    // 04. Calculate scroll progress
    function calculateProgress() {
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

    // 05. Switch active scene
    function switchScene(index) {
        if (index === activeScene) return;

        activeScene = index;

        scenes.forEach((scene, i) => {
            scene.classList.toggle(
                "is-active",
                i === index
            );

            scene.classList.toggle(
                "is-before",
                i < index
            );

            scene.classList.toggle(
                "is-after",
                i > index
            );
        });

        if (currentLabel) {
            currentLabel.textContent =
                String(index + 1).padStart(2, "0");
        }
    }

    // 06. Update image movement
    function updateScene(progress) {
        const scenePosition = progress * scenes.length;

        const sceneIndex = Math.min(
            Math.floor(scenePosition),
            scenes.length - 1
        );

        const localProgress = clamp(
            scenePosition - sceneIndex,
            0,
            1
        );

        switchScene(sceneIndex);

        const scene = scenes[sceneIndex];
        const image = scene.querySelector("img");

        if (!image) return;

        const eased = smoothStep(localProgress);

        const mobile = window.innerWidth <= 700;

        const movementX = reducedMotion.matches
            ? 0
            : (mobile ? 5 : settings.maxParallax) *
              (eased - 0.5);

        const movementY = reducedMotion.matches
            ? 0
            : (mobile ? 4 : 12) *
              (0.5 - eased);

        const pointerMovementX = reducedMotion.matches
            ? 0
            : pointerX * (mobile ? 2 : 5);

        const pointerMovementY = reducedMotion.matches
            ? 0
            : pointerY * (mobile ? 2 : 4);

        const scale = reducedMotion.matches
            ? 1.08
            : lerp(
                settings.startScale,
                settings.endScale,
                eased
            );

        image.style.transform =
            `scale(${scale}) ` +
            `translate3d(` +
            `${movementX + pointerMovementX}px,` +
            `${movementY + pointerMovementY}px,` +
            `0)`;

        if (progressFill) {
            progressFill.style.width =
                `${Math.max(1, progress * 100)}%`;
        }
    }

    // 07. Animation loop
    function animate() {
        animationFrame = null;

        if (!isVisible) return;

        if (reducedMotion.matches) {
            currentProgress = targetProgress;
        } else {
            currentProgress = lerp(
                currentProgress,
                targetProgress,
                settings.smoothing
            );
        }

        updateScene(currentProgress);

        const difference = Math.abs(
            targetProgress - currentProgress
        );

        if (
            !reducedMotion.matches &&
            difference > 0.0005
        ) {
            requestUpdate();
        }
    }

    function requestUpdate() {
        if (
            animationFrame !== null ||
            !isVisible
        ) {
            return;
        }

        animationFrame = requestAnimationFrame(animate);
    }

    // 08. Pointer movement
    stage.addEventListener(
        "pointermove",
        (event) => {
            if (
                event.pointerType === "touch" ||
                reducedMotion.matches
            ) {
                return;
            }

            const rect = stage.getBoundingClientRect();

            pointerX =
                ((event.clientX - rect.left) / rect.width - 0.5) * 2;

            pointerY =
                ((event.clientY - rect.top) / rect.height - 0.5) * 2;

            requestUpdate();
        },
        { passive: true }
    );

    stage.addEventListener(
        "pointerleave",
        () => {
            pointerX = 0;
            pointerY = 0;
            requestUpdate();
        },
        { passive: true }
    );

    // 09. Scroll and resize
    window.addEventListener(
        "scroll",
        () => {
            calculateProgress();
            requestUpdate();
        },
        { passive: true }
    );

    window.addEventListener(
        "resize",
        () => {
            calculateProgress();
            requestUpdate();
        },
        { passive: true }
    );

    // 10. Visibility optimization
    const observer = new IntersectionObserver(
        (entries) => {
            isVisible = entries[0].isIntersecting;

            if (isVisible) {
                calculateProgress();
                requestUpdate();
            } else if (animationFrame !== null) {
                cancelAnimationFrame(animationFrame);
                animationFrame = null;
            }
        },
        { threshold: 0 }
    );

    observer.observe(section);

    // 11. Image loading check
    scenes.forEach((scene, index) => {
        const image = scene.querySelector("img");

        if (!image) return;

        image.addEventListener("error", () => {
            console.error(
                `PETRONIAM: Could not load image model${index + 1}.jpg`,
                image.src
            );
        });

        image.addEventListener("load", () => {
            image.classList.add("is-loaded");
        });
    });

    // 12. Initialize
    calculateProgress();

    currentProgress = targetProgress;

    switchScene(0);
    updateScene(0);

    console.info(
        "PETRONIAM: Six-scene cinematic Hero initialized."
    );

})();
