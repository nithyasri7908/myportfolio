/**
 * Nithyasri M — Accessible Portfolio JavaScript
 * Technologies: Vanilla JavaScript (ES6+), Zero External Frameworks
 * Features:
 *   1. Persistent Dark / Light Theme Toggle (Navy Dark <-> Crisp White Light)
 *   2. Accessible Responsive Navigation Drawer (1024px desktop breakpoint + Escape & outside click)
 *   3. Progressive Reveal Animations (respects prefers-reduced-motion)
 *   4. Accessible Project Details Modal (<dialog> with focus restoration)
 *   5. Client-Side Certificate Image Previewer (for adding certificate photos later)
 *   6. Accessible Contact Form Validation (honest non-backend feedback)
 */

(function () {
  "use strict";

  document.documentElement.classList.add("js-enabled");

  // -------------------------------------------------------------------------
  // 1. Dark & Light Theme Toggle
  // -------------------------------------------------------------------------
  const THEME_STORAGE_KEY = "portfolio-theme";
  const rootElement = document.documentElement;
  const themeToggleBtn = document.getElementById("theme-toggle");

  const SUN_ICON =
    '<svg class="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2"></path><path d="M12 20v2"></path><path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path><path d="M2 12h2"></path><path d="M20 12h2"></path><path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path></svg>';
  const MOON_ICON =
    '<svg class="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path></svg>';

  function getSavedTheme() {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "light" || saved === "dark") {
        return saved;
      }
    } catch (_err) {
      // Fallback safely if localStorage is restricted
    }
    return "dark";
  }

  function applyTheme(theme) {
    rootElement.setAttribute("data-theme", theme);
    if (!themeToggleBtn) return;

    const isLight = theme === "light";
    themeToggleBtn.setAttribute("aria-pressed", String(isLight));
    themeToggleBtn.setAttribute(
      "aria-label",
      isLight ? "Switch to dark navy theme" : "Switch to light theme"
    );

    themeToggleBtn.innerHTML =
      (isLight ? MOON_ICON : SUN_ICON) +
      '<span class="theme-label">' +
      (isLight ? "Dark Mode" : "Light Mode") +
      "</span>";
  }

  applyTheme(getSavedTheme());

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", function () {
      const currentTheme = rootElement.getAttribute("data-theme") || "dark";
      const nextTheme = currentTheme === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      } catch (_err) {
        // Ignore storage write errors
      }
    });
  }

  // -------------------------------------------------------------------------
  // 2. Responsive Accessible Navigation Drawer
  // -------------------------------------------------------------------------
  const menuToggleBtn = document.getElementById("menu-toggle");
  const primaryNav = document.getElementById("primary-nav");
  const mobileMediaQuery = window.matchMedia("(max-width: 1023px)");

  function syncNavVisibility() {
    if (!menuToggleBtn || !primaryNav) return;

    if (mobileMediaQuery.matches) {
      const isExpanded = menuToggleBtn.getAttribute("aria-expanded") === "true";
      primaryNav.hidden = !isExpanded;
    } else {
      primaryNav.hidden = false;
      menuToggleBtn.setAttribute("aria-expanded", "false");
    }
  }

  if (menuToggleBtn && primaryNav) {
    syncNavVisibility();
    mobileMediaQuery.addEventListener("change", syncNavVisibility);

    menuToggleBtn.addEventListener("click", function () {
      const isExpanded = menuToggleBtn.getAttribute("aria-expanded") === "true";
      const nextExpanded = !isExpanded;
      menuToggleBtn.setAttribute("aria-expanded", String(nextExpanded));
      primaryNav.hidden = !nextExpanded;
    });

    document.addEventListener("keydown", function (event) {
      if (
        event.key === "Escape" &&
        mobileMediaQuery.matches &&
        menuToggleBtn.getAttribute("aria-expanded") === "true"
      ) {
        menuToggleBtn.setAttribute("aria-expanded", "false");
        primaryNav.hidden = true;
        menuToggleBtn.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (
        mobileMediaQuery.matches &&
        menuToggleBtn.getAttribute("aria-expanded") === "true" &&
        !primaryNav.contains(event.target) &&
        !menuToggleBtn.contains(event.target)
      ) {
        menuToggleBtn.setAttribute("aria-expanded", "false");
        primaryNav.hidden = true;
      }
    });
  }

  // -------------------------------------------------------------------------
  // 3. Progressive Reveal Animations (Respects Reduced Motion)
  // -------------------------------------------------------------------------
  const revealItems = document.querySelectorAll(".reveal");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (revealItems.length > 0) {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach(function (el) {
        el.classList.add("is-visible");
      });
    } else {
      const observer = new IntersectionObserver(
        function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
      );

      revealItems.forEach(function (el) {
        observer.observe(el);
      });
    }
  }

  // -------------------------------------------------------------------------
  // 4. Accessible Project Details Modal (Projects Page)
  // -------------------------------------------------------------------------
  const projectModal = document.getElementById("project-modal");
  const projectModalClose = document.getElementById("modal-close-btn");
  let lastFocusedTrigger = null;

  if (projectModal && typeof projectModal.showModal === "function") {
    const viewButtons = document.querySelectorAll("[data-open-project-modal]");

    viewButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        lastFocusedTrigger = button;
        projectModal.showModal();
        if (projectModalClose) projectModalClose.focus();
      });
    });

    if (projectModalClose) {
      projectModalClose.addEventListener("click", function () {
        projectModal.close();
      });
    }

    projectModal.addEventListener("click", function (event) {
      if (event.target === projectModal) {
        projectModal.close();
      }
    });

    projectModal.addEventListener("close", function () {
      if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
        lastFocusedTrigger.focus();
      }
    });
  }

  // -------------------------------------------------------------------------
  // 5. Client-Side Certificate Image Previewer (Certifications Page)
  // -------------------------------------------------------------------------
  const certInputs = document.querySelectorAll("[data-cert-upload]");
  const certStatus = document.getElementById("cert-live-status");

  certInputs.forEach(function (input) {
    const actionsWrap = input.closest(".cert-actions");
    const slotId = input.getAttribute("data-cert-slot");
    const slot = slotId ? document.getElementById(slotId) : null;
    const defaultSlotMarkup = slot ? slot.innerHTML : "";

    input.addEventListener("change", function () {
      const file = input.files && input.files[0];
      const certTitle = input.getAttribute("data-cert-title") || "Certificate";

      if (!file || !slot) return;

      if (!file.type.startsWith("image/")) {
        if (certStatus) {
          certStatus.textContent = "Please select a valid image file (PNG, JPG, or WebP).";
        }
        return;
      }

      const objectUrl = URL.createObjectURL(file);
      slot.innerHTML = "";
      slot.classList.add("has-image");

      const img = document.createElement("img");
      img.className = "cert-preview-img";
      img.src = objectUrl;
      img.alt = certTitle + " certificate preview";
      img.onload = function () {
        URL.revokeObjectURL(objectUrl);
      };

      slot.appendChild(img);

      if (actionsWrap && !actionsWrap.querySelector("[data-cert-clear]")) {
        const clearBtn = document.createElement("button");
        clearBtn.type = "button";
        clearBtn.className = "btn btn-secondary btn-compact";
        clearBtn.setAttribute("data-cert-clear", "");
        clearBtn.textContent = "Remove Preview";
        clearBtn.addEventListener("click", function () {
          slot.classList.remove("has-image");
          slot.innerHTML = defaultSlotMarkup;
          input.value = "";
          clearBtn.remove();
          if (certStatus) {
            certStatus.textContent = "Preview removed for " + certTitle + ".";
          }
          const label = actionsWrap.querySelector("label");
          if (label) label.focus();
        });
        actionsWrap.appendChild(clearBtn);
      }

      if (certStatus) {
        certStatus.textContent = "Preview loaded for " + certTitle + ".";
      }
    });
  });

  // -------------------------------------------------------------------------
  // 6. Accessible Contact Form Validation (Contact Page)
  // -------------------------------------------------------------------------
  const contactForm = document.getElementById("contact-form");

  if (contactForm) {
    const nameInput = document.getElementById("contact-name");
    const emailInput = document.getElementById("contact-email");
    const subjectInput = document.getElementById("contact-subject");
    const messageInput = document.getElementById("contact-message");
    const formStatus = document.getElementById("form-status");

    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function setFieldError(input, errorId, message) {
      const errorEl = document.getElementById(errorId);
      if (!input || !errorEl) return;

      if (message) {
        input.setAttribute("aria-invalid", "true");
        errorEl.textContent = message;
      } else {
        input.setAttribute("aria-invalid", "false");
        errorEl.textContent = "";
      }
    }

    function validateName() {
      const val = nameInput.value.trim();
      if (!val) {
        setFieldError(nameInput, "name-error", "Please enter your full name.");
        return false;
      }
      if (val.length < 2) {
        setFieldError(nameInput, "name-error", "Name must be at least 2 characters.");
        return false;
      }
      setFieldError(nameInput, "name-error", "");
      return true;
    }

    function validateEmail() {
      const val = emailInput.value.trim();
      if (!val) {
        setFieldError(emailInput, "email-error", "Please enter your email address.");
        return false;
      }
      if (!EMAIL_REGEX.test(val)) {
        setFieldError(
          emailInput,
          "email-error",
          "Please enter a valid email address (for example, name@example.com)."
        );
        return false;
      }
      setFieldError(emailInput, "email-error", "");
      return true;
    }

    function validateSubject() {
      const val = subjectInput.value.trim();
      if (!val) {
        setFieldError(subjectInput, "subject-error", "Please enter a subject for your message.");
        return false;
      }
      if (val.length < 3) {
        setFieldError(subjectInput, "subject-error", "Subject must be at least 3 characters.");
        return false;
      }
      setFieldError(subjectInput, "subject-error", "");
      return true;
    }

    function validateMessage() {
      const val = messageInput.value.trim();
      if (!val) {
        setFieldError(messageInput, "message-error", "Please write a message before submitting.");
        return false;
      }
      if (val.length < 10) {
        setFieldError(
          messageInput,
          "message-error",
          "Message must be at least 10 characters so there is enough context."
        );
        return false;
      }
      setFieldError(messageInput, "message-error", "");
      return true;
    }

    nameInput.addEventListener("blur", validateName);
    emailInput.addEventListener("blur", validateEmail);
    subjectInput.addEventListener("blur", validateSubject);
    messageInput.addEventListener("blur", validateMessage);

    nameInput.addEventListener("input", function () {
      if (nameInput.getAttribute("aria-invalid") === "true") validateName();
    });
    emailInput.addEventListener("input", function () {
      if (emailInput.getAttribute("aria-invalid") === "true") validateEmail();
    });
    subjectInput.addEventListener("input", function () {
      if (subjectInput.getAttribute("aria-invalid") === "true") validateSubject();
    });
    messageInput.addEventListener("input", function () {
      if (messageInput.getAttribute("aria-invalid") === "true") validateMessage();
    });

    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();

      const isNameValid = validateName();
      const isEmailValid = validateEmail();
      const isSubjectValid = validateSubject();
      const isMessageValid = validateMessage();

      const fields = [
        { valid: isNameValid, el: nameInput },
        { valid: isEmailValid, el: emailInput },
        { valid: isSubjectValid, el: subjectInput },
        { valid: isMessageValid, el: messageInput }
      ];

      const firstInvalid = fields.find(function (item) {
        return !item.valid;
      });

      if (firstInvalid) {
        if (formStatus) {
          formStatus.hidden = false;
          formStatus.className = "form-status is-error";
          formStatus.textContent =
            "Form could not be submitted. Please review and correct the highlighted fields above.";
        }
        firstInvalid.el.focus();
        return;
      }

      // Honest feedback: never display a false "message sent" confirmation when no backend exists
      if (formStatus) {
        const senderName = nameInput.value.trim();
        const senderEmail = emailInput.value.trim();
        const subjectText = subjectInput.value.trim();
        const messageBody =
          messageInput.value.trim() + "\n\n---\nFrom: " + senderName + " (" + senderEmail + ")";
        const mailtoHref =
          "mailto:?subject=" +
          encodeURIComponent(subjectText) +
          "&body=" +
          encodeURIComponent(messageBody);

        formStatus.hidden = false;
        formStatus.className = "form-status is-info";
        formStatus.innerHTML = "";

        const heading = document.createElement("strong");
        heading.textContent = "All fields validated — no backend mail server is configured.";

        const detail = document.createElement("p");
        detail.className = "form-status-detail";
        detail.textContent =
          "Because this portfolio runs purely on HTML5, CSS3, and Vanilla JavaScript without a server endpoint, your message has not been sent automatically. You can open this validated draft in your email client below.";

        const actions = document.createElement("div");
        actions.className = "form-status-actions";

        const mailtoLink = document.createElement("a");
        mailtoLink.className = "btn btn-primary";
        mailtoLink.href = mailtoHref;
        mailtoLink.textContent = "Open Draft in Email Client";

        actions.appendChild(mailtoLink);
        formStatus.appendChild(heading);
        formStatus.appendChild(detail);
        formStatus.appendChild(actions);
      }
    });
  }

  // Update footer copyright year dynamically
  const yearSpan = document.getElementById("current-year");
  if (yearSpan) {
    yearSpan.textContent = String(new Date().getFullYear());
  }
})();
