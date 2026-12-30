import { chromium, webkit, firefox } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
await mkdir(".qa", { recursive: true });
const paths = [
  "/",
  "/en/",
  "/menu/",
  "/en/menu/",
  "/cerita/",
  "/en/our-story/",
  "/kunjungi/",
  "/en/visit/",
  "/404.html",
];
const widths = [
  [320, 568],
  [360, 800],
  [393, 852],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
];
const errors = [];
const origin = "http://127.0.0.1:4321";
for (const engine of [chromium, firefox, webkit]) {
  const b = await engine.launch();
  try {
    const ctx = await b.newContext({
      reducedMotion: "reduce",
      baseURL: origin,
    });
    const p = await ctx.newPage();
    p.setDefaultTimeout(4500);
    p.on("console", (m) => {
      if (["error", "warning"].includes(m.type())) errors.push(m.text());
    });
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("response", (r) => {
      if (r.status() >= 400 && !r.url().endsWith("404.html"))
        errors.push(r.url());
    });
    for (const [i, path] of paths.entries()) {
      await p.goto(path);
      await p.evaluate(() => document.fonts.ready);
      assert.equal(await p.locator("h1").count(), 1);
      assert.match(
        await p.locator("meta[name=robots]").getAttribute("content"),
        /noindex/,
      );
      // Ensure private preview copy is not rendered in visible UI
      const bodyText = await p.locator("body").innerText();
      assert.doesNotMatch(bodyText, /pratinjau privat|private preview/i);
      assert.doesNotMatch(bodyText, /@likawafarmcafe/i);
      assert.equal(await p.locator(".directory img").count(), 0);
      const ig = 'a[href="https://www.instagram.com/likawafarmcafe/"]';
      const maps = 'a[href="https://maps.app.goo.gl/eftVtLtoJae2pZmA6"]';
      assert.equal(await p.locator("footer " + maps).count(), 1);
      assert.equal(await p.locator("footer " + ig).count(), 1);
      for (const link of await p.locator(ig).all()) {
        assert.equal(await link.locator("svg").count(), 1);
        assert.match(await link.textContent(), /Instagram/i);
      }
      if (path === "/kunjungi/" || path === "/en/visit/") {
        assert.equal(await p.locator("details").count(), 2);
        assert.equal(await p.locator(".visit " + maps).count(), 1);
        assert.equal(await p.locator("details + .questions " + ig).count(), 1);
      }
      const links = await p
        .locator("a")
        .evaluateAll((as) =>
          as.filter((a) => a.origin === location.origin).map((a) => a.pathname),
        );
      for (const href of links) {
        if (href.startsWith("/_astro/") && href.endsWith(".webp")) {
          const asset = await ctx.request.get(href);
          assert.equal(asset.status(), 200);
          assert.match(asset.headers()["content-type"], /image\/webp/);
        } else assert(paths.includes(href), href);
      }
      for (const [width, height] of engine === chromium
        ? widths
        : [widths[2], widths[7]]) {
        await p.setViewportSize({ width, height });
        if (
          await p.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          )
        )
          errors.push([path, width, "overflow"]);
        if (engine === chromium && [393, 1440].includes(width)) {
          await p.evaluate(() =>
            Promise.all(
              [...document.images]
                .filter((img) => !img.closest("dialog") && img.offsetWidth)
                .map((img) => {
                  img.loading = "eager";
                  return img.decode();
                }),
            ),
          );
          await p.screenshot({
            path: ".qa/" + i + "-" + width + ".jpg",
            fullPage: true,
          });
          const result = await new AxeBuilder({ page: p })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
            .analyze();
          for (const v of result.violations)
            errors.push([
              path,
              width,
              v.id,
              v.nodes[0].target,
              v.nodes[0].failureSummary,
            ]);
        }
      }
    }
    await p.setViewportSize({ width: 393, height: 852 });
    await p.goto("/");
    assert.equal(await p.locator("[data-step]").count(), 0);
    assert.equal(await p.locator(".quick").count(), 0);
    assert.equal(await p.locator(".zoom-badge").count(), 0);
    assert.equal(await p.locator(".directory a span").count(), 0);
    await p.keyboard.press("Tab");
    assert(await p.locator(".skip:focus").count());
    await p.click("#toggle");
    await p.waitForSelector("#navigation a:focus");
    await p.keyboard.press("Escape");
    assert(await p.locator("#toggle:focus").count());
    // Uniform 4:5 gallery lightbox check across multiple slides
    await p.click('[data-photo="1"]');
    await p.locator("#photo-view img").evaluate((img) => img.decode());
    const box1 = await p.locator("#photo-view .lightbox-frame").boundingBox();
    await p.keyboard.press("ArrowRight");
    await p.locator("#photo-view img").evaluate((img) => img.decode());
    const box2 = await p.locator("#photo-view .lightbox-frame").boundingBox();
    assert(Math.abs(box1.width / box1.height - 0.8) < 0.03);
    assert(Math.abs(box1.width - box2.width) < 1);
    assert(Math.abs(box1.height - box2.height) < 1);
    assert.match(await p.innerText("dialog span"), /Nasi Goreng Likawa/);
    await p.keyboard.press("Escape");
    assert(await p.locator('[data-photo="1"]:focus').count());
    await p.click('[data-photo="3"]');
    await p.click('[data-move="1"]');
    assert.match(await p.innerText("dialog span"), /Kopi/);
    await p.click('[data-move="-1"]');
    await p.click("#close");
    assert(await p.locator('[data-photo="3"]:focus').count());
    // Scroll up slightly to reveal smart-hide navbar
    await p.evaluate(() => window.scrollBy({ top: -180, behavior: "instant" }));
    await p.waitForSelector("header.site-header:not(.header-hidden)");
    await p.click("#toggle");
    await p.click('#navigation a[href="/menu/"]');
    for (const dish of await p.locator(".dish").all()) {
      await dish.click();
      await p.locator("#tasting[open] img").evaluate((img) => img.decode());
      assert.equal(
        await p.innerText("#dish-title"),
        await dish.getAttribute("data-name"),
      );
      await p.click("#tasting .dismiss");
    }
    await p.click('[href="#snacks"]');
    await p.waitForFunction(() => location.hash === "#snacks" && scrollY > 100);
    await p.waitForTimeout(80);
    await p.evaluate(() => window.scrollBy({ top: -160, behavior: "instant" }));
    await p.waitForSelector("header.site-header:not(.header-hidden)");
    await p.click("[hreflang=en]");
    await p.waitForURL("**/en/menu/#snacks");
    for (const id of ["snacks", "rice", "drinks"]) {
      const tab = p.locator('[href="#' + id + '"]');
      await tab.click();
      await p.waitForSelector(
        '.tabs a[aria-current="location"][href="#' + id + '"]',
      );
      const heading = await p.locator("#" + id + " h2").boundingBox();
      const bar = await p.locator(".tabs").boundingBox();
      assert(heading.y >= bar.y + bar.height - 1);
      assert(heading.y + heading.height < 852);
    }
    await p.goto("/en/visit/");
    await p.locator("summary").first().click();
    assert(await p.locator("details[open]").count());
    await p.locator("summary").last().click();
    assert.equal(await p.locator("details[open]").count(), 2);
    const missingPage = await ctx.newPage();
    const missing = await missingPage.goto("/missing/");
    assert.equal(missing.status(), 404);
    assert(await missingPage.locator("h1").count());
    console.log(engine.name(), "done", errors.slice(0, 3));
  } finally {
    await b.close();
  }
}
assert.deepEqual(errors, []);
