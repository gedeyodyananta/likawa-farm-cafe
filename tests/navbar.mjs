import { webkit, chromium } from "playwright";
import assert from "node:assert/strict";
const baseURL = "http://127.0.0.1:4321";
for (const engine of [webkit, chromium]) {
  const browser = await engine.launch();
  try {
    for (const width of [393, 1440]) {
      const mobile = width === 393;
      const p = await browser.newPage({
        baseURL,
        viewport: { width, height: mobile ? 852 : 900 },
        hasTouch: mobile,
        isMobile: mobile,
      });
      p.setDefaultTimeout(5500);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.addInitScript(() => {
        window.hiddenFrames = [];
        window.monitor = false;
        function tick() {
          const h = document.querySelector(".site-header");
          if (
            window.monitor &&
            h &&
            (h.classList.contains("header-hidden") ||
              h.getBoundingClientRect().y < -0.5)
          )
            hiddenFrames.push([location.href, scrollY, h.className]);
          requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
      async function visible() {
        await p.waitForFunction(
          () =>
            !document.querySelector(
              ".tabs.following,.tabs.restoring,header.open",
            ) &&
            !document.documentElement.hasAttribute("data-astro-transition") &&
            document.querySelector("header").getBoundingClientRect().y === 0,
        );
        const inline = await p
          .locator("header,header .brand,.header-left,.direct")
          .evaluateAll((nodes) =>
            nodes
              .map((n) =>
                [n.style.transform, n.style.opacity, n.style.visibility].join(
                  "",
                ),
              )
              .filter(Boolean),
          );
        assert.deepEqual(inline, []);
      }
      async function press(s) {
        if (mobile) await p.tap(s);
        else await p.click(s);
      }
      for (const lang of ["id", "en"]) {
        const menu = lang === "id" ? "/menu/" : "/en/menu/";
        const story = lang === "id" ? "/cerita/" : "/en/our-story/";
        await p.goto(menu + "#rice");
        await p.waitForFunction(() => scrollY > 100);
        await visible();
        await p.evaluate(() => (window.monitor = true));
        await press('.tabs a[href="#drinks"]');
        await p.waitForURL("**/#drinks");
        await visible();
        await p.goBack();
        await p.waitForURL("**/#rice");
        await visible();
        await p.goForward();
        await p.waitForURL("**/#drinks");
        await visible();
        await p.evaluate(async () => {
          for (const id of ["rice", "snacks", "drinks", "snacks"]) {
            document.querySelector('.tabs a[href="#' + id + '"]').click();
            await new Promise((r) => setTimeout(r, 75));
          }
        });
        await p.waitForURL("**/#snacks");
        await visible();
        assert.deepEqual(await p.evaluate(() => hiddenFrames.slice(0, 3)), []);
        await p.evaluate(async () => {
          window.monitor = false;
          document.activeElement.blur();
          // Leave room for a real downward scroll even at the end of the menu.
          const scrolled = new Promise((resolve) =>
            window.addEventListener("scroll", resolve, { once: true }),
          );
          scrollTo({ top: 180, behavior: "instant" });
          await scrolled;
        });
        await p.waitForFunction(() => scrollY === 180);
        await p.evaluate(() => scrollBy({ top: 80, behavior: "instant" }));
        await p.waitForFunction(
          () =>
            document.querySelector("header").getBoundingClientRect().bottom <=
            0,
        );
        await p.evaluate(() => scrollBy({ top: -50, behavior: "instant" }));
        await visible();
        for (let i = 0; i < 2; i++) {
          if (mobile) {
            await press("#toggle");
            await p.waitForTimeout(95);
            await press("#toggle");
            await press("#toggle");
            await press('#navigation a[href="' + story + '"]');
          } else await press('.direct a[href="' + story + '"]');
          await p.waitForURL(baseURL + story);
          await visible();
          await p.goBack();
          await p.waitForURL(baseURL + menu + "#snacks");
          await p.waitForSelector(".category-rule");
          await visible();
        }
        assert.deepEqual(errors, []);
        console.log(engine.name(), width, lang, "passed");
      }
      await p.close();
    }
  } finally {
    await browser.close();
  }
}
