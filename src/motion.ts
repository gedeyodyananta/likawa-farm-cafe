import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const root = document.documentElement;
const curtain = document.querySelector<HTMLElement>(".curtain")!;
const veil = curtain.querySelector<HTMLElement>(".veil")!;
const skip = document.querySelector<HTMLButtonElement>("#skip-intro")!;
const replay = document.querySelector<HTMLButtonElement>("#replay");
const hero = document.querySelector<HTMLElement>(".hero");
const header = document.querySelector<HTMLElement>("header.site-header")!;
const back =
  (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming)
    ?.type === "back_forward";
let intro: gsap.core.Timeline | undefined;
let departure: gsap.core.Timeline | undefined;

// Accumulate small deltas, even when the browser sends one pixel per frame.
let lastY = scrollY,
  travel = 0;
function syncHeader() {
  const y = Math.max(0, Math.min(scrollY, root.scrollHeight - innerHeight));
  const delta = y - lastY;
  lastY = y;
  travel = (travel * delta < 0 ? 0 : travel) + delta;
  header.classList.toggle("header-scrolled", y > 40);
  if (y <= 80 || header.classList.contains("open") || travel <= -5)
    header.classList.remove("header-hidden");
  else if (travel >= 15) header.classList.add("header-hidden");
}
window.addEventListener("scroll", syncHeader, { passive: true });
syncHeader();

function clearCurtain() {
  const restore = curtain.contains(document.activeElement);
  delete root.dataset.scene;
  curtain.hidden = true;
  document.body.removeAttribute("aria-busy");
  gsap.set(veil, { clearProps: "transform" });
  if (restore)
    document.getElementById("toggle")?.focus({ preventScroll: true });
}

function welcome(tl: gsap.core.Timeline) {
  try {
    sessionStorage.likawaSeen = "1";
  } catch {}
  root.dataset.scene = "first";
  header.classList.remove("header-hidden");
  const crest = curtain.querySelector<HTMLElement>(".crest")!;
  const mark = header.querySelector(".brand img")!;
  gsap.set(crest, { clearProps: "transform" });
  const a = crest.getBoundingClientRect(),
    b = mark.getBoundingClientRect();
  const strokes = crest.querySelectorAll("path,circle");
  strokes.forEach((line) => line.setAttribute("pathLength", "1"));
  tl.fromTo(
    strokes,
    { strokeDasharray: "1 1", strokeDashoffset: 1 },
    { strokeDashoffset: 0, ease: "sine.inOut", duration: 0.62, stagger: 0.12 },
    0,
  )
    .fromTo(
      ".seal strong,.seal span",
      { autoAlpha: 0, y: 9 },
      { autoAlpha: 1, y: 0, duration: 0.44, stagger: 0.06 },
      0.27,
    )
    .fromTo(
      ".curtain-bars",
      { scaleY: 0.25, transformOrigin: "bottom" },
      { scaleY: 1, duration: 0.7 },
      0,
    )
    .fromTo(skip, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.18 }, 0)
    .to(
      ".seal strong,.seal span,#skip-intro",
      { autoAlpha: 0, y: 4, duration: 0.24 },
      0.94,
    )
    // The mark remains above the moving ridge until it exactly covers the nav image.
    .fromTo(
      crest,
      { x: 0, y: 0, scale: 1 },
      {
        x: b.left + b.width / 2 - a.left - a.width / 2,
        y: b.top + b.height / 2 - a.top - a.height / 2,
        scale: b.width / a.width,
        duration: innerWidth < 960 ? 0.93 : 1.04,
        ease: "sine.inOut",
      },
      0.99,
    )
    .fromTo(
      ".header-left",
      { opacity: 0, y: -7 },
      { opacity: 1, y: 0, duration: 0.45, clearProps: "transform,opacity" },
      1.51,
    );
}
function enter(first: boolean) {
  if (reduce.matches) {
    clearCurtain();
    return;
  }
  const covered = first || root.dataset.scene === "arrive";
  curtain.hidden = !covered;
  const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
  intro = tl;
  if (first) welcome(tl);
  const at = first ? 1.08 : 0;
  if (covered) {
    const duration = first ? 1.02 : 0.64;
    tl.fromTo(
      veil,
      { yPercent: 0 },
      { yPercent: 138, duration, ease: "sine.inOut" },
      at,
    )
      .fromTo(
        ".peaks path",
        { y: 0 },
        {
          y: 36,
          stagger: 0.035,
          duration: duration - 0.08,
          ease: "sine.inOut",
        },
        at,
      )
      .call(clearCurtain, [], at + duration);
  }
  if (hero && first) {
    tl.fromTo(
      ".slide.active img",
      { transformOrigin: "60% 45%", scale: 1.055 },
      { scale: 1, duration: 1.62, clearProps: "transform,transformOrigin" },
      1.18,
    )
      .fromTo(
        ".logotype span",
        { yPercent: 101 },
        { yPercent: 0, duration: 0.72, stagger: 0.035 },
        1.47,
      )
      .fromTo(
        ".intro em",
        { clipPath: "inset(0 100% 0 0)" },
        { clipPath: "inset(0 0% 0 0)", duration: 0.75, ease: "sine.inOut" },
        1.73,
      )
      .fromTo(
        ".hero-tagline,.hero-edge",
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.085 },
        1.97,
      );
  } else if (!location.hash && document.querySelector(".inside")) {
    tl.from(
      ".top h1,.top p",
      {
        y: 14,
        opacity: 0,
        duration: 0.5,
        stagger: 0.055,
        clearProps: "transform,opacity",
      },
      covered ? 0.19 : 0,
    ).from(
      ".inside figure",
      { opacity: 0, duration: 0.54, clearProps: "opacity" },
      covered ? 0.1 : 0,
    );
  }
}

root.dataset.started = "1";
if (back || performance.now() > 3500) clearCurtain();
else enter(root.dataset.scene === "first");
const end = () => intro?.progress(1);
skip.onclick = end;
replay?.addEventListener("click", () => {
  end();
  window.scrollTo({ top: 0, behavior: "instant" });
  syncHeader();
  enter(true);
  skip.focus({ preventScroll: true });
});
document.addEventListener("keydown", (event) => {
  if (curtain.hidden || departure) return;
  if (event.key === "Escape") end();
  if (event.key === "Tab") {
    if (
      root.dataset.scene === "first" &&
      !curtain.contains(document.activeElement)
    ) {
      event.preventDefault();
      skip.focus({ preventScroll: true });
    } else end();
  }
});
window.addEventListener(
  "scroll",
  () => {
    if (root.dataset.scene === "first" && scrollY > 8) end();
  },
  { passive: true },
);
window.addEventListener("resize", () => {
  if (root.dataset.scene === "first") end();
});
reduce.addEventListener("change", () => {
  if (reduce.matches) {
    end();
    departure?.progress(1);
  }
});
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    departure?.kill();
    departure = undefined;
    clearCurtain();
    ScrollTrigger.refresh();
    syncHeader();
  }
});

// Only a deliberate in-page jump should scroll smoothly. A hash on a new
// document or restored history entry must already be in place at first paint.
document.addEventListener("click", (e) => {
  const link = (e.target as Element)?.closest("a");
  if (
    !link ||
    e.defaultPrevented ||
    e.metaKey ||
    e.altKey ||
    e.ctrlKey ||
    e.shiftKey ||
    e.button ||
    link.target ||
    link.hasAttribute("download") ||
    reduce.matches ||
    link.origin !== location.origin
  )
    return;
  if (departure) {
    e.preventDefault();
    return;
  }
  if (link.pathname === location.pathname) {
    if (link.hash && !link.hreflang) {
      root.style.scrollBehavior = "smooth";
      requestAnimationFrame(() => root.style.removeProperty("scroll-behavior"));
    }
    return;
  }
  try {
    sessionStorage.likawaArrival = link.pathname;
  } catch {
    return;
  }
  e.preventDefault();
  end();
  document.body.setAttribute("aria-busy", "true");
  curtain.hidden = false;
  root.dataset.scene = "leave";
  departure = gsap
    .timeline({ onComplete: () => location.assign(link.href) })
    .fromTo(
      ".peaks path",
      { y: 36 },
      { y: 0, duration: 0.38, stagger: 0.035, ease: "sine.inOut" },
      0,
    )
    .fromTo(
      veil,
      { yPercent: 138 },
      { yPercent: 0, duration: 0.47, ease: "sine.inOut" },
      0,
    );
});

const mm = gsap.matchMedia();
mm.add("(prefers-reduced-motion: no-preference)", () => {
  if (hero) {
    // Move the view more slowly than the lettering as the table slips away.
    gsap
      .timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: 0.23,
        },
      })
      .to(".scenery", { yPercent: 19, scale: 1.09, duration: 1 }, 0)
      .to(".intro", { yPercent: 12, opacity: 0, duration: 0.53 }, 0.15)
      .to(
        ".scroll-track,.scroll-label,.views",
        { opacity: 0, duration: 0.12 },
        0,
      );

    // The opening in the trees grows into the full terrace.
    gsap
      .timeline({
        scrollTrigger: {
          trigger: ".outlook",
          start: "top 94%",
          end: "center 54%",
          scrub: 0.32,
        },
      })
      .fromTo(
        ".outlook",
        { clipPath: "inset(0% 14% 0% 14% round 48% 48% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 0% 0% 0% 0%)",
          ease: "sine.inOut",
        },
        0,
      )
      .from(".terrace", { scale: 1.13, ease: "none" }, 0);
    gsap.from(".welcome-note em", {
      clipPath: "inset(0% 100% 0% 0%)",
      duration: 0.9,
      ease: "sine.inOut",
      scrollTrigger: { trigger: ".welcome-note", start: "top 85%", once: true },
    });
    // Keep complete sentences legible before they reach the middle.
    gsap.utils.toArray<HTMLElement>("[data-ink-words]").forEach((block) => {
      const words = block.querySelectorAll<HTMLElement>(".ink-word");
      if (!words.length) return;
      gsap.fromTo(
        words,
        { opacity: 0.65 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: {
            trigger: block,
            start: "top 94%",
            end: "bottom 67%",
            scrub: 0.24,
          },
        },
      );
    });

    // Menu preview plate subtly rotates & lifts with scroll
    gsap.fromTo(
      ".kitchen .crop",
      { y: 28, rotate: -12, scale: 0.95 },
      {
        y: 0,
        rotate: 0,
        scale: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".kitchen .plate",
          start: "top bottom",
          end: "center 55%",
          scrub: 0.27,
        },
      },
    );

    // Coffee sprig SVG draws progressively tied to scroll
    const ink = document.querySelectorAll<SVGGeometryElement>(
      ".twig path, .twig ellipse",
    );
    if (ink.length) {
      ink.forEach((line) => line.setAttribute("pathLength", "1"));
      gsap.fromTo(
        ink,
        { strokeDasharray: "1 1", strokeDashoffset: 1 },
        {
          strokeDashoffset: 0,
          stagger: 0.06,
          ease: "none",
          scrollTrigger: {
            trigger: ".twig",
            start: "top 96%",
            end: "bottom 68%",
            scrub: 0.27,
          },
        },
      );
    }

    // Inner photo parallax inside double-framed coffee cherry window
    gsap.fromTo(
      ".grove",
      { yPercent: -14, scale: 1.015 },
      {
        yPercent: -1,
        scale: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".story-frame",
          start: "top bottom",
          end: "bottom top",
          scrub: 0.24,
        },
      },
    );

    gsap.from(".gallery-head .split-left,.gallery-head .split-right", {
      xPercent: (i) => (i === 0 ? -5 : 5),
      ease: "none",
      scrollTrigger: {
        trigger: ".gallery-head",
        start: "top 98%",
        end: "bottom 72%",
        scrub: 0.24,
      },
    });
  }
  if (document.querySelector(".story,.visiting")) {
    gsap.fromTo(
      ".inside figure>img",
      { scale: 1.09, yPercent: -3 },
      {
        scale: 1.09,
        yPercent: 3,
        ease: "none",
        scrollTrigger: {
          trigger: ".inside",
          start: "top top",
          end: "bottom top",
          scrub: 0.35,
        },
      },
    );
  }
  // Footer depth counter-parallax
  const ending = gsap.timeline({
    scrollTrigger: {
      trigger: ".closing",
      start: "top bottom",
      end: "bottom bottom",
      scrub: 0.24,
    },
  });
  ending
    .fromTo(
      ".evening",
      { scale: 1.105, yPercent: -4 },
      { scale: 1, yPercent: 0, duration: 1, ease: "none" },
      0,
    )
    .fromTo(".closing-panel", { y: 16 }, { y: 0, duration: 0.7 }, 0.05)
    .fromTo(
      ".contours",
      { yPercent: 40, opacity: 0.15 },
      { yPercent: 0, opacity: 0.48, duration: 0.8 },
      0.12,
    )
    .fromTo(
      ".signoff",
      { y: 10, opacity: 0.7 },
      { y: 0, opacity: 1, duration: 0.6 },
      0.35,
    );
});

// Keep a still interval across the whole inspection area.
mm.add(
  {
    mobile: "(max-width:959px)",
    desktop: "(min-width:960px)",
    reduce: "(prefers-reduced-motion:reduce)",
  },
  (ctx) => {
    if (!hero || ctx.conditions?.reduce) return;
    const mobile = ctx.conditions?.mobile;
    gsap.from(".gallery-card", {
      y: (i) => (mobile ? (i % 2 ? -14 : 18) : [38, 18, 18, 38][i]),
      rotation: (i) => (mobile ? 0 : [-5, -2, 2, 5][i]),
      ease: "sine.out",
      scrollTrigger: {
        trigger: ".strip",
        start: "top bottom",
        end: "top 50%",
        scrub: 0.2,
      },
    });
  },
);
