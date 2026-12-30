import { chromium, firefox, webkit } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
await mkdir(".qa", { recursive: true });
const origin = "http://127.0.0.1:4321";
const record = process.env.RECORD === "1";

// A nav can be "visible" to Playwright but clipped by the scrolled header.
// Verify the actual touch targets, including the final link, without auto-scroll.
async function checkScrolledDrawer(browser) {
  const portrait = { width: 390, height: 844 };
  const page = await browser.newPage({
    baseURL: origin,
    viewport: portrait,
    hasTouch: true,
    isMobile: browser.browserType() !== firefox,
  });
  page.setDefaultTimeout(7000);
  await page.addInitScript(() => (sessionStorage.likawaSeen = "1"));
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
      { width: 844, height: 390 },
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
    await page.locator(".curtain").waitFor({ state: "hidden" });
  }
  await page.close();
}
for (const engine of [chromium, webkit, firefox]) {
  const b = await engine.launch();
  try {
    const errors = [];
    for (const width of engine === chromium ? [1366, 390] : [390]) {
      const desktop = width > 980;
      const film = record && engine === chromium;
      const viewport = { width, height: desktop ? 768 : 844 };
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
      const waitOpen = () => p.locator(".curtain").waitFor({ state: "hidden" });
      await p.goto("/");
      await p.waitForSelector('[data-scene="first"]');
      if (!film) await p.click("#skip-intro");
      await waitOpen();
      await pause(600);
      assert(await p.locator(".intro h1").isVisible());
      await p.click('[data-view="1"]');
      await p.waitForSelector('[data-view="1"][aria-pressed=true]');
      await p.focus('[data-view="1"]');
      await p.keyboard.press("ArrowRight");
      await p.waitForSelector('[data-view="2"][aria-pressed=true]');
      await p.click('[data-view="0"]');
      await p.waitForSelector('[data-view="0"][aria-pressed=true]');
      await p.waitForSelector(".slide.behind", { state: "detached" });
      assert.equal(await p.locator(".slide.active").count(), 1);
      // Verify smart-hide navbar on scroll down & show on scroll up
      await p.evaluate(() =>
        window.scrollTo({ top: 900, behavior: "instant" }),
      );
      await p.waitForTimeout(250);
      assert(
        await p
          .locator("header.site-header")
          .evaluate((el) => el.classList.contains("header-hidden")),
      );
      await p.evaluate(() =>
        window.scrollTo({ top: 550, behavior: "instant" }),
      );
      await p.waitForTimeout(250);
      assert(
        !(await p
          .locator("header.site-header")
          .evaluate((el) => el.classList.contains("header-hidden"))),
      );
      if (film) {
        for (const s of [
          ".prologue",
          ".kitchen",
          ".forest",
          ".gallery",
          ".closing",
        ]) {
          await p.evaluate((sel) => {
            document
              .querySelector(sel)
              ?.scrollIntoView({ behavior: "smooth", block: "start" });
          }, s);
          await pause(1200);
          await p.screenshot({ path: ".qa/" + width + s + ".jpg" });
          if (s === ".gallery") {
            await p.click('[data-photo="2"]');
            await pause(750);
            await p.click('[data-move="1"]');
            await pause(700);
            await p.click("#close");
          }
        }
        await p.evaluate(() =>
          window.scrollTo({ top: 0, behavior: "instant" }),
        );
        await pause(950);
      }
      await p.click("#toggle");
      await pause(550);
      await p.click('#navigation a[href="/menu/"]');
      await p.waitForURL("**/menu/");
      await waitOpen();
      await pause(450);
      if (desktop) {
        await p.locator(".dish").nth(2).hover();
        await p.waitForSelector('.plate img[alt="Biscoff Latte"]');
        await pause(800);
      }
      await p.locator(".dish").nth(1).click();
      await p.locator("#tasting[open] img").evaluate((el) => el.decode());
      await pause(900);
      await p.keyboard.press("Escape");
      await pause(500);
      await p.goBack();
      await p.waitForURL(origin + "/");
      await p.waitForFunction(
        () => document.documentElement.dataset.scene !== "leave",
      );
      await waitOpen();
      assert.equal(await p.evaluate(() => sessionStorage.likawaSeen), "1");
      if (await p.locator("header.open").count())
        await p.keyboard.press("Escape");
      await p.locator("#replay").click();
      await p.waitForSelector("[data-scene=first]");
      await p.waitForTimeout(750);
      assert.equal(
        await p
          .locator(".seal svg")
          .evaluate((el) => getComputedStyle(el).opacity),
        "1",
      );
      assert.equal(
        await p.locator(".seal").evaluate((el) => getComputedStyle(el).opacity),
        "1",
      );
      await p.keyboard.press("Escape");
      await waitOpen();
      // Early scrolling, rapid direction changes and navigation interruptions.
      await p.locator("#replay").click();
      await p.waitForSelector("[data-scene=first]");
      await p.evaluate(() =>
        window.scrollTo({ top: 150, behavior: "instant" }),
      );
      await waitOpen();
      await p.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await p.waitForTimeout(320);
      assert.equal(
        await p
          .locator(".brand img")
          .evaluate((el) => getComputedStyle(el).visibility),
        "visible",
      );
      await p.click("#toggle");
      await p.waitForTimeout(90);
      await p.click("#toggle");
      await p.click("#toggle");
      await p.waitForSelector("#navigation a:focus");
      await p.keyboard.press("Escape");
      await p.waitForSelector("#navigation", { state: "hidden" });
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
      await waitOpen();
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
