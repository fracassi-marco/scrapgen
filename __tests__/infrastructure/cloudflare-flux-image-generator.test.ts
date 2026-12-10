import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Scrap } from "../../domain/scrap/scrap.ts";
import type { ImageGenerationRequest } from "../../domain/generation/image-generator.ts";
import { createCreation } from "../../domain/creation/creation.ts";
import {
  buildGenerativeFluxPrompt,
  parseWorkersAiImage,
} from "../../infrastructure/images/cloudflare-flux-image-generator.ts";

const creation = createCreation({
  id: "creation-1",
  userId: "user-1",
  name: "Pouch",
  description: "",
  imageKey: "creations/user-1/pouch.jpg",
  components: [
    { id: "body", name: "Body", location: "the large bottom part" },
    { id: "closure", name: "  Closure  ", location: "the small flap on top" },
  ],
  createdAt: new Date("2026-03-01T09:00:00.000Z"),
});

function scrap(id: string, name: string): Scrap {
  return {
    id,
    userId: "user-1",
    name,
    description: "",
    color: "Oat",
    status: "available",
    imageKey: `scraps/user-1/${id}.jpg`,
    createdAt: new Date("2026-03-01T09:00:00.000Z"),
  };
}

const request: ImageGenerationRequest = {
  creation,
  assignments: [
    { component: creation.components[0]!, scrap: scrap("linen", "Linen") },
    { component: creation.components[1]!, scrap: scrap("canvas", "Canvas") },
  ],
};

function encodeJson(payload: unknown): Uint8Array {
  return new TextEncoder().encode(JSON.stringify(payload));
}

describe("buildGenerativeFluxPrompt", () => {
  it("maps each reference image to its scrap, component and location", () => {
    const prompt = buildGenerativeFluxPrompt(request);

    assert.match(
      prompt,
      /reference image 1 is Linen for the Body, located the large bottom part/,
    );
    assert.match(
      prompt,
      /reference image 2 is Canvas for the Closure, located the small flap on top/,
    );
  });

  it("omits the location clause when none was given", () => {
    const prompt = buildGenerativeFluxPrompt({
      ...request,
      assignments: [
        {
          component: { ...request.assignments[0]!.component, location: "" },
          scrap: scrap("linen", "Linen"),
        },
      ],
    });

    assert.match(prompt, /reference image 1 is Linen for the Body;?\./);
    assert.doesNotMatch(prompt, /located/);
  });

  it("keeps the silhouette and background", () => {
    const prompt = buildGenerativeFluxPrompt(request);

    assert.match(prompt, /leave the background unchanged/);
    assert.match(prompt, /do not change the shape/i);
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
