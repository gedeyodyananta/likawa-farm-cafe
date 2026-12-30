import gsap from "gsap";
import { timing } from "./motion";

// The menu remains one scrollable document. Content swaps are instant and
// un-animated; only the active tab indicator and a single rAF scroll
// controller animate when switching categories.
export function mountCategories(
  bar: HTMLElement,
  plate: HTMLElement,
  signal: AbortSignal,
  select: (link: HTMLAnchorElement) => void,
) {
  const tabs = [...bar.querySelectorAll("a")];
  const sections = tabs.map((tab) =>
    document.getElementById(tab.hash.slice(1))!,
  );
  const first = sections.map((section) =>
    section.querySelector<HTMLAnchorElement>(".dish")!,
  );
  const crop = plate.querySelector<HTMLElement>(".crop")!;
  const photo = crop.querySelector("img")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const marker = document.createElement("span");
  marker.className = "category-rule";
  marker.setAttribute("aria-hidden", "true");
  bar.append(marker);

  const fromHash = () =>
    Math.max(
      0,
      tabs.findIndex((tab) => tab.hash === location.hash),
    );
  let active = fromHash();
  let selected = first[active];
  let scrollRaf = 0;
  let scrollGuard: AbortController | undefined;

  function targetScroll(index: number) {
    const section = sections[index];
    const padTop =
      parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) ||
      0;
    const marginTop =
      parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
    const max = Math.max(
      0,
      document.documentElement.scrollHeight - innerHeight,
    );
    const top =
      section.getBoundingClientRect().top + scrollY - padTop - marginTop;
    return Math.max(0, Math.min(max, Math.round(top)));
  }

  function cancelScroll() {
    if (scrollRaf) {
      cancelAnimationFrame(scrollRaf);
      scrollRaf = 0;
    }
    scrollGuard?.abort();
    scrollGuard = undefined;
    bar.classList.remove("following");
  }

  function smoothScrollTo(endY: number) {
    cancelScroll();
    const startY = scrollY;
    const delta = endY - startY;
    if (!delta) return;
    if (reduced.matches) {
      window.scrollTo({ top: endY, behavior: "instant" });
      return;
    }
    const duration = Math.min(
      450,
      Math.max(timing.state * 1000, Math.abs(delta) / 1.8),
    );
    const startTime = performance.now();
    bar.classList.add("following");

    const guard = new AbortController();
    scrollGuard = guard;
    for (const type of ["wheel", "touchmove"])
      window.addEventListener(type, cancelScroll, {
        passive: true,
        once: true,
        signal: guard.signal,
      });
    window.addEventListener(
      "keydown",
      (event) => {
        if (
          [
            "ArrowDown",
            "ArrowUp",
            "PageDown",
            "PageUp",
            "Home",
            "End",
            " ",
          ].includes(event.key)
        )
          cancelScroll();
      },
      { passive: true, signal: guard.signal },
    );

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - (1 - t) ** 3;
      window.scrollTo({ top: startY + delta * eased, behavior: "instant" });
      if (t < 1) {
        scrollRaf = requestAnimationFrame(step);
      } else {
        scrollRaf = 0;
        cancelScroll();
      }
    };
    scrollRaf = requestAnimationFrame(step);
  }

  function position(animate = false) {
    const tab = tabs[active];
    const to = {
      x: tab.offsetLeft,
      width: tab.getBoundingClientRect().width,
      overwrite: true,
    };
    if (animate && !reduced.matches)
      gsap.to(marker, { ...to, duration: timing.state, ease: "power2.out" });
    else {
      gsap.killTweensOf(marker);
      gsap.set(marker, to);
    }
  }

  function apply(link: HTMLAnchorElement, index: number, animateRule = false) {
    const moved = index !== active;
    active = index;
    selected = link;
    if (photo.src !== link.href) photo.src = link.href;
    photo.alt = link.dataset.name!;
    tabs.forEach((tab, i) => {
      if (i === active) tab.setAttribute("aria-current", "location");
      else tab.removeAttribute("aria-current");
    });
    select(selected);
    position(animateRule && moved);
  }

  function pushHash(hash: string) {
    if (location.hash === hash) return;
    // Keep Astro's state metadata so returning via Back restores the route
    // without triggering router.js's hash auto-scroll or synthetic popstate.
    const nextState = history.state
      ? { ...history.state }
      : { index: 0, scrollX: 0, scrollY: 0 };
    history.pushState(nextState, "", hash);
  }

  function pick(link: HTMLAnchorElement, jump = false) {
    const index = sections.indexOf(link.closest("section")!);
    if (jump) {
      cancelScroll();
      pushHash(tabs[index].hash);
      if (selected !== link || active !== index) apply(link, index, true);
      smoothScrollTo(targetScroll(index));
      return;
    }
    if (selected !== link || active !== index) apply(link, index, true);
  }

  apply(selected, active, false);

  const sizes = new ResizeObserver(() => position(false));
  tabs.forEach((tab) => sizes.observe(tab));
  sizes.observe(bar);

  tabs.forEach((tab, index) =>
    tab.addEventListener(
      "click",
      (event) => {
        if (
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          event.button !== 0
        )
          return;
        event.preventDefault();
        pick(first[index], true);
      },
      { signal },
    ),
  );

  const path = location.pathname;
  function restore() {
    if (location.pathname !== path) return;
    cancelScroll();
    const index = fromHash();
    apply(first[index], index, false);
    if (location.hash) {
      window.scrollTo({ top: targetScroll(index), behavior: "instant" });
    }
  }
  for (const type of ["popstate", "hashchange"])
    window.addEventListener(type, restore, { signal });

  window.addEventListener(
    "scroll",
    () => {
      if (scrollRaf) return;
      const boundary = Math.max(180, innerHeight * 0.31);
      let index = 0;
      sections.forEach((section, i) => {
        if (section.getBoundingClientRect().top <= boundary) index = i;
      });
      if (!sections[index].contains(selected)) apply(first[index], index, true);
    },
    { signal, passive: true },
  );

  reduced.addEventListener(
    "change",
    () => {
      cancelScroll();
      position(false);
    },
    { signal },
  );
  signal.addEventListener(
    "abort",
    () => {
      cancelScroll();
      sizes.disconnect();
      gsap.killTweensOf(marker);
    },
    { once: true },
  );

  return {
    pick,
    hover(link: HTMLAnchorElement) {
      if (!scrollRaf) pick(link);
    },
  };
}
