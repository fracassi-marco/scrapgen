import { MockAuthenticator } from "./auth/mock-authenticator.ts";
import { readEnv } from "./env.ts";
import { createImageGenerator } from "./images/create-image-generator.ts";
import { createImageStorage } from "./images/create-image-storage.ts";
import { createLogger } from "./logger.ts";
import { getPrismaClient } from "./prisma/client.ts";
import { PrismaFabricRepository } from "./prisma/prisma-fabric-repository.ts";
import { PrismaGenerationRepository } from "./prisma/prisma-generation-repository.ts";
import { PrismaPatternRepository } from "./prisma/prisma-pattern-repository.ts";
import { systemClock, uuidGenerator } from "./system.ts";
import { createFabricUseCase } from "../usecase/create-fabric.ts";
import { createPatternUseCase } from "../usecase/create-pattern.ts";
import { generateItemUseCase } from "../usecase/generate-item.ts";
import { getGenerationUseCase } from "../usecase/get-generation.ts";
import { getPatternUseCase } from "../usecase/get-pattern.ts";
import { listFabricsUseCase } from "../usecase/list-fabrics.ts";
import { listGenerationsUseCase } from "../usecase/list-generations.ts";
import { listPatternsUseCase } from "../usecase/list-patterns.ts";
import { signInUseCase } from "../usecase/sign-in.ts";

const env = readEnv();
const logger = createLogger();
const prisma = getPrismaClient();

const fabrics = new PrismaFabricRepository(prisma);
const patterns = new PrismaPatternRepository(prisma);
const generations = new PrismaGenerationRepository(prisma);
const storage = createImageStorage(logger);
const generator = createImageGenerator(env, storage, logger);

const authenticator = new MockAuthenticator({
  username: env.mockUsername,
  password: env.mockPassword,
  userId: "mock-user",
});

export const useCases = {
  signIn: signInUseCase({ authenticator, logger }),
  listFabrics: listFabricsUseCase({ fabrics }),
  createFabric: createFabricUseCase({
    fabrics,
    storage,
    ids: uuidGenerator,
    clock: systemClock,
    logger,
  }),
  listPatterns: listPatternsUseCase({ patterns }),
  getPattern: getPatternUseCase({ patterns }),
  createPattern: createPatternUseCase({
    patterns,
    storage,
    ids: uuidGenerator,
    clock: systemClock,
    logger,
  }),
  listGenerations: listGenerationsUseCase({ generations }),
  getGeneration: getGenerationUseCase({ generations }),
  generateItem: generateItemUseCase({
    patterns,
    fabrics,
    generations,
    generator,
    storage,
    ids: uuidGenerator,
    clock: systemClock,
    logger,
  }),
};

export const services = {
  logger,
  storage,
};
