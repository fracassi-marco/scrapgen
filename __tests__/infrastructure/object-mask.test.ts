import assert from "node:assert/strict";
import { describe, it } from "node:test";
import sharp from "sharp";

import {
  detectObjectMask,
  removeUniformBackground,
} from "../../infrastructure/images/object-mask.ts";

async function studioPhoto(
  width: number,
  height: number,
  object: { left: number; top: number; width: number; height: number },
): Promise<Uint8Array> {
  const overlay = await sharp({
    create: {
      width: object.width,
      height: object.height,
      channels: 3,
      background: "#7d4b3a",
    },
  })
    .png()
    .toBuffer();

  const buffer = await sharp({
    create: { width, height, channels: 3, background: "#ffffff" },
  })
    .composite([{ input: overlay, left: object.left, top: object.top }])
    .jpeg()
    .toBuffer();

  return new Uint8Array(buffer);
}

async function alphaAt(png: Buffer, size: number, x: number, y: number): Promise<number> {
  const { data } = await sharp(png)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return data[(y * size + x) * 4 + 3] ?? 0;
}

async function photoWithHole(
  hole: number,
): Promise<Uint8Array> {
  const buffer = await sharp({
    create: { width: 400, height: 400, channels: 3, background: "#ffffff" },
  })
    .composite([
      {
        input: await sharp({
          create: { width: 200, height: 200, channels: 3, background: "#7d4b3a" },
        })
          .png()
          .toBuffer(),
        left: 100,
        top: 100,
      },
      {
        input: await sharp({
          create: { width: hole, height: hole, channels: 3, background: "#ffffff" },
        })
          .png()
          .toBuffer(),
        left: 200 - hole / 2,
        top: 200 - hole / 2,
      },
    ])
    .jpeg({ quality: 95 })
    .toBuffer();
  return new Uint8Array(buffer);
}

describe("detectObjectMask", () => {
  it("treats a large enclosed background area (like a backpack handle) as background", async () => {
    const mask = await detectObjectMask(await photoWithHole(60), 400);

    assert.ok(mask);
    assert.equal(await alphaAt(mask.png, 400, 200, 200), 0);
    assert.equal(await alphaAt(mask.png, 400, 120, 120), 255);
  });

  it("keeps a small light detail inside the object", async () => {
    const mask = await detectObjectMask(await photoWithHole(8), 400);

    assert.ok(mask);
    assert.equal(await alphaAt(mask.png, 400, 200, 200), 255);
  });

  it("keeps the object and drops a uniform studio background", async () => {
    const image = await studioPhoto(400, 400, {
      left: 100,
      top: 100,
      width: 200,
      height: 200,
    });

    const mask = await detectObjectMask(image, 400);

    assert.ok(mask);
    // 200×200 object on a 400×400 canvas is a quarter of the pixels.
    assert.ok(mask.coverage > 0.2 && mask.coverage < 0.3);
  });

  it("returns null when the whole frame is background", async () => {
    const blank = await sharp({
      create: { width: 400, height: 400, channels: 3, background: "#ffffff" },
    })
      .jpeg()
      .toBuffer();

    const mask = await detectObjectMask(new Uint8Array(blank), 400);

    assert.equal(mask, null);
  });

  it("drops a small separate object but keeps the main one", async () => {
    const big = await sharp({
      create: { width: 200, height: 200, channels: 3, background: "#333333" },
    })
      .png()
      .toBuffer();
    const small = await sharp({
      create: { width: 30, height: 30, channels: 3, background: "#33aa88" },
    })
      .png()
      .toBuffer();
    const photo = await sharp({
      create: { width: 600, height: 400, channels: 3, background: "#ffffff" },
    })
      .composite([
        { input: big, left: 300, top: 100 },
        { input: small, left: 50, top: 300 },
      ])
      .png()
      .toBuffer();

    const png = await removeUniformBackground(new Uint8Array(photo));
    assert.ok(png);
    const { data, info } = await sharp(png)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const alpha = (x: number, y: number): number =>
      data[(y * info.width + x) * 4 + 3] ?? 0;
    assert.equal(alpha(400, 200), 255);
    assert.equal(alpha(65, 315), 0);
  });

  it("returns null when there is no uniform background", async () => {
    const noisy = Buffer.alloc(400 * 400 * 3);
    for (let index = 0; index < noisy.length; index += 1) {
      noisy[index] = index % 251;
    }
    const image = await sharp(noisy, {
      raw: { width: 400, height: 400, channels: 3 },
    })
      .jpeg()
      .toBuffer();

    const mask = await detectObjectMask(new Uint8Array(image), 400);

    assert.equal(mask, null);
  });
});

describe("removeUniformBackground", () => {
  it("makes the background transparent and keeps the object", async () => {
    const photo = await studioPhoto(400, 300, {
      left: 100,
      top: 75,
      width: 200,
      height: 150,
    });
    const png = await removeUniformBackground(photo);
    assert.ok(png);

    const { data, info } = await sharp(png)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    assert.equal(info.width, 400);
    assert.equal(info.height, 300);
    const alpha = (x: number, y: number): number =>
      data[(y * info.width + x) * 4 + 3] ?? 0;
    assert.equal(alpha(5, 5), 0);
    assert.equal(alpha(200, 150), 255);
  });

  it("drops a small separate object but keeps the main one", async () => {
    const big = await sharp({
      create: { width: 200, height: 200, channels: 3, background: "#333333" },
    })
      .png()
      .toBuffer();
    const small = await sharp({
      create: { width: 30, height: 30, channels: 3, background: "#33aa88" },
    })
      .png()
      .toBuffer();
    const photo = await sharp({
      create: { width: 600, height: 400, channels: 3, background: "#ffffff" },
    })
      .composite([
        { input: big, left: 300, top: 100 },
        { input: small, left: 50, top: 300 },
      ])
      .png()
      .toBuffer();

    const png = await removeUniformBackground(new Uint8Array(photo));
    assert.ok(png);
    const { data, info } = await sharp(png)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const alpha = (x: number, y: number): number =>
      data[(y * info.width + x) * 4 + 3] ?? 0;
    assert.equal(alpha(400, 200), 255);
    assert.equal(alpha(65, 315), 0);
  });

  it("returns null when there is no uniform background", async () => {
    const pixels = Buffer.alloc(100 * 100 * 3);
    for (let index = 0; index < pixels.length; index += 1) {
      pixels[index] = (index * 97) % 256;
    }
    const noise = await sharp(pixels, {
      raw: { width: 100, height: 100, channels: 3 },
    })
      .png()
      .toBuffer();
    assert.equal(await removeUniformBackground(new Uint8Array(noise)), null);
  });
});
