import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const dest = ".qa/mobile-393";
await mkdir(dest, { recursive: true });
const browser = await chromium.launch();
try {
  for (const [lang, home, menu, story, visit] of [
    ["id", "/", "/menu/", "/cerita/", "/kunjungi/"],
    ["en", "/en/", "/en/menu/", "/en/our-story/", "/en/visit/"],
  ]) {
    const p = await browser.newPage({
      viewport: { width: 393, height: 852 },
      isMobile: true,
      hasTouch: true,
      baseURL: "http://127.0.0.1:4321",
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(4600);
    const tap = (s) => p.locator(s).first().tap();
    const frame = async (name) => {
      await p.waitForTimeout(660);
      await p.screenshot({
        path: dest + "/" + lang + "-" + name + ".jpg",
        quality: 92,
      });
    };
    const center = async (s) => {
      await p
        .locator(s)
        .first()
        .evaluate((el) => el.scrollIntoView({ block: "center" }));
      await p.waitForTimeout(720);
    };
    const cdp = await p.context().newCDPSession(p);
    async function swipe(s) {
      const box = await p.locator(s).boundingBox();
      for (let i = 0; i <= 9; i++) {
        await p.waitForTimeout(24);
        await cdp.send("Input.dispatchTouchEvent", {
          type: i ? "touchMove" : "touchStart",
          touchPoints: [
            {
              x: box.x + box.width * (0.8 - i * 0.06),
              y: box.y + box.height * 0.5,
            },
          ],
        });
      }
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
    }
    async function ready(path) {
      await p.waitForURL("http://127.0.0.1:4321" + path);
      await p.waitForFunction(() => document.fonts.status === "loaded");
      await p.waitForTimeout(490);
    }
    await p.goto(home);
    await ready(home);
    await frame("home");
    await swipe(".scenery");
    await p.waitForSelector('[data-view="1"][aria-pressed=true]');
    await frame("landscape");
    await center(".kitchen .crop");
    await swipe(".kitchen .crop");
    await p.waitForFunction(() =>
      document
        .querySelector(".pairing-copy")
        .textContent.toLowerCase()
        .includes("tempe"),
    );
    await p.waitForTimeout(430);
    await tap('[data-dish-step="1"]');
    await p.waitForFunction(() =>
      document
        .querySelector(".pairing-copy")
        .textContent.toLowerCase()
        .includes("matcha"),
    );
    await frame("pairing");
    await center(".strip");
    await tap('[data-photo="0"]');
    await frame("gallery");
    await swipe("#large");
    await p.waitForFunction(
      () => document.querySelector("#large").alt === "Matcha Latte",
    );
    await tap("#close");
    await p.waitForSelector("#photo-view", { state: "hidden" });
    assert(await p.locator('[data-photo="0"]:focus').count());
    await p.evaluate(() => scrollTo(0, 0));
    await p.waitForTimeout(520);
    await tap("#toggle");
    await frame("nav");
    await tap("#toggle");
    await p.waitForSelector("#navigation", { state: "hidden" });
    await tap(".intro .button");
    await ready(menu);
    assert.equal(
      await p.locator(".tabs a[aria-current]").getAttribute("href"),
      "#drinks",
    );
    await p.waitForTimeout(430);
    await tap('[data-dish-step="1"]');
    await frame("menu");
    assert.equal(await p.innerText(".plate figcaption span"), "Matcha Latte");
    await tap('.tabs a[href="#snacks"]');
    await frame("category");
    await tap("#snacks .dish");
    await frame("dish");
    await tap(".dismiss");
    await p.waitForSelector("#tasting", { state: "hidden" });
    await p.goBack();
    await ready(menu);
    await p.goBack();
    await ready(home);
    await tap("#toggle");
    await p.waitForTimeout(610);
    await tap('#navigation a[href="' + story + '"]');
    await ready(story);
    await frame("story");
    await tap(".closing-panel a");
    await ready(visit);
    await frame("visit");
    await tap("summary");
    await frame("faq");
    await p.locator("summary").last().tap();
    await frame("answers");
    assert.equal(await p.locator("details[open]").count(), 2);
    await p.locator("summary").last().tap();
    await p.waitForSelector("details:last-of-type:not([open])");
    assert.equal(await p.locator("details[open]").count(), 1);
    await p.evaluate(() => scrollTo(0, 0));
    await p.waitForTimeout(500);
    await tap('[hreflang="' + (lang === "id" ? "en" : "id") + '"]');
    await ready(lang === "id" ? "/en/visit/" : "/kunjungi/");
    await p.goBack();
    await ready(visit);
    await p.emulateMedia({ reducedMotion: "reduce" });
    await tap("#toggle");
    await p.waitForSelector("#navigation a:focus");
    assert.equal(await p.evaluate(() => document.getAnimations().length), 0);
    await p.keyboard.press("Escape");
    assert(await p.locator("#toggle:focus").count());
    assert.deepEqual(errors, []);
    console.log(
      lang,
      "393 x 852 touch, featured copy, dialogs, navigation, Back and reduced motion passed",
    );
    await p.close();
  }
} finally {
  await browser.close();
}
