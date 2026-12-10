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
