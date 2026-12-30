import gsap from "gsap";
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

// Both dialogs lift the media itself, leaving the close button and caption
// anchored to the final frame. The source stays in flow while the image is away.
function viewer(box: HTMLDialogElement) {
  const frame = box.querySelector<HTMLElement>(
    ".lightbox-frame,.dialog-media",
  )!;
  const image = frame.querySelector("img")!;
  const controls = box.querySelectorAll("button:not([data-move]),.controls,p");
  let opener: HTMLElement, source: HTMLImageElement;
  let active: gsap.core.Timeline | undefined;
  let original: string;
  let offset: number;
  function finish() {
    active?.kill();
    active = undefined;
    gsap.killTweensOf(image);
    gsap.set([frame, image, ...controls], {
      clearProps: "transform,clipPath,opacity",
    });
    box.style.removeProperty("--frame");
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
    const changed = image.src !== original;
    active = gsap
      .timeline({ onComplete: finish })
      .to(controls, { opacity: 0, duration: 0.11 }, 0)
      .to(box, { "--frame": 0, duration: 0.13 }, 0);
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
      { ...origin(), duration: 0.34, ease: "power2.inOut" },
      changed ? 0.12 : 0,
    );
  }
  function origin() {
    const a = source.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    const w = frame.offsetWidth;
    return {
      x: a.left + a.width / 2 - b.left - box.clientLeft - w / 2,
      y: a.top + a.height / 2 - b.top - box.clientTop - frame.offsetHeight / 2,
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
    original = image.src;
    box.showModal();
    if (reduce.matches) return;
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
          duration: 0.51,
          ease: "power3.inOut",
        },
        0,
      )
      .fromTo(box, { "--frame": 0 }, { "--frame": 1, duration: 0.22 }, 0.29)
      .fromTo(controls, { opacity: 0 }, { opacity: 1, duration: 0.21 }, 0.31);
  }
  box.oncancel = (e) => {
    e.preventDefault();
    close();
  };
  box.onclick = (e) => {
    if (e.target === box) close();
  };
  box.querySelector<HTMLButtonElement>("#close,.dismiss")!.onclick = close;
  reduce.addEventListener("change", () => {
    if (reduce.matches && box.open) {
      if (box.classList.contains("returning")) finish();
      else active?.progress(1);
    }
  });
  window.addEventListener("resize", () => {
    if (box.open && !box.classList.contains("returning")) active?.progress(1);
  });
  return { image, open };
}

const dialog = document.querySelector<HTMLDialogElement>("#photo-view");
if (dialog) {
  let selected = 0;
  const thumbs = document.querySelectorAll<HTMLButtonElement>("[data-photo]");
  const { image, open } = viewer(dialog);
  function show(index: number) {
    if (dialog!.classList.contains("returning")) return;
    selected = (index + thumbs.length) % thumbs.length;
    const thumbnail = thumbs[selected];
    const img = thumbnail.querySelector("img")!;
    image.src = img.currentSrc || img.src;
    image.alt = thumbnail.getAttribute("aria-label")!;
    if (dialog!.open && !reduce.matches) {
      gsap.fromTo(
        image,
        { opacity: 0.55 },
        { opacity: 1, duration: 0.28, overwrite: true },
      );
    }
    dialog!.querySelector("span")!.textContent = image.alt;
  }
  thumbs.forEach(
    (btn, i) =>
      (btn.onclick = () => {
        show(i);
        open(btn);
      }),
  );
  dialog
    .querySelectorAll<HTMLButtonElement>("[data-move]")
    .forEach(
      (btn) => (btn.onclick = () => show(selected + Number(btn.dataset.move))),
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
  const { open, image } = viewer(tasting);
  const initial = plate.querySelector("img")!;
  let requested = initial.src;
  const links = document.querySelectorAll<HTMLAnchorElement>(".dish");
  function label(link: HTMLAnchorElement) {
    links.forEach((a) => a.classList.toggle("chosen", link === a));
    plate!.querySelector("figcaption span")!.textContent = link.dataset.name!;
  }
  async function pick(link: HTMLAnchorElement) {
    if (requested === link.href) return;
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
    if (requested !== img.src) return;
    const crop = plate!.querySelector(".crop")!;
    const previous = crop.lastElementChild!;
    label(link);
    crop.append(img);
    if (!reduce.matches) {
      gsap.from(img, {
        opacity: 0,
        duration: 0.38,
        ease: "sine.inOut",
        onComplete: () => previous.remove(),
      });
    } else previous.remove();
  }
  function category() {
    return (
      Array.from(links).find(
        (link) => "#" + link.closest("section")?.id === location.hash,
      ) ?? links[0]
    );
  }
  // A restored category owns the first paint. Only animate changes made
  // after that point, once the replacement photo has decoded.
  const first = category();
  if (first) {
    label(first);
    if (requested !== first.href) {
      initial.decoding = "sync";
      initial.src = requested = first.href;
      initial.alt = first.dataset.name!;
    }
  }
  if (document.querySelector(".tabs"))
    window.addEventListener("hashchange", () => pick(category()));
  for (const link of links) {
    link.onpointermove = (e) => {
      if (e.pointerType === "mouse") pick(link);
    };
    link.onfocus = () => pick(link);
    link.onclick = (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      pick(link);
      image.src = link.href;
      image.alt = link.dataset.name!;
      tasting.querySelector("p")!.textContent = image.alt;
      open(link);
    };
  }
}
