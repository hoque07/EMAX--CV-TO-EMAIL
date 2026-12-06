export const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const controlSelector = "button, a[href], summary, .drop-zone, .import-button";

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
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const section = entry.target;
      observer.unobserve(section);
      if (reducedMotion.matches || section.matches(":focus-within")) continue;
      section.animate([
        { opacity: 0.68, translate: "0 14px" },
        { opacity: 1, translate: "0 0" }
      ], { duration: 460, easing: "cubic-bezier(.2,.75,.25,1)" });
    }
  }, { threshold: 0.12 });

  document.querySelectorAll(sectionSelector).forEach(section => observer.observe(section));
}
