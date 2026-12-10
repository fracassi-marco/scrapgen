import assert from "node:assert/strict";
import { describe, it } from "node:test";
import sharp from "sharp";

import { detectObjectMask } from "../../infrastructure/images/object-mask.ts";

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

describe("detectObjectMask", () => {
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
