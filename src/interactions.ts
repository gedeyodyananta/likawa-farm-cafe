import "./welcome";
import { mountDialogs } from "./dialogs";
import { mountMotion, timing } from "./motion";
import gsap from "gsap";
function mount(signal: AbortSignal) {
  mountDialogs(signal);
  mountMotion(signal);
  const toggle = document.querySelector<HTMLButtonElement>("#toggle")!;
  const header = document.querySelector("header")!;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const panel = header.querySelector("nav")!;
  let drawerOrigin: { width: number; top: number } | undefined;
  const directory = panel.querySelector(".directory")!;
  const drawer = gsap
    .timeline({ paused: true, onReverseComplete: resetDrawer })
    .fromTo(
      panel,
      { "--leaf": "100%" },
      {
        "--leaf": "0%",
        duration: timing.panel,
        ease: "power2.inOut",
        immediateRender: false,
      },
    )
    .fromTo(
      directory,
      { x: 16 },
      {
        x: 0,
        duration: timing.panel,
        ease: "power3.out",
        immediateRender: false,
      },
      0,
    )
    .fromTo(
      ".nav-landscape",
      { y: 22 },
      {
        y: 0,
        duration: timing.panel,
        ease: "power3.out",
        immediateRender: false,
      },
      0,
    );
  let closed: (() => void) | undefined;
  function resetDrawer() {
    closed?.();
    closed = undefined;
    header.classList.remove("open");
    document
      .querySelectorAll<HTMLElement>("body > main,body > section,body > footer")
      .forEach((el) => (el.inert = false));
    // Rotating a phone can move the underlying document even while it is locked.
    // Keep browser anchoring if the visitor stays at a different layout width.
    if (drawerOrigin?.width === innerWidth && drawerOrigin.top !== scrollY) {
      window.scrollTo({ top: drawerOrigin.top, behavior: "instant" });
    }
    drawerOrigin = undefined;
    header.dispatchEvent(new Event("drawerclosed"));
    panel.inert = false;
    gsap.set([panel, directory, ".nav-landscape"], {
      clearProps: "--leaf,opacity,transform",
    });
  }
  function expanded() {
    return toggle.getAttribute("aria-expanded") === "true";
  }
  function expand(open: boolean, instant = false) {
    if (open === expanded() && !instant) return;
    toggle.setAttribute("aria-expanded", String(open));
    if (open) {
      closed?.();
      closed = undefined;
      drawerOrigin ??= { width: innerWidth, top: scrollY };
      header.classList.remove("header-hidden");
      header.classList.add("open");
      document
        .querySelectorAll<HTMLElement>(
          "body > main,body > section,body > footer",
        )
        .forEach((el) => (el.inert = true));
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
      drawer.timeScale(1.3).reverse();
    }
  }
  matchMedia("(min-width:1001px)").addEventListener(
    "change",
    (e) => {
      if (e.matches && expanded()) expand(false, true);
    },
    { signal },
  );
  toggle.addEventListener("click", () => expand(!expanded()), { signal });
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape" && expanded()) {
        expand(false);
        toggle.focus({ preventScroll: true });
      }
    },
    { signal },
  );
  for (const type of ["click", "focusin"])
    document.addEventListener(
      type,
      (e) => {
        if (!header.contains(e.target as Node)) expand(false);
      },
      { signal },
    );
  window.addEventListener(
    "pageshow",
    (event) => {
      if (event.persisted) expand(false, true);
    },
    { signal },
  );
  window.addEventListener(
    "pagehide",
    () => {
      if (header.classList.contains("open")) expand(false, true);
    },
    { signal },
  );
  reduce.addEventListener(
    "change",
    () => {
      if (reduce.matches) expand(false, true);
    },
    { signal },
  );
  header.addEventListener(
    "click",
    (e) => {
      const a = (e.target as Element).closest("a");
      if (a?.pathname === location.pathname && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        if (a.hreflang) return;
        if (expanded()) expand(false, true);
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
    },
    { signal },
  );
  signal.addEventListener(
    "abort",
    () => {
      drawer.revert();
      closed?.();
    },
    { once: true },
  );
  document.addEventListener(
    "astro:before-preparation",
    (event) => {
      const load = event.loader;
      const closing = header.classList.contains("open")
        ? new Promise<void>((resolve) => {
            closed?.();
            closed = resolve;
            expand(false);
          })
        : Promise.resolve();
      event.loader = async () => {
        await Promise.all([
          closing,
          load().then(async () => {
            if (event.signal.aborted || !event.newDocument) return;
            const lead =
              event.newDocument.querySelector<HTMLLinkElement>(
                'link[as="image"]',
              );
            if (!lead) return;
            const img = new Image();
            img.sizes = lead.getAttribute("imagesizes") || "100vw";
            img.srcset = lead.getAttribute("imagesrcset") || "";
            const dish =
              event.to.hash &&
              Array.from(event.newDocument.querySelectorAll(".list section"))
                .find((section) => "#" + section.id === event.to.hash)
                ?.querySelector<HTMLAnchorElement>(".dish");
            img.src = dish ? dish.href : lead.href;
            // Don't hold navigation indefinitely on a stalled image.
            await Promise.race([
              img.decode().catch(() => {}),
              new Promise((resolve) => setTimeout(resolve, 900)),
            ]);
          }),
        ]);
      };
    },
    { signal },
  );
  // Reveal a view from the same point on the horizon, on demand.
  const views = Array.from(
    document.querySelectorAll<HTMLButtonElement>("[data-view]"),
  );
  const slides = Array.from(document.querySelectorAll<HTMLElement>(".slide"));
  if (views.length) {
    let active = 0,
      requested = 0;
    let wipe: gsap.core.Tween | undefined;
    signal.addEventListener("abort", () => wipe?.kill(), { once: true });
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
      if (signal.aborted || i !== requested || i === active) return;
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
        { clipPath: "inset(0 100% 0 0)" },
        {
          clipPath: "inset(0 0% 0 0)",
          ease: "power2.inOut",
          duration: timing.panel,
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
    document.addEventListener(
      "touchcancel",
      () => {
        start = undefined;
      },
      { signal, passive: true },
    );
    document.addEventListener(
      "touchstart",
      (e) => {
        // During the snapshot swap Chromium can retarget the first touch to html.
        const target = e.target as Element;
        const point = e.touches[0];
        const bounds = hero.getBoundingClientRect();
        const onHero =
          hero.contains(target) ||
          (target === document.documentElement &&
            document.documentElement.hasAttribute("data-astro-transition") &&
            point.clientY >= bounds.top &&
            point.clientY <= bounds.bottom &&
            point.clientX >= bounds.left &&
            point.clientX <= bounds.right);
        start =
          onHero && e.touches.length === 1 && !target.closest("a,button")
            ? e.touches[0]
            : undefined;
      },
      { passive: true, signal },
    );
    document.addEventListener(
      "touchend",
      (e) => {
        if (!start) return;
        const dx = start.clientX - e.changedTouches[0].clientX;
        const dy = start.clientY - e.changedTouches[0].clientY;
        start = undefined;
        if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy))
          visit((requested + views.length + Math.sign(dx)) % views.length);
      },
      { passive: true, signal },
    );
    reduce.addEventListener(
      "change",
      () => {
        if (reduce.matches) wipe?.progress(1);
      },
      { signal },
    );
  }
  for (const a of header.querySelectorAll<HTMLAnchorElement>(".languages a"))
    a.addEventListener(
      "click",
      () => {
        a.hash = location.hash;
      },
      { signal },
    );
}
let controller: AbortController;
function start() {
  controller?.abort();
  controller = new AbortController();
  mount(controller.signal);
}
start();
document.addEventListener("astro:before-swap", () => controller.abort());
document.addEventListener("astro:after-swap", start);
