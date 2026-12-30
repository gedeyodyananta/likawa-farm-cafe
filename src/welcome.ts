import gsap from "gsap";
import { timing } from "./motion";

// This module runs once on the initial document, never on Astro swaps.
const root = document.documentElement;
const leaf = document.querySelector<HTMLElement>(".flyleaf");
if (leaf && root.dataset.entry === "welcome") {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const guard = new AbortController();
  const options = { signal: guard.signal, passive: true };
  let context: gsap.Context | undefined;
  function finish() {
    if (guard.signal.aborted) return;
    guard.abort();
    delete root.dataset.entry;
    context?.revert();
  }
  for (const event of ["pointerdown", "keydown", "scroll", "pagehide"])
    window.addEventListener(event, finish, options);
  document.addEventListener("visibilitychange", finish, options);
  document.addEventListener("astro:before-preparation", finish, options);
  reduced.addEventListener("change", finish, options);
  if (reduced.matches || document.hidden || scrollY) finish();
  else {
    context = gsap.context(() => {
      const rim = leaf.querySelector("circle")!;
      const ridge = leaf.querySelector("path")!;
      for (const stroke of [rim, ridge]) {
        const length = stroke.getTotalLength();
        gsap.set(stroke, { strokeDasharray: length, strokeDashoffset: length });
      }
      gsap.set(".book-mark svg,.bookplate span", { visibility: "visible" });
      const photo = document.querySelector(".hero .slide.active img");
      const mobile = matchMedia("(max-width:760px)").matches;
      const turn = 1.0;
      const page = timing.panel + timing.state;
      const settle = "sine.out";
      const open = gsap.timeline({
        onComplete: finish,
        defaults: { ease: "power2.out" },
      });
      open
        .to(
          rim,
          { strokeDashoffset: 0, duration: page, ease: "power2.inOut" },
          0,
        )
        .to(
          ridge,
          { strokeDashoffset: 0, duration: 0.54, ease: "power1.inOut" },
          0.12,
        )
        .from(".bookplate span", { y: 9, opacity: 0, duration: 0.5 }, 0.29)
        .from(
          ".bookplate i",
          { clipPath: "inset(0 100% 0 0)", duration: 0.49 },
          0.45,
        )
        .to(
          ".bookplate",
          {
            x: mobile ? -22 : -36,
            opacity: 0,
            duration: timing.state,
            ease: "power1.in",
          },
          turn - 0.04,
        )
        .to(
          ".leaf-paper",
          { xPercent: -101, duration: page, ease: "power2.inOut" },
          turn,
        )
        .to(
          ".leaf-edge",
          { xPercent: -101, duration: page, ease: "power2.inOut" },
          turn + 0.065,
        )
        // The paper has its own endpoint while the hero continues underneath.
        .addLabel("paperClear", ">")
        .set(leaf, { display: "none" }, "paperClear")
        .from(
          photo,
          {
            scale: 1.035,
            transformOrigin: "58% 54%",
            duration: page + 0.08,
            ease: settle,
          },
          "paperClear-=0.45",
        );

      // Keep the original heading intact. Move one mask down the natural
      // lines, easing at each baseline without inserting line wrappers.
      const title = document.querySelector<HTMLElement>(".hero .intro h1")!;
      const lineEase = gsap.parseEase(settle);
      let lines = 1;
      const header = matchMedia("(max-width: 1000px)").matches
        ? [".header-left", ".site-header .brand"]
        : [".site-header .direct", ".site-header .brand", ".header-left"];
      const details = mobile
        ? [".hero .views", ".hero .intro .button", ".hero .when"]
        : [".hero .intro .button", ".hero .views", ".hero .when"];
      // Suspend the link's press transition while GSAP owns its opacity.
      gsap.set(".site-header .brand", { transition: "none" });
      // Register the initial mask separately so even an early skip reverts it.
      gsap.set(title, { clipPath: "inset(0% -4% 100% -4%)", y: 7 });
      open
        .from(
          header,
          { y: -6, opacity: 0.35, stagger: 0.08, duration: 0.5, ease: settle },
          "paperClear-=0.40",
        )
        .to(
          title,
          {
            clipPath: "inset(0% -4% 0% -4%)",
            y: 0,
            duration: 0.54,
            onStart: () => {
              const height = parseFloat(getComputedStyle(title).lineHeight);
              lines = Math.max(1, Math.round(title.offsetHeight / height));
            },
            ease: (progress: number) => {
              const position = progress * lines;
              const line = Math.floor(position);
              return (line + lineEase(position - line)) / lines;
            },
          },
          mobile ? "paperClear-=0.15" : "paperClear-=0.19",
        )
        .from(
          ".hero .intro p",
          { y: 6, opacity: 0, duration: 0.46, ease: settle },
          mobile ? "paperClear" : "paperClear-=0.04",
        )
        .from(
          details,
          {
            y: 5,
            opacity: 0,
            stagger: 0.07,
            duration: timing.panel,
            ease: settle,
          },
          "paperClear+=0.045",
        );
    });
    document.dispatchEvent(new Event("likawa:opening"));
  }
}
