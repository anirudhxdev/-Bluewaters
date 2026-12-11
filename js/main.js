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

/**
 * Bluewaters — FAQ Accordion Controller (Single Open Item)
 */
(() => {
    const faqList = document.querySelector(".faq__list");

    if (!faqList) {
        return;
    }

    const triggers = Array.from(faqList.querySelectorAll(".faq__trigger"));

    /**
     * Updates the expanded/collapsed state of a single FAQ item.
     * @param {HTMLButtonElement} trigger
     * @param {boolean} isOpen
     */
    function setItemState(trigger, isOpen) {
        const item = trigger.closest(".faq__item");

        if (!item) {
            return;
        }

        trigger.setAttribute("aria-expanded", String(isOpen));
        item.classList.toggle("is-open", isOpen);
    }

    triggers.forEach((trigger, index) => {
        trigger.addEventListener("click", () => {
            const willOpen = trigger.getAttribute("aria-expanded") !== "true";

            triggers.forEach((otherTrigger) => {
                if (otherTrigger !== trigger) {
                    setItemState(otherTrigger, false);
                }
            });

            setItemState(trigger, willOpen);
        });

        trigger.addEventListener("keydown", (event) => {
            let nextIndex = null;

            if (event.key === "ArrowDown") {
                nextIndex = (index + 1) % triggers.length;
            } else if (event.key === "ArrowUp") {
                nextIndex = (index - 1 + triggers.length) % triggers.length;
            } else if (event.key === "Home") {
                nextIndex = 0;
            } else if (event.key === "End") {
                nextIndex = triggers.length - 1;
            }

            if (nextIndex !== null) {
                event.preventDefault();
                triggers[nextIndex].focus();
            }
        });
    });
})();

/**
 * Bluewaters — Smooth In-Page Scroll & Page Redirect Transitions
 */
(() => {
    const REDIRECT_DELAY_MS = 240;
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    window.addEventListener("pageshow", () => {
        document.body.classList.remove("is-page-leaving");
    });

    document.addEventListener("click", (event) => {
        if (
            event.defaultPrevented ||
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
        ) {
            return;
        }

        const link = event.target.closest("a[href]");
        if (!link || link.target === "_blank" || link.hasAttribute("download")) {
            return;
        }

        const rawHref = link.getAttribute("href");
        if (!rawHref) {
            return;
        }

        const behavior = reducedMotionQuery.matches ? "auto" : "smooth";

        // Handle in-page hash anchors cleanly without jarring jumps
        if (rawHref.startsWith("#")) {
            if (rawHref === "#") {
                return;
            }
            const target = document.querySelector(rawHref);
            if (target) {
                event.preventDefault();
                target.scrollIntoView({ behavior });
            } else if (rawHref.startsWith("#social-")) {
                event.preventDefault();
            }
            return;
        }

        // Only enhance same-origin HTTP(S)/file page navigations; skip tel:, mailto:, etc.
        let targetUrl;
        try {
            targetUrl = new URL(link.href, window.location.href);
        } catch {
            return;
        }

        const isWebOrFile =
            targetUrl.protocol === "http:" ||
            targetUrl.protocol === "https:" ||
            targetUrl.protocol === "file:";

        if (
            !isWebOrFile ||
            targetUrl.protocol !== window.location.protocol ||
            targetUrl.origin !== window.location.origin
        ) {
            return;
        }

        const normalizePath = (p) => (p.endsWith("/") ? `${p}index.html` : p);
        const samePage = normalizePath(targetUrl.pathname) === normalizePath(window.location.pathname);

        if (samePage && !targetUrl.hash) {
            event.preventDefault();
            window.scrollTo({ top: 0, behavior });
            return;
        }

        if (!samePage && !reducedMotionQuery.matches) {
            event.preventDefault();
            document.body.classList.add("is-page-leaving");
            window.setTimeout(() => {
                window.location.href = targetUrl.href;
            }, REDIRECT_DELAY_MS);
        }
    });
})();

/**
 * Bluewaters — Footer Newsletter Validation
 */
(() => {
    const newsletterForm = document.querySelector("[data-newsletter-form]");

    if (!newsletterForm) {
        return;
    }

    const emailInput = newsletterForm.querySelector("#newsletter-email");
    const feedbackEl = newsletterForm.querySelector("#newsletter-feedback");

    if (!emailInput || !feedbackEl) {
        return;
    }

    const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    /**
     * Checks whether a trimmed string is a valid email address.
     * @param {string} value
     * @returns {boolean}
     */
    function isValidEmail(value) {
        return EMAIL_PATTERN.test(value) && !value.includes("..");
    }

    /**
     * Updates feedback message styling and input aria-invalid state.
     * @param {string} message
     * @param {"error"|"success"|""} status
     */
    function setFeedback(message, status) {
        feedbackEl.textContent = message;
        feedbackEl.classList.toggle("is-error", status === "error");
        feedbackEl.classList.toggle("is-success", status === "success");

        if (status === "error") {
            emailInput.setAttribute("aria-invalid", "true");
        } else {
            emailInput.removeAttribute("aria-invalid");
        }
    }

    emailInput.addEventListener("input", () => {
        if (emailInput.getAttribute("aria-invalid") === "true") {
            setFeedback("", "");
        }
    });

    newsletterForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const email = emailInput.value.trim();

        if (!email) {
            setFeedback("Please enter your email address.", "error");
            emailInput.focus();
            return;
        }

        if (!isValidEmail(email)) {
            setFeedback("Please enter a valid email address (for example, name@example.com).", "error");
            emailInput.focus();
            return;
        }

        // Future integration point: send `email` to your newsletter backend / API here.
        setFeedback(
            `Thanks! "${email}" passed validation. Newsletter signup is not connected to a mailing service yet.`,
            "success"
        );
        newsletterForm.reset();
    });
})();
