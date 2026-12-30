import { chromium } from "playwright";
import assert from "node:assert/strict";

const browser = await chromium.launch();
try {
  for (const width of [390, 1440]) {
    const mobile = width === 390;
    const page = await browser.newPage({
      viewport: { width, height: mobile ? 844 : 900 },
      isMobile: mobile,
      hasTouch: mobile,
      baseURL: "http://127.0.0.1:4321",
    });
    page.setDefaultTimeout(7000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const ready = () => page.locator(".curtain").waitFor({ state: "hidden" });
    const story = mobile ? "/cerita/" : "/en/our-story/";
    await page.goto(story);
    await ready();
    await page.locator("article").scrollIntoViewIfNeeded();
    await page.locator(".closing-panel a").click();
    await page.waitForURL(mobile ? "**/kunjungi/" : "**/en/visit/");
    await ready();
    await page.locator("summary").first().click();
    assert.equal(await page.locator("details[open]").count(), 1);
    await page.goBack();
    await page.waitForURL("**" + story);
    await ready();
    assert.equal(
      await page.locator('header.open,[aria-busy="true"]').count(),
      0,
    );
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.click(".brand");
    await page.waitForURL(mobile ? "http://127.0.0.1:4321/" : "**/en/");
    await ready();
    const selected = (view) =>
      page.locator('[data-view="' + view + '"][aria-pressed="true"]').waitFor();
    await selected(0);
    if (mobile) {
      const cdp = await page.context().newCDPSession(page);
      async function swipe(x, dx, dy) {
        for (let step = 0; step <= 10; step++) {
          await cdp.send("Input.dispatchTouchEvent", {
            type: step === 0 ? "touchStart" : "touchMove",
            touchPoints: [
              { x: x + (dx * step) / 10, y: 500 + (dy * step) / 10 },
            ],
          });
          await page.waitForTimeout(24);
        }
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
        });
      }
      await swipe(310, -200, 4);
      await selected(1);
      await swipe(72, 200, 5);
      await selected(0);
      await swipe(230, -8, -300);
      await page.waitForFunction(() => scrollY > 150);
      await selected(0);
    } else {
      await page.click('[data-view="2"]');
      await selected(2);
    }
    await page.locator(".slide.behind").waitFor({ state: "detached" });
    assert.equal(await page.locator(".slide.active").count(), 1);
    assert.deepEqual(errors, []);
    await page.close();
    console.log("Story, visit, Back and view controls passed", width);
  }
} finally {
  await browser.close();
}
