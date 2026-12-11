/**
 * Bluewaters — Primary Navigation & Mobile Menu Controller
 */
(() => {
    const DESKTOP_BREAKPOINT = "(min-width: 768px)";

    const header = document.querySelector(".site-header");
    const toggleButton = document.querySelector(".navbar__toggle");
    const navMenu = document.querySelector("#primary-menu");

    if (!header || !toggleButton || !navMenu) {
        return;
    }

    const navLinks = navMenu.querySelectorAll("a");
    const desktopMediaQuery = window.matchMedia(DESKTOP_BREAKPOINT);

    /**
     * Synchronizes DOM state and ARIA attributes for the mobile menu.
     * @param {boolean} isOpen
     */
    function setMenuState(isOpen) {
        toggleButton.setAttribute("aria-expanded", String(isOpen));
        toggleButton.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );
        navMenu.classList.toggle("is-open", isOpen);
    }

    /**
     * Closes the mobile menu if currently open.
     * @param {boolean} [restoreFocus=false]
     */
    function closeMenu(restoreFocus = false) {
        if (toggleButton.getAttribute("aria-expanded") !== "true") {
            return;
        }
        setMenuState(false);
        if (restoreFocus) {
            toggleButton.focus();
        }
    }

    toggleButton.addEventListener("click", () => {
        const isCurrentlyOpen = toggleButton.getAttribute("aria-expanded") === "true";
        setMenuState(!isCurrentlyOpen);
    });

    navLinks.forEach((link) => {
        link.addEventListener("click", () => {
            closeMenu();
        });
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeMenu(true);
        }
    });

    document.addEventListener("click", (event) => {
        if (!header.contains(event.target)) {
            closeMenu();
        }
    });

    desktopMediaQuery.addEventListener("change", (event) => {
        if (event.matches) {
            closeMenu();
        }
    });
})();

/**
 * Bluewaters — Category Swiper Carousel Initializer
 */
(() => {
    if (typeof Swiper === "undefined") {
        return;
    }

    /**
     * Initializes a responsive category Swiper instance when its container exists.
     * @param {string} containerSelector
     * @param {object} config
     */
    function initCategorySwiper(containerSelector, config) {
        const swiperEl = document.querySelector(containerSelector);

        if (!swiperEl) {
            return;
        }

        new Swiper(swiperEl, {
            slidesPerView: config.mobileSlides,
            spaceBetween: config.mobileSpace,
            grabCursor: true,
            watchOverflow: true,
            loop: Boolean(config.loop),
            keyboard: {
                enabled: true,
            },
            a11y: {
                enabled: true,
            },
            pagination: {
                el: config.paginationEl,
                clickable: true,
            },
            navigation: {
                prevEl: config.prevEl,
                nextEl: config.nextEl,
            },
            breakpoints: {
                768: {
                    slidesPerView: 2,
                    spaceBetween: 24,
                },
                1024: {
                    slidesPerView: 3,
                    spaceBetween: 28,
                },
            },
        });
    }

    initCategorySwiper(".dry-cleaning__swiper", {
        mobileSlides: 1,
        mobileSpace: 20,
        loop: true,
        paginationEl: ".dry-cleaning__pagination",
        prevEl: ".dry-cleaning__nav--prev",
        nextEl: ".dry-cleaning__nav--next",
    });

    initCategorySwiper(".shoe-cleaning__swiper", {
        mobileSlides: 1.15,
        mobileSpace: 16,
        loop: false,
        paginationEl: ".shoe-cleaning__pagination",
        prevEl: ".shoe-cleaning__nav--prev",
        nextEl: ".shoe-cleaning__nav--next",
    });
})();
