const profile = document.querySelector(".home-profile");

if (profile) {
  const desktop = matchMedia("(min-width: 1100px)");
  const intro = profile.querySelector(".profile-intro");
  const introduction = profile.querySelector(".profile-specialization");
  const position = profile.querySelector(".profile-position");
  const contact = profile.querySelector(".profile-contact");
  const main = profile.querySelector(".profile-main");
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
  desktop.addEventListener("change", resizePortrait);
  document.fonts.ready.then(resizePortrait);
  resizePortrait();
}
