// Writes the site icons from the helmet in src/lib/logo.json:
//   src/app/icon.svg       browser tab (vector)
//   src/app/favicon.ico    16, 32 and 48 px, for browsers without SVG icons
//   src/app/apple-icon.png 180 px, iOS home screen
// The helmet sits on a white tile so it reads on light and dark tab bars alike
// (the logo's blue on a dark tab bar is too low in contrast on its own).
// Rendered by Chromium for clean anti-aliasing at each size. Re-run after a
// logo or colour change:   node scripts/make-icons.mjs
import { readFileSync, writeFileSync } from "node:fs";

import { chromium } from "@playwright/test";

const logo = JSON.parse(readFileSync("src/lib/logo.json", "utf8"));

// The helmet inside a square of `size`, `scale` of its height, centred.
function helmet(size, scale) {
  const h = size * scale;
  const w = (h * logo.width) / logo.height;
  const x = (size - w) / 2;
  const y = (size - h) / 2;
  return `<svg x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" viewBox="0 0 ${logo.width} ${logo.height}"><path fill="${logo.color}" d="${logo.d}"/></svg>`;
}

const tab = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#fff"/>${helmet(64, 0.86)}</svg>\n`;
const apple = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180"><rect width="180" height="180" fill="#fff"/>${helmet(180, 0.68)}</svg>`;

writeFileSync("src/app/icon.svg", tab);

const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,
});
const page = await browser.newPage();
async function png(svg, size) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`,
  );
  return page.screenshot({ omitBackground: true, type: "png" });
}

writeFileSync("src/app/apple-icon.png", await png(apple, 180));

// ICO with PNG-compressed entries (supported by every current browser).
const sizes = [16, 32, 48];
const images = [];
for (const s of sizes) images.push(await png(tab, s));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((s, i) => {
  const e = 6 + 16 * i;
  header.writeUInt8(s, e); // width
  header.writeUInt8(s, e + 1); // height
  header.writeUInt8(0, e + 2); // palette
  header.writeUInt8(0, e + 3); // reserved
  header.writeUInt16LE(1, e + 4); // colour planes
  header.writeUInt16LE(32, e + 6); // bits per pixel
  header.writeUInt32LE(images[i].length, e + 8);
  header.writeUInt32LE(offset, e + 12);
  offset += images[i].length;
});
writeFileSync("src/app/favicon.ico", Buffer.concat([header, ...images]));

await browser.close();
console.log("icon.svg, favicon.ico (16/32/48), apple-icon.png written");
