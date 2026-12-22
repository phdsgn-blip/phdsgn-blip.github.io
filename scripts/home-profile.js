const profile = document.querySelector(".home-profile");

if (profile) {
  const desktop = matchMedia("(min-width: 1100px)");
  const intro = profile.querySelector(".profile-intro");
  const introduction = profile.querySelector(".profile-specialization");
  const position = profile.querySelector(".profile-position");
  const contact = profile.querySelector(".profile-contact");
  const main = profile.querySelector(".profile-main");
  const header = document.querySelector(".site-header");

  // The profile fills the visible space beneath the part of the header
  // still on screen, then fills the viewport once the header scrolls away.
  let viewportFrame = 0;
  const updateAvailableHeight = () => {
    viewportFrame = 0;
    if (!desktop.matches || !header) {
      profile.style.removeProperty("--visible-header-height");
      return;
    }
    const bounds = header.getBoundingClientRect();
    const visible = Math.max(0, Math.min(bounds.height, bounds.bottom));
    const value = `${visible}px`;
    if (profile.style.getPropertyValue("--visible-header-height") !== value) {
      profile.style.setProperty("--visible-header-height", value);
    }
  };

  const scheduleAvailableHeight = () => {
    if (!viewportFrame) viewportFrame = requestAnimationFrame(updateAvailableHeight);
  };

  // Preserve the artwork's aspect ratio while reducing the portrait only
  // after the flexible space above the introduction has been exhausted.
  const resizePortrait = () => {
    if (!desktop.matches) {
      profile.style.removeProperty("--portrait-height");
      return;
    }

    const styles = getComputedStyle(intro);
    const spacing = parseFloat(styles.paddingTop) + parseFloat(styles.paddingBottom)
      + parseFloat(styles.borderBottomWidth) + parseFloat(styles.rowGap);
    const innerWidth = intro.clientWidth - parseFloat(styles.paddingLeft) - parseFloat(styles.paddingRight);
    const available = profile.clientHeight - position.offsetHeight - contact.offsetHeight
      - introduction.offsetHeight - spacing;
    const height = Math.max(120, Math.min(innerWidth / 1.68, available));
    profile.style.setProperty("--portrait-height", `${height}px`);
  };

  const resize = new ResizeObserver(resizePortrait);
  for (const element of [profile, main, introduction, position, contact]) resize.observe(element);
  if (header) {
    const headerResize = new ResizeObserver(scheduleAvailableHeight);
    headerResize.observe(header);
  }
  window.addEventListener("scroll", scheduleAvailableHeight, { passive: true });
  window.addEventListener("resize", scheduleAvailableHeight, { passive: true });
  desktop.addEventListener("change", () => {
    updateAvailableHeight();
    resizePortrait();
  });
  document.fonts.ready.then(() => {
    updateAvailableHeight();
    resizePortrait();
  });
  updateAvailableHeight();
  resizePortrait();
}
