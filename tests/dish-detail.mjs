import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";

for (const engine of [webkit, chromium]) {
  const b = await engine.launch();
  try {
    for (const width of [393, 1440]) {
      const mobile = width === 393;
      const p = await b.newPage({
        viewport: { width, height: mobile ? 852 : 900 },
        isMobile: mobile,
        hasTouch: mobile,
        baseURL: "http://127.0.0.1:4321",
      });
      p.setDefaultTimeout(4500);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      const dialog = p.locator("#tasting");
      const close = dialog.locator(".dismiss");
      const link = dialog.locator("a");
      const menuNoteLink = p.locator(".menu-note a");
      const act = async (el) => (mobile ? el.tap() : el.click());
      async function inspect(dish, keyboard = false, reduced = false) {
        await dish.evaluate((el) =>
          el.scrollIntoView({ block: "center", behavior: "instant" }),
        );
        await p.waitForTimeout(60);
        const before = await p.evaluate(() => scrollY);
        const meta = await dish.evaluate((el) => ({
          ...el.dataset,
          href: el.href,
        }));
        if (keyboard) await dish.press("Enter");
        else await act(dish);
        await dialog.waitFor();
        if (!reduced) await p.waitForTimeout(440);
        assert.equal(await dialog.locator("h2").textContent(), meta.name);
        assert.equal(await dialog.locator("p").textContent(), meta.description);
        assert.equal(
          await dialog.locator("#dish-amount").textContent(),
          meta.price,
        );
        assert.equal(
          await dialog.locator("img").evaluate(async (img) => {
            await img.decode();
            return img.src;
          }),
          meta.href,
        );
        assert.equal(
          await link.getAttribute("href"),
          "https://www.instagram.com/likawafarmcafe/",
        );
        assert.equal(await link.locator("svg").count(), 1);
        assert.equal((await link.textContent()).trim(), "likawafarmcafe");
        assert(await close.evaluate((el) => document.activeElement === el));
        const r = await dialog.boundingBox();
        assert(
          mobile
            ? Math.abs(852 - r.y - r.height) < 1
            : Math.abs(720 - r.x - r.width / 2) < 1,
        );
        assert(
          await dialog.evaluate((el) =>
            [...el.querySelectorAll("button,h2,p,a,#dish-amount")].every(
              (child) => {
                const r = child.getBoundingClientRect();
                return (
                  r.left >= 0 &&
                  r.top >= 0 &&
                  r.right <= innerWidth &&
                  r.bottom <= innerHeight
                );
              },
            ),
          ),
        );
        if (keyboard) {
          await p.keyboard.press("Tab");
          assert(await link.evaluate((el) => el === document.activeElement));
          await p.keyboard.press("Shift+Tab");
          assert(await close.evaluate((el) => el === document.activeElement));
          await p.keyboard.press("Escape");
        } else await act(close);
        if (reduced) assert(!(await dialog.isVisible()));
        await dialog.waitFor({ state: "hidden" });
        assert(await dish.evaluate((el) => document.activeElement === el));
        assert(Math.abs((await p.evaluate(() => scrollY)) - before) <= 1);
      }
      for (const base of ["/", "/en/"]) {
        await p.emulateMedia({ reducedMotion: "no-preference" });
        await p.goto(base + "menu/");
        await p.waitForSelector(".category-rule");
        const expected =
          base === "/"
            ? "Tanyakan ketersediaan menu"
            : "Ask about menu availability";
        assert.equal(
          await menuNoteLink.getAttribute("href"),
          "https://www.instagram.com/likawafarmcafe/",
        );
        assert.equal((await menuNoteLink.textContent()).trim(), expected);
        const dishes = p.locator(".list .dish");
        assert.equal(await dishes.count(), 7);
        await inspect(dishes.first(), true);
        await inspect(dishes.nth(5));
        await dishes.nth(2).evaluate((el) => {
          if (!(el instanceof HTMLAnchorElement))
            throw new Error("Dish link missing");
          el.click();
          el.click();
          document.querySelector("#rice .dish").click();
        });
        assert.equal(await dialog.locator("h2").textContent(), "Biscoff Latte");
        await p.keyboard.press("Escape");
        await dialog.waitFor({ state: "hidden" });
        assert(
          await dishes.nth(2).evaluate((el) => el === document.activeElement),
        );
        await p.emulateMedia({ reducedMotion: "reduce" });
        for (const item of await dishes.all()) await inspect(item, false, true);
        await p.goto(base);
        for (const item of await p.locator(".kitchen .dish").all())
          await inspect(item, false, true);
        const thumb = p.locator("[data-photo]").first();
        await act(thumb);
        await p.waitForSelector("#photo-view[open]");
        await p.keyboard.press("Escape");
        await p.waitForSelector("#photo-view", { state: "hidden" });
        assert.deepEqual(errors, []);
        console.log(engine.name(), width, base, "passed");
      }
      await p.close();
    }
  } finally {
    await b.close();
  }
}
