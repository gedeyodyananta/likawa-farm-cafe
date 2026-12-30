import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
const prefix = process.env.TAKE || "journey";
const baseURL = "http://127.0.0.1:4321";
try {
  for (const width of [390, 1440]) {
    const mobile = width === 390;
    const viewport = { width, height: mobile ? 844 : 900 };
    const context = await browser.newContext({
      viewport,
      baseURL,
      isMobile: mobile,
      hasTouch: mobile,
      recordVideo: { dir: ".qa", size: viewport },
    });
    const p = await context.newPage();
    p.setDefaultTimeout(5200);
    const wait = (ms) => p.waitForTimeout(ms);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const tap = async (s) => {
      const el = p.locator(s).first();
      if (mobile) await el.tap();
      else await el.click();
    };
    const settle = async () => {
      await p.locator(".curtain").waitFor({ state: "hidden" });
      await wait(450);
    };
    const scroll = async (s, f = 0.5) => {
      await p
        .locator(s)
        .first()
        .evaluate((el, f) => {
          const rect = el.getBoundingClientRect();
          window.scrollBy({
            top: rect.top + rect.height / 2 - innerHeight * f,
            behavior: "smooth",
          });
        }, f);
      await wait(1080);
    };
    const pos = () => p.evaluate(() => Math.round(scrollY));
    const inspect = async (s, id) => {
      const before = await pos();
      await tap(s);
      await p.waitForSelector(id + "[open]");
      await wait(960);
      await tap(id + " button");
      await p.locator(id).waitFor({ state: "hidden" });
      await wait(280);
      const after = await pos();
      const focused = await p
        .locator(s)
        .first()
        .evaluate((el) => document.activeElement === el);
      console.log(width, id, { before, after, focused });
      {
        assert(Math.abs(before - after) <= 1);
        assert(focused);
      }
    };
    try {
      await p.goto("/");
      const landing = await p.evaluate(async () => {
        const read = (selector) => {
          const rect = document.querySelector(selector).getBoundingClientRect();
          return [rect.left, rect.top, rect.width, rect.height];
        };
        let last;
        while (document.documentElement.dataset.scene === "first") {
          last = read(".crest");
          if (
            getComputedStyle(document.querySelector(".brand img"))
              .visibility !== "hidden"
          )
            throw Error("Two visible marks");
          await new Promise(requestAnimationFrame);
        }
        return { last, target: read(".brand img") };
      });
      console.log(width, landing);
      assert(landing.last.every((n, i) => Math.abs(n - landing.target[i]) < 1));
      await settle();
      await wait(500);
      for (const view of [1, 2, 0]) {
        await tap('[data-view="' + view + '"]');
        await p.waitForSelector(
          '[data-view="' + view + '"][aria-pressed=true]',
        );
        await wait(1380);
      }
      await scroll(".prologue");
      await scroll(".kitchen .plate");
      if (mobile) await scroll(".kitchen .dish");
      await inspect(".kitchen .dish", "#tasting");
      await scroll(".forest");
      if (mobile) await scroll(".story-frame");
      await scroll(".strip", 0.39);
      await inspect('[data-photo="2"]', "#photo-view");
      await scroll(".closing-panel");
      await p.mouse.wheel(0, -140);
      await wait(470);
      const saved = await pos();
      await tap("#toggle");
      await wait(540);
      await tap('#navigation a[href="/menu/"]');
      await p.waitForURL("**/menu/");
      await settle();
      if (mobile) await scroll(".tabs", 0.32);
      await tap('.tabs a[href="#snacks"]');
      await wait(1020);
      await p.mouse.wheel(0, -90);
      await wait(450);
      await tap('.languages a[lang="en"]');
      await p.waitForURL("**/en/menu/#snacks");
      await settle();
      await wait(650);
      const snacks = await p.locator("#snacks h2").boundingBox();
      const tabs = await p.locator(".tabs").boundingBox();
      console.log(width, { snacks, tabs });
      assert(
        snacks.y >= tabs.y + tabs.height - 1 &&
          snacks.y < viewport.height * 0.44,
      );
      assert.equal(
        await p.innerText(".plate figcaption span"),
        "Tempe Mendoan",
      );
      await p.goBack();
      await p.waitForURL("**/menu/#snacks");
      await settle();
      await p.goBack();
      await wait(580);
      await p.goBack();
      await p.waitForURL(baseURL + "/");
      await settle();
      await wait(500);
      assert.equal(
        await p
          .locator('header.open, [aria-busy="true"], [data-scene]')
          .count(),
        0,
      );
      assert(Math.abs((await pos()) - saved) < 2);
      assert.deepEqual(errors, []);
    } finally {
      const video = p.video();
      await context.close();
      await video.saveAs(".qa/" + prefix + "-" + width + ".webm");
      await video.delete();
    }
  }
} finally {
  await browser.close();
}
