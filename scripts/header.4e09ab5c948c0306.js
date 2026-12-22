const header = document.querySelector(".site-header");
const toggle = header?.querySelector(".menu-toggle");
const compact = matchMedia("(max-width: 768px)");

if (header && toggle) {
  const setOpen = (open, restoreFocus = false) => {
    header.dataset.menuOpen = String(open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? toggle.dataset.closeLabel : toggle.dataset.openLabel);
    if (restoreFocus) toggle.focus();
  };

  setOpen(false);
  header.dataset.menuReady = "true";

  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false, true);
    }
  });

  document.addEventListener("pointerdown", event => {
    if (toggle.getAttribute("aria-expanded") === "true" && !header.contains(event.target)) {
      setOpen(false);
    }
  });

  compact.addEventListener("change", () => setOpen(false));
}
