import { chromium, firefox, webkit } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
await mkdir(".qa", { recursive: true });
const origin = "http://127.0.0.1:4321";
const record = process.env.RECORD === "1";

// A nav can be "visible" to Playwright but clipped by the scrolled header.
// Verify the actual touch targets, including the final link, without auto-scroll.
async function checkScrolledDrawer(browser) {
  const portrait = { width: 393, height: 852 };
  const page = await browser.newPage({
    baseURL: origin,
    viewport: portrait,
    hasTouch: true,
    isMobile: browser.browserType() !== firefox,
  });
  page.setDefaultTimeout(7000);

  for (const [home, visit] of [
    ["/", "/kunjungi/"],
    ["/en/", "/en/visit/"],
  ]) {
    await page.goto(home);
    await page.evaluate(() => scrollTo(0, 1100));
    await page.waitForFunction(
      () =>
        document.querySelector("header").getBoundingClientRect().bottom <= 0,
    );
    await page.evaluate(() => scrollTo(0, 960));
    await page.tap("#toggle");
    for (const size of [
      portrait,
      { width: 852, height: 393 },
      { width: 320, height: 568 },
      portrait,
    ]) {
      await page.setViewportSize(size);
      await page.waitForFunction(() => {
        const nav = document.querySelector("#navigation");
        const bounds = nav.getBoundingClientRect();
        return (
          Math.abs(bounds.bottom - innerHeight) < 1 &&
          [...nav.querySelectorAll("a")].every((a) => {
            const r = a.getBoundingClientRect();
            return (
              r.top >= bounds.top &&
              r.bottom <= innerHeight &&
              a.contains(
                document.elementFromPoint(
                  r.left + r.width / 2,
                  r.top + r.height / 2,
                ),
              )
            );
          })
        );
      });
    }
    await page.tap("#toggle");
    await page.locator("#navigation").waitFor({ state: "hidden" });
    assert.equal(await page.evaluate(() => scrollY), 960);
    await page.evaluate(() => scrollTo(0, 1120));
    await page.waitForFunction(
      () =>
        document.querySelector("header").getBoundingClientRect().bottom <= 0,
    );
    await page.evaluate(() => scrollTo(0, 940));
    await page.tap("#toggle");
    await page.tap('#navigation a[href="' + visit + '"]');
    await page.waitForURL(origin + visit);
    await page.locator(".schedule").first().waitFor();
  }
  await page.close();
}
for (const engine of [chromium, webkit, firefox]) {
  const b = await engine.launch();
  try {
    const errors = [];
    for (const width of engine === chromium ? [1366, 393] : [393]) {
      const desktop = width > 980;
      const film = record && engine === chromium;
      const viewport = { width, height: desktop ? 768 : 852 };
      const ctx = await b.newContext({
        baseURL: origin,
        viewport,
        recordVideo: film ? { dir: ".qa", size: viewport } : undefined,
      });
      const p = await ctx.newPage();
      p.setDefaultTimeout(7500);
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("console", (m) => {
        if (
          engine === firefox &&
          m.type() === "warning" &&
          m
            .text()
            .includes(
              "This site appears to use a scroll-linked positioning effect",
            )
        ) {
          console.warn(
            "Firefox reports scroll-linked motion. Verify panning on device.",
          );
        } else if (["warning", "error"].includes(m.type()))
          errors.push(m.text());
      });
      const pause = (ms) => p.waitForTimeout(film ? ms : Math.min(ms, 450));

      await p.goto("/");
      await p.evaluate(() => document.fonts.ready);
      assert(await p.locator(".intro h1").isVisible());
      assert.equal(
        await p.locator(".ambience,.proof,.intro .sprig").count(),
        0,
      );
      await p.click('[data-view="1"]');
      await p.waitForSelector('[data-view="1"][aria-pressed=true]');
      await p.locator('[data-view="1"]').focus();
      await p.keyboard.press("ArrowRight");
      await p.waitForSelector('[data-view="2"][aria-pressed=true]');
      await p.locator(".slide.behind").waitFor({ state: "detached" });
      assert.equal(await p.locator(".slide.active").count(), 1);
      await p.locator(".kitchen .dish").first().click();
      await pause(660);
      await p.keyboard.press("Escape");
      await p.waitForSelector("#tasting", { state: "hidden" });
      await p.locator(".forest").scrollIntoViewIfNeeded();
      await pause(420);

      await p.evaluate(() => scrollTo(0, 0));
      await pause(500);
      if (!desktop) {
        await p.click("#toggle");
        await p.waitForTimeout(90);
        await p.click("#toggle");
        await p.click("#toggle");
        await p.waitForSelector("#navigation a:focus");
        await p.keyboard.press("Escape");
        await p.waitForSelector("#navigation", { state: "hidden" });
      } else {
        assert(await p.locator(".direct").isVisible());
      }
      await p
        .locator('[data-photo="1"]')
        .evaluate((el) => el.scrollIntoView({ block: "center" }));
      await p.waitForTimeout(370);
      const start = await p.evaluate(() => scrollY);
      await p.click('[data-photo="1"]');
      await p.keyboard.press("ArrowRight");
      await p.keyboard.press("Escape");
      await p.waitForSelector("#photo-view", { state: "hidden" });
      assert(await p.locator('[data-photo="1"]:focus').count());
      assert(Math.abs((await p.evaluate(() => scrollY)) - start) <= 1);
      await p.emulateMedia({ reducedMotion: "reduce" });
      await p.reload();
      assert.equal(await p.evaluate(() => document.getAnimations().length), 0);
      assert.equal(await p.locator(".cinema").count(), 0);
      assert.equal(await p.locator("#replay").isVisible(), false);
      const video = p.video();
      await ctx.close();
      if (video) {
        await video.saveAs(".qa/likawa-" + width + ".webm");
        await video.delete();
      }
      console.log(engine.name(), width, errors.slice(0, 4));
    }
    await checkScrolledDrawer(b);
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
}
