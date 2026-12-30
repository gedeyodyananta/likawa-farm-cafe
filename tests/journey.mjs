import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
const prefix = process.env.TAKE || "journey";
const baseURL = "http://127.0.0.1:4321";
try {
  for (const width of process.env.WIDTH
    ? [Number(process.env.WIDTH)]
    : [393, 1440]) {
    const mobile = width < 600;
    const viewport = {
      width,
      height: width === 393 ? 852 : mobile ? 844 : 900,
    };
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
      await p.evaluate(() => document.fonts.ready);
      await wait(1050);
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
      await wait(1520);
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

      await settle();
      await wait(750);
      await tap('[data-view="1"]');
      await wait(1700);
      await tap('[data-view="0"]');
      await wait(1450);
      if (mobile) await scroll(".kitchen h2", 0.17);
      await scroll(".kitchen .dish");
      await inspect(".kitchen .dish", "#tasting");
      await scroll(".kitchen .plate");
      await tap('[data-dish-step="1"]');
      await wait(1120);
      await scroll(".forest .note");
      if (mobile) await scroll(".story-frame");
      await scroll(".gallery h2", 0.18);
      await scroll(".strip");
      await inspect('[data-photo="2"]', "#photo-view");
      await scroll(".dusk");

      await scroll(".farewell");
      async function navigate(path) {
        await p.mouse.wheel(0, -110);
        await wait(650);
        if (!mobile) {
          await tap(
            path === "/en/" ? ".brand" : '.direct a[href="' + path + '"]',
          );
        } else {
          await tap("#toggle");
          if (path === "/menu/") {
            await wait(1060);
            await tap("#toggle");
            await wait(730);
            await tap("#toggle");
          }
          await wait(1050);
          await tap('#navigation a[href="' + path + '"]');
        }
        await p.waitForURL(baseURL + path);
        await settle();
      }
      await navigate("/menu/");
      await tap('[data-dish-step="1"]');
      await wait(1200);
      await scroll(".tabs", 0.26);
      await tap('.tabs a[href="#snacks"]');
      await wait(1050);
      await inspect("#snacks .dish", "#tasting");
      await scroll("#rice");
      await p.mouse.wheel(0, -160);
      await wait(670);
      await tap("[hreflang=en]");
      await p.waitForURL("**/en/menu/#snacks");
      await settle();
      assert.equal(
        await p.innerText(".plate figcaption span"),
        "Tempe Mendoan",
      );
      await navigate("/en/our-story/");
      await scroll("article");
      await scroll(".closing-panel");
      await tap(".closing-panel a");
      await p.waitForURL("**/en/visit/");
      await settle();
      await scroll("summary");
      await tap("summary");
      await wait(1750);
      await tap("details:last-of-type summary");
      await wait(1400);
      await scroll(".questions", 0.74);
      await tap("details:last-of-type summary");
      await wait(700);
      await scroll(".farewell");
      await navigate("/en/");
      await tap("[hreflang=id]");
      await p.waitForURL(baseURL + "/");
      await settle();
      await wait(800);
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
