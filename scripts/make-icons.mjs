// Draws resources/icon.ico from the logo. Needed only after the logo changed: `node scripts/make-icons.mjs`.
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const SIZES = [16, 20, 24, 32, 40, 48, 64, 128, 256];
const logo = `data:image/svg+xml;base64,${readFileSync('src/renderer/assets/logo.svg').toString('base64')}`;

const browser = await chromium.launch({ channel: 'msedge' });
const pictures = [];
for (const size of SIZES) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<body style="margin:0"><img src="${logo}" width="${size}" style="display:block">`);
  pictures.push(await page.screenshot({ omitBackground: true }));
  await page.close();
}
await browser.close();

// An icon file is a list of sizes and places, followed by the PNG pictures.
const head = Buffer.alloc(6 + 16 * SIZES.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(SIZES.length, 4);
let place = head.length;
SIZES.forEach((size, index) => {
  const entry = 6 + 16 * index;
  head.writeUInt8(size % 256, entry);
  head.writeUInt8(size % 256, entry + 1);
  head.writeUInt16LE(1, entry + 4);
  head.writeUInt16LE(32, entry + 6);
  head.writeUInt32LE(pictures[index].length, entry + 8);
  head.writeUInt32LE(place, entry + 12);
  place += pictures[index].length;
});
writeFileSync('resources/icon.ico', Buffer.concat([head, ...pictures]));
