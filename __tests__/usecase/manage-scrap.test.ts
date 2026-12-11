import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createScrap } from "../../domain/scrap/scrap.ts";
import { createGeneration } from "../../domain/generation/generation.ts";
import { createCreation } from "../../domain/creation/creation.ts";
import { deleteScrapUseCase } from "../../usecase/delete-scrap.ts";
import { getScrapUseCase } from "../../usecase/get-scrap.ts";
import { updateScrapUseCase } from "../../usecase/update-scrap.ts";
import {
  FailingScrapRepository,
  FakeImageStorage,
  InMemoryGenerationRepository,
  InMemoryScrapRepository,
  RecordingLogger,
  user,
} from "../support/fakes.ts";

const scrap = createScrap({
  id: "scrap-1",
  userId: user.id,
  name: "Linen",
  description: "",
  color: "Oat",
  imageKey: `scraps/${user.id}/linen.jpg`,
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
});

function seeded() {
  const scraps = new InMemoryScrapRepository();
  scraps.items.push(scrap);
  return scraps;
}

describe("getScrapUseCase", () => {
  it("returns the scrap of the actor", async () => {
    const found = await getScrapUseCase({ scraps: seeded() })({
      actor: user,
      scrapId: "scrap-1",
    });
    assert.equal(found.id, "scrap-1");
  });

  it("does not reveal scraps of other users", async () => {
    await assert.rejects(
      getScrapUseCase({ scraps: seeded() })({
        actor: { id: "someone-else", email: "other@example.com" },
        scrapId: "scrap-1",
      }),
      /Scrap not found/,
    );
  });
});

describe("updateScrapUseCase", () => {
  it("saves the new details and status", async () => {
    const scraps = seeded();
    const logger = new RecordingLogger();

    const updated = await updateScrapUseCase({ scraps, logger })({
      actor: user,
      scrapId: "scrap-1",
      name: "Dark linen",
      description: "Almost over",
      color: "Navy",
      status: "low",
    });

    assert.equal(updated.status, "low");
    assert.equal(scraps.items[0]?.name, "Dark linen");
    assert.equal(scraps.items[0]?.imageKey, scrap.imageKey);
    assert.deepEqual(logger.messages("info"), ["scrap updated"]);
    assert.equal(logger.entries[0]?.context.scrapId, "scrap-1");
  });

  it("rejects invalid edits and leaves the scrap untouched", async () => {
    const scraps = seeded();
    await assert.rejects(
      updateScrapUseCase({ scraps, logger: new RecordingLogger() })({
        actor: user,
        scrapId: "scrap-1",
        name: " ",
        description: "",
        color: "",
        status: "available",
      }),
      /Scrap name is required/,
    );
    assert.equal(scraps.items[0]?.name, "Linen");
  });

  it("cannot edit another user's scrap", async () => {
    await assert.rejects(
      updateScrapUseCase({ scraps: seeded(), logger: new RecordingLogger() })({
        actor: { id: "someone-else", email: "other@example.com" },
        scrapId: "scrap-1",
        name: "Hijacked",
        description: "",
        color: "",
        status: "available",
      }),
      /Scrap not found/,
    );
  });
});

describe("deleteScrapUseCase", () => {
  function studyUsing(imageKey: string) {
    const creation = createCreation({
      id: "creation-1",
      userId: user.id,
      name: "Pouch",
      description: "",
      imageKey: `creations/${user.id}/pouch.jpg`,
      components: [{ id: "c1", name: "Body" }],
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
    });
    return createGeneration({
      id: "gen-1",
      userId: user.id,
      creation,
      imageKey: `generations/${user.id}/gen.jpg`,
      assignments: [
        {
          component: creation.components[0]!,
          scrap: { ...scrap, imageKey },
        },
      ],
      createdAt: new Date("2026-01-02T00:00:00.000Z"),
    });
  }

  it("removes the scrap and its photo", async () => {
    const scraps = seeded();
    const storage = new FakeImageStorage();
    const logger = new RecordingLogger();

    await deleteScrapUseCase({
      scraps,
      generations: new InMemoryGenerationRepository(),
      storage,
      logger,
    })({ actor: user, scrapId: "scrap-1" });

    assert.equal(scraps.items.length, 0);
    assert.deepEqual(storage.deleteCalls, [scrap.imageKey]);
    assert.deepEqual(logger.messages("info"), ["scrap deleted"]);
  });

  it("keeps the photo while a saved study still shows it", async () => {
    const scraps = seeded();
    const storage = new FakeImageStorage();
    const generations = new InMemoryGenerationRepository();
    await generations.create(studyUsing(scrap.imageKey));

    await deleteScrapUseCase({
      scraps,
      generations,
      storage,
      logger: new RecordingLogger(),
    })({ actor: user, scrapId: "scrap-1" });

    assert.equal(scraps.items.length, 0);
    assert.deepEqual(storage.deleteCalls, []);
  });

  it("fails for a scrap that does not exist", async () => {
    await assert.rejects(
      deleteScrapUseCase({
        scraps: new InMemoryScrapRepository(),
        generations: new InMemoryGenerationRepository(),
        storage: new FakeImageStorage(),
        logger: new RecordingLogger(),
      })({ actor: user, scrapId: "missing" }),
      /Scrap not found/,
    );
  });

  it("keeps the photo when the database delete fails", async () => {
    const scraps = new FailingScrapRepository();
    scraps.items.push(scrap);
    const storage = new FakeImageStorage();

    await assert.rejects(
      deleteScrapUseCase({
        scraps,
        generations: new InMemoryGenerationRepository(),
        storage,
        logger: new RecordingLogger(),
      })({ actor: user, scrapId: "scrap-1" }),
      /database unavailable/,
    );
    assert.deepEqual(storage.deleteCalls, []);
  });
});
