export const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const controlSelector = "button, a[href], summary, .drop-zone, .import-button";
const iconSelector = "[data-motion-icon]";
const textSelector = [
  "h1", "h2", "h3", "h4", "p", "summary", "button", "label:not(.drop-zone, .import-button)",
  "input:not([type=file], [type=checkbox])", "textarea", "select", "pre", "th", "td",
  ".brand-name", ".eyebrow", ".masthead-utility > span", ".section-nav a", ".hero-action",
  ".privacy-banner strong", ".drop-zone strong", ".drop-zone small", ".file-meta > *",
  ".field-hint", ".status-line", ".action-status", ".message", ".panel-kicker", ".muted-label",
  ".score-ring > div", ".breakdown-row", ".confidence-chip", ".count-chip", ".skill-chip",
  ".gap-note", ".stat-card > span", ".stat-card > strong", ".footer > span"
].join(", ");

export function initInterfaceMotion(sectionSelector) {
  if (typeof Element.prototype.animate !== "function") return;
  const clickAnimations = new WeakMap();

  function press(element, scale, duration) {
    clickAnimations.get(element)?.cancel();
    const animation = element.animate([
      { scale: 1 },
      { scale, offset: 0.35 },
      { scale: 1 }
    ], { duration, easing: "ease-out" });
    clickAnimations.set(element, animation);
  }

  document.addEventListener("click", event => {
    const target = event.target;
    if (reducedMotion.matches || !(target instanceof Element) || target.closest("textarea, select, input:not([type=file])")) return;
    const control = target.closest(controlSelector);
    if (control?.matches(":disabled, [aria-disabled=true]")) return;
    if (control) press(control, 0.95, 240);
    const section = target.closest(`${sectionSelector}, main section`);
    if (section && section !== control) press(section, 0.992, 320);
  }, { capture: true });

  if (!("IntersectionObserver" in window)) return;
  const revealSelector = `${sectionSelector}, ${textSelector}, ${iconSelector}`;
  const observer = new IntersectionObserver(entries => {
    let textIndex = 0;
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (reducedMotion.matches || target.matches(":focus-within")) continue;
      if (document.documentElement.dataset.scrollMotion === "on" && target.hasAttribute("data-scroll-reveal")) continue;
      const easing = "cubic-bezier(.2,.75,.25,1)";

      if (target.matches(iconSelector)) {
        target.animate([
          { opacity: 0.62, scale: 0.78, rotate: "-12deg" },
          { opacity: 1, scale: 1.09, rotate: "5deg", offset: 0.62 },
          { opacity: 1, scale: 1, rotate: "0deg" }
        ], { duration: 580, easing });
      } else if (target.matches(textSelector)) {
        const delay = Math.min(textIndex, 8) * 14;
        textIndex += 1;
        target.animate([
          { opacity: 0.66, translate: "0 7px" },
          { opacity: 1, translate: "0 0" }
        ], { duration: 420, delay, easing, fill: "backwards" });
      } else {
        target.animate([
          { opacity: 0.8, translate: "0 12px" },
          { opacity: 1, translate: "0 0" }
        ], { duration: 460, easing });
      }
    }
  }, { threshold: 0.12 });

  document.querySelectorAll(revealSelector).forEach(element => observer.observe(element));

  new MutationObserver(records => {
    for (const { addedNodes, removedNodes } of records) {
      for (const node of addedNodes) {
        if (!(node instanceof Element) || !node.isConnected) continue;
        if (node.matches(revealSelector)) observer.observe(node);
        node.querySelectorAll(revealSelector).forEach(element => observer.observe(element));
      }
      for (const node of removedNodes) {
        if (!(node instanceof Element) || node.isConnected) continue;
        observer.unobserve(node);
        node.querySelectorAll(revealSelector).forEach(element => observer.unobserve(element));
      }
    }
  }).observe(document.body, { childList: true, subtree: true });
}
