const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".site-header__menu-btn");

menuButton?.addEventListener("click", () => {
  const isOpen = header.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !header?.classList.contains("open")) return;
  header.classList.remove("open");
  menuButton?.setAttribute("aria-expanded", "false");
  menuButton?.setAttribute("aria-label", "Open menu");
  menuButton?.focus();
});

window.addEventListener("resize", () => {
  if (window.matchMedia("(min-width: 901px)").matches && header?.classList.contains("open")) {
    header.classList.remove("open");
    menuButton?.setAttribute("aria-expanded", "false");
    menuButton?.setAttribute("aria-label", "Open menu");
  }
});

document.querySelectorAll(".site-header__link").forEach((link) => {
  link.addEventListener("click", () => {
    header.classList.remove("open");
    menuButton?.setAttribute("aria-expanded", "false");
  });
});

// Keep the stacked service cards and their navigation synchronized with scrolling.
const showcase = document.querySelector(".stacked-showcase");
const stackCards = Array.from(document.querySelectorAll("[data-stack-card]"));
const stackNavLinks = Array.from(document.querySelectorAll(".stacked-showcase__nav a"));
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let stackFramePending = false;

function updateStackedShowcase() {
  stackFramePending = false;
  if (!showcase || stackCards.length === 0) return;

  const viewportHeight = window.innerHeight;
  const isMobile = window.matchMedia("(max-width: 700px)").matches;
  const stickyTop = Math.min(104, Math.max(76, viewportHeight * 0.11));
  let activeIndex = 0;

  stackCards.forEach((card, index) => {
    const cardTop = card.getBoundingClientRect().top;
    if (cardTop <= stickyTop + 2) activeIndex = index;

    if (isMobile || reduceMotion.matches || index === stackCards.length - 1) {
      card.style.removeProperty("--stack-scale");
      card.style.removeProperty("--stack-shift");
      return;
    }

    const nextCardTop = stackCards[index + 1].getBoundingClientRect().top;
    const transitionDistance = Math.max(1, viewportHeight - stickyTop);
    const progress = Math.min(1, Math.max(0, (viewportHeight - nextCardTop) / transitionDistance));
    card.style.setProperty("--stack-scale", String(1 - progress * 0.065));
    card.style.setProperty("--stack-shift", `${-progress * 24}px`);
  });

  // The final sticky card may stop above the sticky line when its section ends.
  if (showcase.getBoundingClientRect().bottom <= viewportHeight + 1) {
    activeIndex = stackCards.length - 1;
  }

  stackNavLinks.forEach((link, index) => {
    if (index === activeIndex) {
      link.setAttribute("aria-current", "true");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function requestStackUpdate() {
  if (stackFramePending) return;
  stackFramePending = true;
  window.requestAnimationFrame(updateStackedShowcase);
}

window.addEventListener("scroll", requestStackUpdate, { passive: true });
window.addEventListener("resize", requestStackUpdate);
reduceMotion.addEventListener?.("change", requestStackUpdate);
stackNavLinks.forEach((link) => link.addEventListener("click", requestStackUpdate));
requestStackUpdate();

// Keep the priorities accordion exclusive and expose its state to assistive technology.
const priorityAccordionItems = Array.from(
  document.querySelectorAll(".priority-accordion__item")
);

priorityAccordionItems.forEach((item) => {
  const trigger = item.querySelector(".priority-accordion__trigger");
  const panel = item.querySelector(".priority-accordion__panel");

  trigger.addEventListener("click", () => {
    const shouldOpen = trigger.getAttribute("aria-expanded") !== "true";

    priorityAccordionItems.forEach((accordionItem) => {
      const accordionTrigger = accordionItem.querySelector(".priority-accordion__trigger");
      const accordionPanel = accordionItem.querySelector(".priority-accordion__panel");
      const isOpen = accordionItem === item && shouldOpen;

      accordionItem.classList.toggle("is-open", isOpen);
      accordionTrigger.setAttribute("aria-expanded", String(isOpen));
      accordionPanel.setAttribute("aria-hidden", String(!isOpen));
    });
  });
});

const currentYear = document.querySelector("[data-current-year]");
if (currentYear) {
  currentYear.textContent = String(new Date().getFullYear());
}

const expertiseFlow = document.querySelector(".expertise-flow");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
if (expertiseFlow && "IntersectionObserver" in window && !prefersReducedMotion.matches) {
  const revealElements = Array.from(
    expertiseFlow.querySelectorAll(".expertise-flow__reveal")
  );
  expertiseFlow.classList.add("expertise-flow--reveal-ready");

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  revealElements.forEach((element) => revealObserver.observe(element));
}

const expertiseShowcase = expertiseFlow?.querySelector(".expertise-flow__showcase");
const expertisePanel = expertiseShowcase?.querySelector(".expertise-flow__panel");
if (expertiseShowcase && expertisePanel && !prefersReducedMotion.matches) {
  let showcaseFramePending = false;

  function updateExpertisePanel() {
    showcaseFramePending = false;
    const isDesktop = window.matchMedia("(min-width: 1025px)").matches;
    expertiseFlow.classList.toggle("expertise-flow--scroll-ready", isDesktop);
    if (!isDesktop) return;

    const scrollDistance = Math.max(1, expertiseShowcase.offsetHeight - window.innerHeight);
    const progress = Math.min(
      1,
      Math.max(0, -expertiseShowcase.getBoundingClientRect().top / scrollDistance)
    );

    expertisePanel.style.setProperty("--expertise-panel-width", `${52 + progress * 48}%`);
    expertisePanel.style.setProperty("--expertise-panel-height", `${78 + progress * 22}vh`);
    expertisePanel.style.setProperty("--expertise-panel-radius", `${28 * (1 - progress)}px`);
  }

  function requestExpertisePanelUpdate() {
    if (showcaseFramePending) return;
    showcaseFramePending = true;
    window.requestAnimationFrame(updateExpertisePanel);
  }

  window.addEventListener("scroll", requestExpertisePanelUpdate, { passive: true });
  window.addEventListener("resize", requestExpertisePanelUpdate);
  requestExpertisePanelUpdate();
}

const contactDialog = document.querySelector("#contact-dialog");
const contactEnquiryForm = document.querySelector("#contact-enquiry-form");
const contactDialogStatus = document.querySelector(".contact-dialog__status");

if (contactEnquiryForm && contactDialogStatus) {
  contactEnquiryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!contactEnquiryForm.reportValidity()) return;

    const formData = new FormData(contactEnquiryForm);
    const name = String(formData.get("name") || "");
    const email = String(formData.get("email") || "");
    const interest = String(formData.get("interest") || "");
    const details = String(formData.get("details") || "");
    const subject = `Website enquiry: ${interest}`;
    const body = [
      `Your name: ${name}`,
      `Work email: ${email}`,
      `Area of interest: ${interest}`,
      "",
      "Requirement details:",
      details || "(not provided)",
    ].join("\n");

    contactDialogStatus.textContent =
      "Your email app should open with your enquiry. If it does not, email info@aureviacs.com.";
    window.location.href = `mailto:info@aureviacs.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}

if (contactDialog) {
  const contactDialogTriggers = Array.from(
    document.querySelectorAll("[data-contact-dialog-open]")
  );
  const contactDialogClose = document.querySelector("[data-contact-dialog-close]");

  if (contactDialogTriggers.length === 0 || !contactDialogClose || !contactEnquiryForm || !contactDialogStatus) {
    throw new Error("The contact dialog is missing a required control.");
  }

  contactDialogTriggers.forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      contactDialog.showModal();
    });
  });

  contactDialogClose.addEventListener("click", () => {
    contactDialog.close();
  });

  contactDialog.addEventListener("click", (event) => {
    if (event.target === contactDialog) contactDialog.close();
  });

  contactDialog.addEventListener("close", () => {
    if (window.location.hash === "#contact-dialog") {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}#contact`
      );
    }
  });

  if (window.location.hash === "#contact-dialog") {
    contactDialog.showModal();
  }
}
