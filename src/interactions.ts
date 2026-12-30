import "./dialogs";
import gsap from "gsap";
const toggle = document.querySelector<HTMLButtonElement>("#toggle")!;
const header = document.querySelector("header")!;
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const panel = header.querySelector("nav")!;
let drawerOrigin: { width: number; top: number } | undefined;
const drawer = gsap
  .timeline({ paused: true, onReverseComplete: resetDrawer })
  .fromTo(
    panel,
    { clipPath: "inset(0 0 100% 0)" },
    {
      clipPath: "inset(0 0 0% 0)",
      duration: 0.42,
      ease: "power2.inOut",
      immediateRender: false,
    },
  )
  .fromTo(
    ".directory a",
    { opacity: 0, y: 15 },
    {
      opacity: 1,
      y: 0,
      duration: 0.29,
      stagger: 0.032,
      ease: "power2.out",
      immediateRender: false,
    },
    0.14,
  );
function resetDrawer() {
  header.classList.remove("open");
  // Rotating a phone can move the underlying document even while it is locked.
  // Keep browser anchoring if the visitor stays at a different layout width.
  if (drawerOrigin?.width === innerWidth && drawerOrigin.top !== scrollY) {
    window.scrollTo({ top: drawerOrigin.top, behavior: "instant" });
  }
  drawerOrigin = undefined;
  panel.inert = false;
  gsap.set([panel, ...panel.querySelectorAll("a")], {
    clearProps: "clipPath,opacity,transform",
  });
}
function expanded() {
  return toggle.getAttribute("aria-expanded") === "true";
}
function expand(open: boolean, instant = false) {
  if (open === expanded() && !instant) return;
  toggle.setAttribute("aria-expanded", String(open));
  if (open) {
    drawerOrigin ??= { width: innerWidth, top: scrollY };
    header.classList.remove("header-hidden");
    header.classList.add("open");
    panel.inert = false;
    panel.scrollTop = 0;
    panel.querySelector("a")?.focus({ preventScroll: true });
    if (!reduce.matches) {
      if (!drawer.progress()) drawer.seek(0.001);
      drawer.timeScale(1).play();
    }
  } else if (instant || reduce.matches || drawer.progress() === 0) {
    drawer.pause(0);
    resetDrawer();
  } else {
    panel.inert = true;
    drawer.timeScale(1.65).reverse();
  }
}
toggle.onclick = () => expand(!expanded());
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && expanded()) {
    expand(false);
    toggle.focus({ preventScroll: true });
  }
});
for (const type of ["click", "focusin"])
  document.addEventListener(type, (e) => {
    if (!header.contains(e.target as Node)) expand(false);
  });
window.addEventListener("pageshow", (event) => {
  if (event.persisted) expand(false, true);
});
window.addEventListener("pagehide", () => {
  if (header.classList.contains("open")) expand(false, true);
});
reduce.addEventListener("change", () => {
  if (reduce.matches) expand(false, true);
});
header.addEventListener("click", (e) => {
  const a = (e.target as Element).closest("a");
  if (a?.pathname === location.pathname && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    if (a.hreflang) return;
    expand(false, true);
    if (location.hash) {
      history.replaceState(
        history.state,
        "",
        location.pathname + location.search,
      );
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    }
    window.scrollTo({
      top: 0,
      behavior: reduce.matches ? "instant" : "smooth",
    });
    document.getElementById("main")?.focus({ preventScroll: true });
  }
});
const posters = header.querySelectorAll<HTMLImageElement>(".posters img");
header.querySelectorAll(".directory a").forEach((item, i) => {
  const select = () =>
    posters.forEach((img, j) =>
      img.classList.toggle("selected", j === i % posters.length),
    );
  item.addEventListener("focus", select);
  item.addEventListener("pointerenter", select);
});

// Reveal a view from the same point on the horizon, on demand.
const views = Array.from(
  document.querySelectorAll<HTMLButtonElement>("[data-view]"),
);
const slides = Array.from(document.querySelectorAll<HTMLElement>(".slide"));
if (views.length) {
  let active = 0,
    requested = 0;
  let wipe: gsap.core.Tween | undefined;
  async function visit(i: number) {
    requested = i;
    if (i === active) return;
    const target = slides[i];
    const image = target.querySelector("img")!;
    image.loading = "eager";
    try {
      await image.decode();
    } catch {
      return;
    }
    if (i !== requested || i === active) return;
    wipe?.progress(1);
    const previous = slides[active];
    previous.classList.remove("active");
    previous.setAttribute("aria-hidden", "true");
    target.classList.add("active");
    target.setAttribute("aria-hidden", "false");
    views[active].setAttribute("aria-pressed", "false");
    views[i].setAttribute("aria-pressed", "true");
    active = i;
    if (reduce.matches) return;
    previous.classList.add("behind");
    wipe = gsap.fromTo(
      target,
      { clipPath: "circle(0% at 64% 48%)" },
      {
        clipPath: "circle(120% at 64% 48%)",
        ease: "power2.inOut",
        duration: 0.95,
        onComplete: () => {
          previous.classList.remove("behind");
          target.style.removeProperty("clip-path");
        },
      },
    );
  }
  views.forEach((button, i) => {
    button.addEventListener("click", () => visit(i));
    button.addEventListener("keydown", (event) => {
      if (!["ArrowRight", "ArrowLeft"].includes(event.key)) return;
      event.preventDefault();
      const next =
        (i + (event.key === "ArrowRight" ? 1 : -1) + views.length) %
        views.length;
      views[next].focus({ preventScroll: true });
      visit(next);
    });
  });
  // A horizontal swipe changes the lookout. Vertical movement stays native.
  const hero = views[0].closest("section")!;
  let start: Touch | undefined;
  hero.addEventListener(
    "touchstart",
    (e) => {
      start =
        e.touches.length === 1 && !(e.target as Element).closest("a,button")
          ? e.touches[0]
          : undefined;
    },
    { passive: true },
  );
  hero.addEventListener(
    "touchend",
    (e) => {
      if (!start) return;
      const dx = start.clientX - e.changedTouches[0].clientX;
      const dy = start.clientY - e.changedTouches[0].clientY;
      start = undefined;
      if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy))
        visit((active + views.length + Math.sign(dx)) % views.length);
    },
    { passive: true },
  );
  reduce.addEventListener("change", () => {
    if (reduce.matches) wipe?.progress(1);
  });
}
document.querySelectorAll<HTMLAnchorElement>(".languages a").forEach(
  (a) =>
    (a.onclick = () => {
      a.hash = location.hash;
    }),
);

const categories = document.querySelectorAll<HTMLAnchorElement>(".tabs a");
function markCategory() {
  for (const link of categories) {
    if (link.hash === location.hash)
      link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
if (categories.length) {
  markCategory();
  window.addEventListener("hashchange", markCategory);
}
