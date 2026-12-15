// Renders public/og.png (1200×630), the link-preview image used when a page
// has no image of its own. Uses the site's own font and colours, rendered by
// Chromium so Arabic is shaped correctly. Re-run after a brand change:
//   next dev -p 3200   (then)   node scripts/make-og-image.mjs
import { readFileSync } from "node:fs";

import { chromium } from "@playwright/test";

const logo = JSON.parse(readFileSync("src/lib/logo.json", "utf8"));

const base = process.argv[2] ?? "http://localhost:3200";
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,
});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(`${base}/ar`); // loads the site's CSS and self-hosted font
// After hydration: replacing the page earlier lets React render it back.
await page.waitForLoadState("networkidle");
await page.evaluate((logo) => {
  document.documentElement.classList.remove("dark");
  document.body.innerHTML = `
    <div style="position:fixed;inset:0;background:#005CFF;color:#fff;display:flex;flex-direction:column;justify-content:center;gap:28px;padding:0 96px" dir="rtl">
      <div style="display:flex;align-items:center;gap:28px">
        <div style="width:112px;height:112px;border-radius:24px;background:#fff;display:flex;align-items:center;justify-content:center"><svg height="88" viewBox="0 0 ${logo.width} ${logo.height}"><path fill="${logo.color}" d="${logo.d}"/></svg></div>
        <div style="font-size:104px;font-weight:700;line-height:1.1" dir="ltr">Fast Store</div>
      </div>
      <div style="font-size:44px;line-height:1.4;opacity:.95">منتجات وخدمات رقمية، بسهولة وأمان</div>
      <div style="display:flex;align-items:center;gap:20px;font-size:34px" dir="ltr">
        <span style="display:inline-block;width:72px;height:10px;border-radius:5px;background:#FF7A00"></span>
        <span style="font-weight:700">Digital products and services, simple and safe</span>
      </div>
    </div>`;
}, logo);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: "public/og.png" });
await browser.close();
console.log("public/og.png written");
