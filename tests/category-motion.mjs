import { webkit, chromium } from "playwright";
import assert from "node:assert/strict";

const widths = process.env.WIDTH ? [Number(process.env.WIDTH)] : [393, 1440];

for (const engine of [webkit, chromium]) {
  const browser = await engine.launch();
  try {
    for (const width of widths) {
      const mobile = width === 393;
      const page = await browser.newPage({
        baseURL: "http://127.0.0.1:4321",
        viewport: { width, height: mobile ? 852 : 900 },
        hasTouch: mobile,
        isMobile: mobile,
      });
      page.setDefaultTimeout(4200);
      const errors = [];
      page.on("pageerror", (err) => errors.push(err.message));
      for (const route of ["/menu/", "/en/menu/"]) {
        await page.goto(route);
        await page.waitForSelector(".category-rule");
        await page.evaluate(async () => {
          await document.fonts.ready;
          window.frames = [];
          window.faults = [];
          function sample() {
            const q = (s) => document.querySelector(s);
            const current = q(".tabs a[aria-current]"),
              link = q(".dish.chosen"),
              img = q(".plate .crop img"),
              caption = q(".plate figcaption span");
            const section = link.closest("section");
            const rule = q(".category-rule").getBoundingClientRect();
            if (
              "#" + section.id !== current.hash ||
              section.querySelector("h2").textContent !== current.textContent ||
              link.href !== img.src ||
              caption.textContent !== link.dataset.name ||
              img.alt !== caption.textContent ||
              document.querySelectorAll(".chosen").length !== 1 ||
              document.querySelectorAll(".plate .crop img").length !== 1
            )
              faults.push([current.hash, link.dataset.name, img.alt]);
            const tx = (el) =>
              new DOMMatrix(getComputedStyle(el).transform).m41;
            frames.push([
              current.hash,
              scrollY,
              rule.x,
              tx(section),
              tx(img),
              tx(caption),
              Number(getComputedStyle(img).opacity),
              document.body.scrollHeight,
            ]);
            requestAnimationFrame(sample);
          }
          sample();
        });
        const tab = (id) => page.locator('.tabs a[href="#' + id + '"]');
        async function select(id) {
          if (mobile) await tab(id).tap();
          else await tab(id).click();
        }
        async function settled(id) {
          await page.waitForFunction((id) => {
            const a = document.querySelector(".tabs a[aria-current]");
            const r = document
              .querySelector(".category-rule")
              .getBoundingClientRect();
            const t = a.getBoundingClientRect();
            return (
              a.hash === "#" + id &&
              location.hash === a.hash &&
              !document.querySelector(".tabs.following") &&
              Math.abs(r.x - t.x) < 1 &&
              Math.abs(r.width - t.width) < 1 &&
              getComputedStyle(document.querySelector(".plate .crop img"))
                .opacity === "1"
            );
          }, id);
        }
        for (const id of ["rice", "drinks", "snacks"]) {
          const start = await page.evaluate(() => {
            frames.length = 0;
            return scrollY;
          });
          await select(id);
          await settled(id);
          const samples = await page.evaluate(() => frames);
          const chosen = samples.filter((a) => a[0] === "#" + id);
          assert(
            chosen.every(
              (a) => a[3] === 0 && a[4] === 0 && a[5] === 0 && a[6] === 1,
            ),
            id + " unexpected content animation",
          );
          assert(
            new Set(chosen.map((a) => Math.round(a[2]))).size > 2,
            id + " indicator should slide",
          );
          assert(
            chosen.some((a) => a[1] !== start && a[1] !== chosen.at(-1)[1]),
            id + " scroll should animate",
          );
          assert.equal(
            new Set(samples.map((a) => a[7])).size,
            1,
            id + " layout height shifted",
          );
        }
        await page.evaluate(async () => {
          for (const id of ["rice", "drinks", "snacks", "rice", "snacks"]) {
            document.querySelector('.tabs [href="#' + id + '"]').click();
            await new Promise((r) => setTimeout(r, 52));
          }
        });
        await settled("snacks");
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.evaluate(() => (frames.length = 0));
        await select("drinks");
        await settled("drinks");
        assert(
          await page.evaluate(() =>
            frames.every(
              (a) => a[3] === 0 && a[4] === 0 && a[5] === 0 && a[6] === 1,
            ),
          ),
        );
        await page.goBack();
        await settled("snacks");
        await page.goForward();
        await settled("drinks");
        assert.deepEqual(await page.evaluate(() => faults.slice(0, 3)), []);
        assert.deepEqual(errors, []);
        await page.emulateMedia({ reducedMotion: "no-preference" });
        console.log(engine.name(), width, route, "passed");
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
