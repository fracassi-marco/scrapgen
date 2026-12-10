import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Fabric } from "../../domain/fabric/fabric.ts";
import type { ImageGenerationRequest } from "../../domain/generation/image-generator.ts";
import { createPattern } from "../../domain/pattern/pattern.ts";
import {
  buildFluxPrompt,
  buildGenerativeFluxPrompt,
  parseWorkersAiImage,
  selectStrategy,
} from "../../infrastructure/images/cloudflare-flux-image-generator.ts";

const pattern = createPattern({
  id: "pattern-1",
  userId: "user-1",
  name: "Pouch",
  description: "",
  imageKey: "patterns/user-1/pouch.jpg",
  components: [
    { id: "body", name: "Body" },
    { id: "closure", name: "  Closure  " },
  ],
  createdAt: new Date("2026-03-01T09:00:00.000Z"),
});

function fabric(id: string, name: string): Fabric {
  return {
    id,
    userId: "user-1",
    name,
    description: "",
    color: "Oat",
    imageKey: `fabrics/user-1/${id}.jpg`,
    createdAt: new Date("2026-03-01T09:00:00.000Z"),
  };
}

const request: ImageGenerationRequest = {
  pattern,
  assignments: [
    { component: pattern.components[0]!, fabric: fabric("linen", "Linen") },
    { component: pattern.components[1]!, fabric: fabric("canvas", "Canvas") },
  ],
};

function encodeJson(payload: unknown): Uint8Array {
  return new TextEncoder().encode(JSON.stringify(payload));
}

describe("buildFluxPrompt", () => {
  it("names every piece and its fabric", () => {
    const prompt = buildFluxPrompt(request);

    assert.match(prompt, /Body in Linen/);
    assert.match(prompt, /Closure in Canvas/);
  });

  it("asks to preserve the deterministic geometry", () => {
    const prompt = buildFluxPrompt(request);

    assert.match(prompt, /silhouette/);
    assert.match(prompt, /seams/);
    assert.match(prompt, /do not add or remove objects/i);
  });
});

describe("buildGenerativeFluxPrompt", () => {
  it("maps each reference image to its fabric and component", () => {
    const prompt = buildGenerativeFluxPrompt(request);

    assert.match(prompt, /reference image 1 is Linen for the Body/);
    assert.match(prompt, /reference image 2 is Canvas for the Closure/);
  });

  it("lets the model decide how to apply the fabric", () => {
    const prompt = buildGenerativeFluxPrompt(request);

    assert.match(prompt, /Decide yourself how each fabric wraps the object/);
    assert.match(prompt, /leave the background unchanged/);
    assert.match(prompt, /do not change the shape/i);
  });
});

describe("selectStrategy", () => {
  it("uses the generative strategy for up to three fabrics", () => {
    assert.equal(selectStrategy("generative", 1), "generative");
    assert.equal(selectStrategy("generative", 3), "generative");
  });

  it("falls back to refinement when there are too many references", () => {
    assert.equal(selectStrategy("generative", 4), "refine");
  });

  it("keeps refinement when configured explicitly", () => {
    assert.equal(selectStrategy("refine", 1), "refine");
  });
});

describe("parseWorkersAiImage", () => {
  it("passes raw image responses through", () => {
    const bytes = new Uint8Array([1, 2, 3]);

    assert.deepEqual(parseWorkersAiImage("image/png", bytes), bytes);
  });

  it("detects raw image bytes under a generic content type", () => {
    const bytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00]);

    assert.deepEqual(parseWorkersAiImage("application/octet-stream", bytes), bytes);
  });

  it("decodes the base64 image from a JSON envelope", () => {
    const body = encodeJson({
      success: true,
      result: { image: Buffer.from([9, 8, 7]).toString("base64") },
    });

    assert.deepEqual(parseWorkersAiImage("application/json", body), new Uint8Array([9, 8, 7]));
  });

  it("accepts a top-level base64 image", () => {
    const body = encodeJson({ image: Buffer.from([4, 5]).toString("base64") });

    assert.deepEqual(parseWorkersAiImage("application/json", body), new Uint8Array([4, 5]));
  });

  it("surfaces the API error message", () => {
    const body = encodeJson({
      success: false,
      errors: [{ message: "quota exceeded" }],
    });

    assert.throws(
      () => parseWorkersAiImage("application/json", body),
      /quota exceeded/,
    );
  });

  it("rejects responses without an image", () => {
    assert.throws(
      () => parseWorkersAiImage("application/json", encodeJson({ success: true })),
      /did not contain an image/,
    );
  });

  it("rejects unreadable bodies", () => {
    assert.throws(
      () => parseWorkersAiImage("application/json", new Uint8Array([0xff, 0x00])),
      /unreadable response/,
    );
  });
});
