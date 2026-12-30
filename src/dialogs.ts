import { mountCategories } from "./categories";
import gsap from "gsap";
import { timing } from "./motion";
export function mountDialogs(signal: AbortSignal) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  // Share native focus, dismissal and scroll restoration across both viewers.
  function viewer(box: HTMLDialogElement) {
    const panel = box.querySelector<HTMLElement>(".dish-panel");
    const frame = box.querySelector<HTMLElement>(
      ".lightbox-frame,.dialog-media",
    )!;
    let image = frame.querySelector("img")!;
    const controls = box.querySelectorAll(
      "button:not([data-move]),.controls,.dish-copy",
    );
    let sheet = false;
    let opener: HTMLElement, source: HTMLImageElement;
    let active: gsap.core.Timeline | undefined;
    let original: string;
    let offset: number;
    let pressTimer = 0;
    function clearPress() {
      clearTimeout(pressTimer);
      pressTimer = 0;
      opener?.classList.remove("pressing");
    }
    function finish() {
      active?.kill();
      active = undefined;
      clearPress();
      gsap.killTweensOf(image);
      gsap.set([frame, image, ...controls], {
        clearProps: "transform,clipPath,opacity",
      });
      if (sheet) gsap.set(box, { clearProps: "transform" });
      if (panel) frame.style.removeProperty("background-image");

      box.classList.remove("returning");
      source.style.removeProperty("visibility");
      box.close();
      opener.focus({ preventScroll: true });
      if (Math.abs(scrollY - offset) > 1)
        window.scrollTo({ top: offset, behavior: "instant" });
    }
    function close() {
      if (!box.open || box.classList.contains("returning")) return;
      if (reduce.matches) {
        finish();
        return;
      }
      box.classList.add("returning");
      active?.kill();
      gsap.killTweensOf(image);
      if (sheet) {
        active = gsap.timeline({ onComplete: finish }).to(box, {
          yPercent: 100,
          duration: timing.state,
          ease: "power2.inOut",
        });
        return;
      }
      const changed = image.src !== original;
      active = gsap
        .timeline({ onComplete: finish })
        .to(controls, { opacity: 0, duration: 0.11 }, 0);
      if (changed) {
        active
          .to(image, { opacity: 0, duration: 0.09 }, 0)
          .call(() => {
            image.src = original;
          })
          .to(image, { opacity: 1, duration: 0.14 });
      }
      active.to(
        frame,
        { ...origin(), duration: 0.3, ease: "power2.inOut" },
        changed ? 0.12 : 0,
      );
    }
    function origin() {
      const a = source.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      const w = frame.offsetWidth;
      return {
        x: a.left + a.width / 2 - b.left - box.clientLeft - w / 2,
        y:
          a.top + a.height / 2 - b.top - box.clientTop - frame.offsetHeight / 2,
        scale: a.width / w,
        clipPath: opener.matches(".dish")
          ? "inset(10% 0% 10% 0% round 50%)"
          : "inset(0% 0% 0% 0% round 0%)",
      };
    }
    function open(trigger: HTMLElement) {
      if (box.open) return;
      opener = trigger;
      offset = scrollY;
      opener.focus({ preventScroll: true });
      source = opener.querySelector("img")!;
      if (panel && trigger instanceof HTMLAnchorElement) {
        // Keep this dish's thumbnail beneath the full image during cold loads.
        // A fresh image prevents the previous dish persisting during decode.
        frame.style.backgroundImage = `url("${source.currentSrc || source.src}")`;
        const next = new Image();
        next.alt = "";
        next.src = trigger.href;
        frame.replaceChildren(next);
        image = next;
        box.querySelector("#dish-title")!.textContent = trigger.dataset.name!;
        box.querySelector("#dish-description")!.textContent =
          trigger.dataset.description!;
        box.querySelector("#dish-amount")!.textContent = trigger.dataset.price!;
      }
      original = image.src;
      box.showModal();
      if (panel) panel.scrollTop = 0;
      sheet = !!panel && getComputedStyle(panel).display === "block";
      if (reduce.matches) return;
      if (panel && trigger instanceof HTMLAnchorElement) {
        trigger.classList.add("pressing");
        clearTimeout(pressTimer);
        pressTimer = window.setTimeout(clearPress, 120);
      }
      if (sheet) {
        active = gsap
          .timeline()
          .fromTo(
            box,
            { yPercent: 100 },
            { yPercent: 0, duration: timing.panel, ease: "power3.out" },
          );
        return;
      }
      source.style.visibility = "hidden";
      active = gsap
        .timeline()
        .fromTo(
          frame,
          origin(),
          {
            x: 0,
            y: 0,
            scale: 1,
            clipPath: "inset(0% 0% 0% 0% round 0%)",
            duration: timing.panel,
            ease: "power2.inOut",
          },
          0,
        )

        .fromTo(
          controls,
          { opacity: 0 },
          { opacity: 1, duration: timing.feedback },
          timing.panel - timing.feedback,
        );
    }
    box.oncancel = (e) => {
      e.preventDefault();
      close();
    };
    box.onclick = (e) => {
      if (e.target === box) close();
    };
    box.querySelector<HTMLButtonElement>("#close,.dismiss")!.onclick = close;
    reduce.addEventListener(
      "change",
      () => {
        if (reduce.matches && box.open) {
          if (box.classList.contains("returning")) finish();
          else active?.progress(1);
        }
      },
      { signal },
    );
    window.addEventListener(
      "resize",
      () => {
        if (box.open && !box.classList.contains("returning"))
          active?.progress(1);
      },
      { signal },
    );
    signal.addEventListener("abort", () => {
      clearPress();
      active?.kill();
    });
    return { image, open };
  }

  const dialog = document.querySelector<HTMLDialogElement>("#photo-view");
  if (dialog) {
    let selected = 0;
    const thumbs = document.querySelectorAll<HTMLButtonElement>("[data-photo]");
    const { image, open } = viewer(dialog);
    let version = 0;
    document.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape") version++;
      },
      { signal },
    );
    async function show(index: number, trigger?: HTMLButtonElement) {
      if (dialog!.classList.contains("returning")) return;
      selected = (index + thumbs.length) % thumbs.length;
      const thumbnail = thumbs[selected];
      const img = thumbnail.querySelector("img")!;
      const current = ++version;
      img.loading = "eager";
      try {
        if (!trigger || !img.complete || !img.naturalWidth) await img.decode();
      } catch {
        return;
      }
      if (
        signal.aborted ||
        current !== version ||
        (!trigger && !dialog!.open) ||
        dialog!.classList.contains("returning")
      )
        return;
      image.src = img.currentSrc || img.src;
      image.alt = thumbnail.getAttribute("aria-label")!;
      if (dialog!.open && !reduce.matches) {
        gsap.fromTo(
          image,
          { opacity: 0.55 },
          {
            opacity: 1,
            duration: timing.state,
            ease: "power2.inOut",
            overwrite: true,
          },
        );
      }
      dialog!.querySelector("span")!.textContent = image.alt;
      if (trigger) open(trigger);
    }
    thumbs.forEach(
      (btn, i) =>
        (btn.onclick = () => {
          show(i, btn);
        }),
    );
    dialog
      .querySelectorAll<HTMLButtonElement>("[data-move]")
      .forEach(
        (btn) =>
          (btn.onclick = () => show(selected + Number(btn.dataset.move))),
      );
    dialog.onkeydown = (e) => {
      if (e.key === "ArrowLeft") show(selected - 1);
      if (e.key === "ArrowRight") show(selected + 1);
    };
    let x = 0;
    image.ontouchstart = (e) => {
      x = e.touches[0].clientX;
    };
    image.ontouchend = (e) => {
      const dx = x - e.changedTouches[0].clientX;
      if (Math.abs(dx) > 55) show(selected + Math.sign(dx));
    };
  }

  const tasting = document.querySelector<HTMLDialogElement>("#tasting");
  const plate = document.querySelector<HTMLElement>(".plate");
  if (tasting && plate) {
    const { open } = viewer(tasting);
    const initial = plate.querySelector("img")!;
    let requested = initial.src;
    const links = Array.from(
      document.querySelectorAll<HTMLAnchorElement>(".dish"),
    );
    const pairing = document.querySelector<HTMLElement>(".pairing-copy");
    function label(link: HTMLAnchorElement) {
      if (pairing && link.dataset.note) pairing.textContent = link.dataset.note;
      links.forEach((a) => a.classList.toggle("chosen", link === a));
      plate!.querySelector("figcaption span")!.textContent = link.dataset.name!;
    }
    const bar = document.querySelector<HTMLElement>(".tabs");
    let choice = 0;
    const menu = bar
      ? mountCategories(bar, plate, signal, (link) => {
          choice = links.indexOf(link);
          label(link);
        })
      : undefined;
    async function pick(link: HTMLAnchorElement) {
      if (menu) return menu.pick(link);
      if (requested === link.href) return;
      choice = links.indexOf(link);
      requested = link.href;
      const img = new Image();
      img.src = requested;
      img.alt = link.dataset.name!;
      try {
        await img.decode();
      } catch {
        if (requested === link.href) requested = "";
        return;
      }
      if (signal.aborted || requested !== img.src) return;
      const crop = plate!.querySelector(".crop")!;
      const previous = crop.lastElementChild!;
      label(link);
      crop.append(img);
      if (!reduce.matches) {
        gsap.from(img, {
          opacity: 0,
          duration: timing.state,
          ease: "power2.inOut",
          onComplete: () => previous.remove(),
        });
      } else previous.remove();
    }
    if (!menu && links[0]) label(links[0]);
    const steps = plate.querySelectorAll<HTMLButtonElement>("[data-dish-step]");
    if (steps.length) {
      function step(delta: number) {
        choice = (choice + delta + links.length) % links.length;
        pick(links[choice]);
      }
      steps.forEach(
        (btn) => (btn.onclick = () => step(Number(btn.dataset.dishStep))),
      );
      const crop = plate.querySelector<HTMLElement>(".crop")!;
      let start: Touch | undefined;
      crop.ontouchstart = (e) => {
        start = e.touches.length === 1 ? e.touches[0] : undefined;
      };
      crop.ontouchend = (e) => {
        if (!start) return;
        const dx = start.clientX - e.changedTouches[0].clientX;
        if (
          Math.abs(dx) > 55 &&
          Math.abs(dx) >
            2 * Math.abs(start.clientY - e.changedTouches[0].clientY)
        )
          step(Math.sign(dx));
        start = undefined;
      };
    }
    for (const link of links) {
      link.onpointermove = (e) => {
        if (e.pointerType !== "mouse") return;
        if (!menu) pick(link);
        else if (e.movementX || e.movementY) menu.hover(link);
      };
      link.onfocus = () => pick(link);
      link.onclick = (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        if (tasting.open) return;
        pick(link);
        open(link);
      };
    }
  }
}
