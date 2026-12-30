const root = document.documentElement;
const style = getComputedStyle(root);
// CSS optimization can convert milliseconds to fractional seconds.
function seconds(name: string) {
  const value = style.getPropertyValue("--" + name).trim();
  return parseFloat(value) / (value.endsWith("ms") ? 1000 : 1);
}
export const timing = {
  feedback: seconds("feedback"),
  state: seconds("state"),
  panel: seconds("panel"),
};
export function mountMotion(signal: AbortSignal) {
  const header = document.querySelector<HTMLElement>("header.site-header")!;
  const tabs = document.querySelector(".menubook .tabs");
  const position = () =>
    Math.max(0, Math.min(scrollY, root.scrollHeight - innerHeight));
  function resetHeader() {
    lastY = position();
    travel = 0;
    header.classList.toggle("header-scrolled", lastY > 40);
    header.classList.remove("header-hidden");
  }
  // Accumulate small deltas, even when the browser sends one pixel per frame.
  let lastY = 0,
    travel = 0;
  function syncHeader() {
    // Anchor travel can change direction several times during rapid taps.
    // Rebase every frame instead of feeding those deltas into smart-hide.
    if (
      tabs?.matches(".following, .restoring") ||
      header.classList.contains("open") ||
      header.matches(":has(:focus-visible)")
    ) {
      resetHeader();
      return;
    }
    const y = position();
    const delta = y - lastY;
    lastY = y;
    if (!delta) return;
    travel = (travel * delta < 0 ? 0 : travel) + delta;
    header.classList.toggle("header-scrolled", y > 40);
    if (y <= 80 || travel <= -5) header.classList.remove("header-hidden");
    else if (travel >= 15) header.classList.add("header-hidden");
  }
  header.addEventListener("drawerclosed", resetHeader, { signal });
  header.addEventListener("focusin", resetHeader, { signal });
  tabs?.addEventListener("click", resetHeader, { signal });
  for (const event of ["pageshow", "popstate", "hashchange"])
    window.addEventListener(event, resetHeader, { signal });
  window.addEventListener("scroll", syncHeader, { passive: true, signal });
  resetHeader();

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const easing = style.getPropertyValue("--ease").trim();
  for (const item of document.querySelectorAll("details")) {
    const summary = item.querySelector("summary")!;

    let running: Animation | undefined;
    let opening = false;
    function settle() {
      if (!running) return;
      running.onfinish = null;
      running.cancel();
      running = undefined;
      item.open = opening;
      item.classList.remove("folding");
    }
    summary.addEventListener(
      "click",
      (e) => {
        if (reduced.matches) return;
        e.preventDefault();
        opening = running ? !opening : !item.open;
        item.classList.add("folding");

        if (running) {
          running.reverse();
          return;
        }
        const start = item.getBoundingClientRect().height;
        item.open = opening;
        const end = item.getBoundingClientRect().height;
        item.open = true;
        running = item.animate(
          [
            { height: start + "px", "--reveal": opening ? 0 : 1 },
            { height: end + "px", "--reveal": opening ? 1 : 0 },
          ],
          { duration: timing.state * 1000, easing, fill: "both" },
        );
        running.onfinish = settle;
      },
      { signal },
    );
    signal.addEventListener("abort", settle, { once: true });
    reduced.addEventListener("change", settle, { signal });
    window.addEventListener("resize", settle, { signal });
  }
  const note = document.querySelector(".forest .note");
  if (
    note &&
    !reduced.matches &&
    note.getBoundingClientRect().top >= innerHeight
  ) {
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      if (!reduced.matches)
        note.animate(
          [
            { opacity: 0.65, transform: "translateY(8px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: timing.panel * 1000, easing },
        );
    });
    observer.observe(note);
    signal.addEventListener("abort", () => observer.disconnect());
  }
}
