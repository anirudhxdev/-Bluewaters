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
 * Bluewaters — Category Swiper Carousels & Services Dry Cleaning Tabs
 */
(() => {
    const swipers = {};

    if (typeof Swiper !== "undefined") {
        /**
         * Initializes a responsive category Swiper instance when its container exists.
         * @param {string} containerSelector
         * @param {object} config
         * @returns {Swiper|null}
         */
        function initCategorySwiper(containerSelector, config) {
            const swiperEl = document.querySelector(containerSelector);

            if (!swiperEl) {
                return null;
            }

            return new Swiper(swiperEl, {
                slidesPerView: config.mobileSlides,
                spaceBetween: config.mobileSpace,
                grabCursor: true,
                watchOverflow: true,
                observer: true,
                observeParents: true,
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
                        slidesPerView: config.desktopSlides || 3,
                        spaceBetween: config.desktopSpace || 28,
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

        swipers.women = initCategorySwiper(".dry-cleaning-carousel--women", {
            mobileSlides: 1,
            mobileSpace: 18,
            desktopSlides: 4,
            desktopSpace: 22,
            loop: false,
            paginationEl: ".dry-cleaning__pagination--women",
            prevEl: ".dry-cleaning__nav--women-prev",
            nextEl: ".dry-cleaning__nav--women-next",
        });

        swipers.men = initCategorySwiper(".dry-cleaning-carousel--men", {
            mobileSlides: 1,
            mobileSpace: 18,
            desktopSlides: 4,
            desktopSpace: 22,
            loop: false,
            paginationEl: ".dry-cleaning__pagination--men",
            prevEl: ".dry-cleaning__nav--men-prev",
            nextEl: ".dry-cleaning__nav--men-next",
        });

        initCategorySwiper(".other-services-carousel", {
            mobileSlides: 1,
            mobileSpace: 18,
            desktopSlides: 4,
            desktopSpace: 22,
            loop: false,
            paginationEl: ".other-services__pagination",
            prevEl: ".other-services__nav--prev",
            nextEl: ".other-services__nav--next",
        });
    }

    const tabButtons = Array.from(document.querySelectorAll("[data-dry-tab]"));
    const tabPanels = Array.from(document.querySelectorAll(".dry-cleaning-panel"));

    if (!tabButtons.length || !tabPanels.length) {
        return;
    }

    /**
     * Activates a Dry Cleaning category tab and updates its Swiper instance.
     * @param {HTMLButtonElement} activeButton
     * @param {boolean} [moveFocus=false]
     */
    function activateDryTab(activeButton, moveFocus = false) {
        const targetCategory = activeButton.dataset.dryTab;
        const targetPanelId = activeButton.getAttribute("aria-controls");

        tabButtons.forEach((button) => {
            const isSelected = button === activeButton;
            button.setAttribute("aria-selected", String(isSelected));
            button.setAttribute("tabindex", isSelected ? "0" : "-1");
            button.classList.toggle("is-active", isSelected);
        });

        tabPanels.forEach((panel) => {
            panel.hidden = panel.id !== targetPanelId;
        });

        if (moveFocus) {
            activeButton.focus();
        }

        const activeSwiper = swipers[targetCategory];
        if (activeSwiper && typeof activeSwiper.update === "function") {
            activeSwiper.update();
            if (activeSwiper.pagination && typeof activeSwiper.pagination.render === "function") {
                activeSwiper.pagination.render();
                activeSwiper.pagination.update();
            }
            if (activeSwiper.navigation && typeof activeSwiper.navigation.update === "function") {
                activeSwiper.navigation.update();
            }
        }
    }

    tabButtons.forEach((button, index) => {
        button.addEventListener("click", () => {
            activateDryTab(button);
        });

        button.addEventListener("keydown", (event) => {
            if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") {
                return;
            }
            event.preventDefault();
            const offset = event.key === "ArrowRight" ? 1 : -1;
            const nextIndex = (index + offset + tabButtons.length) % tabButtons.length;
            activateDryTab(tabButtons[nextIndex], true);
        });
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

        if (samePage) {
            if (targetUrl.hash) {
                const target = document.querySelector(targetUrl.hash);
                if (target) {
                    event.preventDefault();
                    target.scrollIntoView({ behavior });
                }
                return;
            }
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
 * Bluewaters — Booking, Contact & Newsletter Async Form Submissions
 */
(() => {
    const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const PIN_PATTERN = /^[0-9]{6}$/;

    /**
     * Attaches validation and fetch submission to a PHP-backed form.
     * @param {object} config
     */
    function initAsyncForm(config) {
        const form = document.querySelector(config.formSelector);
        if (!form) {
            return;
        }

        const feedbackEl = form.querySelector(config.feedbackSelector);
        const submitBtn = form.querySelector('button[type="submit"]');
        const defaultSubmitLabel = submitBtn ? submitBtn.textContent.trim() : config.defaultSubmitLabel;
        const requiredControls = Array.from(form.querySelectorAll("[required]"));

        function setFeedback(message, status) {
            if (!feedbackEl) {
                return;
            }
            feedbackEl.textContent = message;
            feedbackEl.classList.toggle("is-error", status === "error");
            feedbackEl.classList.toggle("is-success", status === "success");
        }

        function validateForm() {
            let firstInvalid = null;

            requiredControls.forEach((control) => {
                const value = control.value.trim();
                let valid = value.length > 0;

                if (valid && control.type === "email") {
                    valid = EMAIL_PATTERN.test(value) && !value.includes("..");
                } else if (valid && control.name === "pin_code") {
                    valid = PIN_PATTERN.test(value);
                } else if (valid && control.type === "tel") {
                    const digits = value.replace(/\D/g, "");
                    valid = digits.length >= 7 && digits.length <= 15;
                }

                if (!valid) {
                    control.setAttribute("aria-invalid", "true");
                    if (!firstInvalid) {
                        firstInvalid = control;
                    }
                } else {
                    control.removeAttribute("aria-invalid");
                }
            });

            return firstInvalid;
        }

        requiredControls.forEach((control) => {
            const clearInvalid = () => {
                if (control.getAttribute("aria-invalid") === "true") {
                    control.removeAttribute("aria-invalid");
                    if (config.clearFeedbackOnInput) {
                        setFeedback("", "");
                    }
                }
            };
            control.addEventListener("input", clearInvalid);
            control.addEventListener("change", clearInvalid);
        });

        form.addEventListener("submit", async (event) => {
            event.preventDefault();

            const firstInvalid = validateForm();
            if (firstInvalid) {
                const hasValue = Boolean(firstInvalid.value.trim());
                let errorMessage = config.missingFieldsMessage;
                if (firstInvalid.type === "email") {
                    errorMessage = hasValue
                        ? (config.invalidEmailMessage || "Please enter a valid email address.")
                        : (config.missingEmailMessage || config.missingFieldsMessage);
                } else if (firstInvalid.name === "pin_code" && hasValue) {
                    errorMessage = "Please enter a valid 6-digit PIN code.";
                } else if (firstInvalid.type === "tel" && hasValue) {
                    errorMessage = config.invalidTelMessage;
                }
                setFeedback(errorMessage, "error");
                firstInvalid.focus();
                return;
            }

            const endpoint = form.getAttribute("action") || "form-submit-code/submit.php";
            const formData = new FormData(form);

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = config.loadingLabel;
            }
            setFeedback("", "");

            try {
                const response = await fetch(endpoint, {
                    method: "POST",
                    body: formData,
                    headers: {
                        Accept: "application/json",
                    },
                });

                const rawText = await response.text();
                let result = null;
                try {
                    result = JSON.parse(rawText);
                } catch {
                    result = null;
                }

                if (!response.ok || !result || typeof result.status !== "string") {
                    throw new Error("Invalid server response");
                }

                if (result.status === "success") {
                    setFeedback(result.message || config.defaultSuccessMessage, "success");
                    form.reset();
                    requiredControls.forEach((control) => control.removeAttribute("aria-invalid"));
                } else {
                    setFeedback(
                        result.message || "Something went wrong while submitting your request. Please try again.",
                        "error"
                    );
                }
            } catch {
                setFeedback(config.serverUnavailableMessage, "error");
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = defaultSubmitLabel;
                }
            }
        });
    }

    [
        {
            formSelector: "[data-newsletter-form]",
            feedbackSelector: "#newsletter-feedback",
            defaultSubmitLabel: "Subscribe",
            loadingLabel: "Subscribing...",
            missingFieldsMessage: "Please enter your email address.",
            missingEmailMessage: "Please enter your email address.",
            invalidEmailMessage: "Please enter a valid email address (for example, name@example.com).",
            clearFeedbackOnInput: true,
            defaultSuccessMessage: "You have successfully subscribed!",
            serverUnavailableMessage:
                "Unable to subscribe right now. Please make sure the site is hosted on a PHP server and try again.",
        },
        {
            formSelector: "[data-booking-form]",
            feedbackSelector: "#booking-feedback",
            defaultSubmitLabel: "Submit Pickup Request",
            loadingLabel: "Submitting Request...",
            missingFieldsMessage: "Please fill in all required pickup details before submitting.",
            invalidTelMessage: "Please enter a valid mobile number.",
            defaultSuccessMessage: "Your pickup request has been submitted! Our team will contact you shortly.",
            serverUnavailableMessage:
                "Unable to reach the booking server right now. Please make sure the site is hosted on a PHP server and try again.",
        },
        {
            formSelector: "[data-contact-form]",
            feedbackSelector: "#contact-feedback",
            defaultSubmitLabel: "Send Message",
            loadingLabel: "Sending Message...",
            missingFieldsMessage: "Please fill in all required fields before submitting.",
            invalidTelMessage: "Please enter a valid phone number.",
            defaultSuccessMessage: "Your message has been sent! Our team will get back to you shortly.",
            serverUnavailableMessage:
                "Unable to reach the contact server right now. Please make sure the site is hosted on a PHP server and try again.",
        },
    ].forEach(initAsyncForm);
})();
