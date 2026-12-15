
/* =========================================================
   PETRONIAM | PREMIUM SCROLL HERO
   Image-based cinematic hero animation
   Version: 2.0
   No Three.js required
========================================================= */

(() => {
    "use strict";

    // -----------------------------------------------------
    // 01. ELEMENTS
    // -----------------------------------------------------

    const section = document.querySelector("#pn3d-hero");
    const stage = section?.querySelector(".pn3d-stage");

    if (!section || !stage) {
        console.warn("PETRONIAM HERO: Required elements not found.");
        return;
    }

    // -----------------------------------------------------
    // 02. SETTINGS
    // -----------------------------------------------------

    const settings = {
        startScale: 1.03,
        endScale: 1.13,

        horizontalMovement: 18,
        verticalMovement: 10,

        mouseMovementX: 5,
        mouseMovementY: 3,

        smoothing: 0.045
    };

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    const isMobile = window.matchMedia(
        "(max-width: 700px)"
    );

    // -----------------------------------------------------
    // 03. STATE
    // -----------------------------------------------------

    let targetProgress = 0;
    let currentProgress = 0;

    let targetMouseX = 0;
    let targetMouseY = 0;

    let currentMouseX = 0;
    let currentMouseY = 0;

    let animationFrame = null;
    let isVisible = true;

    // -----------------------------------------------------
    // 04. HELPERS
    // -----------------------------------------------------

    const clamp = (value, min, max) => {
        return Math.max(min, Math.min(max, value));
    };

    const lerp = (start, end, amount) => {
        return start + (end - start) * amount;
    };

    // -----------------------------------------------------
    // 05. SCROLL PROGRESS
    // -----------------------------------------------------

    function calculateScrollProgress() {

        const rect = section.getBoundingClientRect();

        const scrollDistance =
            section.offsetHeight - window.innerHeight;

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
    // 06. MOUSE PARALLAX
    // -----------------------------------------------------

    function handlePointerMove(event) {

        if (
            prefersReducedMotion.matches ||
            isMobile.matches
        ) {
            return;
        }

        const x = event.clientX / window.innerWidth;
        const y = event.clientY / window.innerHeight;

        targetMouseX = (x - 0.5) * -2;
        targetMouseY = (y - 0.5) * -2;

        requestAnimation();
    }

    function resetPointer() {
        targetMouseX = 0;
        targetMouseY = 0;
        requestAnimation();
    }

    // -----------------------------------------------------
    // 07. APPLY ANIMATION
    // -----------------------------------------------------

    function renderHero() {

        animationFrame = null;

        if (!isVisible) return;

        if (prefersReducedMotion.matches) {

            currentProgress = targetProgress;
            currentMouseX = 0;
            currentMouseY = 0;

            stage.style.setProperty(
                "--hero-scale",
                settings.startScale
            );

            stage.style.setProperty("--hero-x", "0px");
            stage.style.setProperty("--hero-y", "0px");

            return;
        }

        currentProgress = lerp(
            currentProgress,
            targetProgress,
            settings.smoothing
        );

        currentMouseX = lerp(
            currentMouseX,
            targetMouseX,
            settings.smoothing
        );

        currentMouseY = lerp(
            currentMouseY,
            targetMouseY,
            settings.smoothing
        );

        // Zoom based on scroll
    const easedProgress =
    currentProgress * currentProgress * (3 - 2 * currentProgress);

const scale = lerp(
    settings.startScale,
    settings.endScale,
    easedProgress
);
        // Horizontal camera movement
        const scrollX =
            (currentProgress - 0.5) *
            settings.horizontalMovement;

        // Vertical camera movement
        const scrollY =
            currentProgress *
            -settings.verticalMovement;

        // Mouse parallax
        const mouseX =
            currentMouseX *
            settings.mouseMovementX;

        const mouseY =
            currentMouseY *
            settings.mouseMovementY;

        stage.style.setProperty(
            "--hero-scale",
            scale.toFixed(4)
        );

        stage.style.setProperty(
            "--hero-x",
            `${(scrollX + mouseX).toFixed(2)}px`
        );

        stage.style.setProperty(
            "--hero-y",
            `${(scrollY + mouseY).toFixed(2)}px`
        );

        // Continue while animation has not settled
        const difference = Math.abs(
            targetProgress - currentProgress
        );

        const mouseDifference =
            Math.abs(targetMouseX - currentMouseX) +
            Math.abs(targetMouseY - currentMouseY);

        if (
            difference > 0.0005 ||
            mouseDifference > 0.001
        ) {
            requestAnimation();
        }
    }

    // -----------------------------------------------------
    // 08. ANIMATION REQUEST
    // -----------------------------------------------------

    function requestAnimation() {

        if (animationFrame !== null || !isVisible) {
            return;
        }

        animationFrame = window.requestAnimationFrame(
            renderHero
        );
    }

    // -----------------------------------------------------
    // 09. EVENT HANDLERS
    // -----------------------------------------------------

    function handleScroll() {
        calculateScrollProgress();
        requestAnimation();
    }

    function handleResize() {
        calculateScrollProgress();
        requestAnimation();
    }

    function handleMotionChange() {
        requestAnimation();
    }

    // -----------------------------------------------------
    // 10. VISIBILITY OPTIMIZATION
    // -----------------------------------------------------

    const observer = new IntersectionObserver(
        (entries) => {

            const entry = entries[0];

            isVisible = entry.isIntersecting;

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
    // 11. EVENT LISTENERS
    // -----------------------------------------------------

    window.addEventListener(
        "scroll",
        handleScroll,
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

    if (prefersReducedMotion.addEventListener) {

        prefersReducedMotion.addEventListener(
            "change",
            handleMotionChange
        );

    } else {

        prefersReducedMotion.addListener(
            handleMotionChange
        );

    }

    // -----------------------------------------------------
    // 12. INITIALIZE
    // -----------------------------------------------------

    calculateScrollProgress();

    currentProgress = targetProgress;

    requestAnimation();

    console.info(
        "PETRONIAM HERO: Premium scroll animation initialized."
    );

})();
