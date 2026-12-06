import { reducedMotion } from "./motion.js?v=1.4.0";

const clampProgress = value => Math.max(0, Math.min(1, value));
const ease = progress => progress * progress * (3 - 2 * progress);

function documentTop(element) {
  let top = 0;
  for (let node = element; node; node = node.offsetParent) top += node.offsetTop;
  return top;
}

export function initScrollStory() {
  const root = document.documentElement;
  const main = document.querySelector("main");
  const hero = document.querySelector(".hero");
  const pageTurn = document.querySelector("#pageTurn");
  const toggle = document.querySelector("#scrollMotionToggle");
  const sections = [...main.querySelectorAll("[data-scroll-reveal]")];
  const preferenceKey = "emax-scroll-motion";
  let wantsMotion = true;
  let active = false;
  let frame = null;

  try {
    wantsMotion = localStorage.getItem(preferenceKey) !== "off";
  } catch { /* Use the default when storage is unavailable. */ }

  function renderScroll() {
    frame = null;
    const height = window.innerHeight;
    const scroll = window.scrollY;
    const totalScroll = root.scrollHeight - height;
    const pageProgress = clampProgress(totalScroll > 0 ? scroll / totalScroll : 0);
    const foldProgress = ease(clampProgress((height * 0.86 - pageTurn.getBoundingClientRect().top) / (height * 0.61)));
    const heroProgress = ease(clampProgress((height * 0.82 - hero.getBoundingClientRect().bottom) / (height * 0.63)));
    const reveals = sections.map(section => ease(clampProgress((height * 0.94 + scroll - documentTop(section)) / (height * 0.31))));

    root.style.setProperty("--reading-progress", pageProgress.toFixed(4));
    hero.style.setProperty("--hero-exit", heroProgress.toFixed(4));
    pageTurn.style.setProperty("--fold-progress", foldProgress.toFixed(4));
    sections.forEach((section, index) => section.style.setProperty("--reveal", reveals[index].toFixed(4)));
  }

  function schedule() {
    if (active && frame === null) frame = requestAnimationFrame(renderScroll);
  }

  function applyPreference() {
    active = wantsMotion && !reducedMotion.matches;
    root.dataset.scrollMotion = active ? "on" : "off";
    pageTurn.hidden = !active;
    toggle.disabled = reducedMotion.matches;
    toggle.title = reducedMotion.matches ? "Reduced motion is enabled on this device" : "";
    toggle.setAttribute("aria-pressed", String(active));

    if (active) schedule();
    else if (frame !== null) {
      cancelAnimationFrame(frame);
      frame = null;
    }
  }

  toggle.addEventListener("click", () => {
    wantsMotion = !wantsMotion;
    try {
      localStorage.setItem(preferenceKey, wantsMotion ? "on" : "off");
    } catch { /* The control still works without storage. */ }
    applyPreference();
  });
  toggle.hidden = false;

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  reducedMotion.addEventListener("change", applyPreference);
  if ("ResizeObserver" in window) new ResizeObserver(schedule).observe(main);
  applyPreference();
}
