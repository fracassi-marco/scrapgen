import { BetterAuthGateway } from "./auth/better-auth-gateway.ts";
import { readEnv } from "./env.ts";
import { createImageGenerator } from "./images/create-image-generator.ts";
import { createImageStorage } from "./images/create-image-storage.ts";
import { createLogger } from "./logger.ts";
import { getPrismaClient } from "./prisma/client.ts";
import { PrismaScrapRepository } from "./prisma/prisma-scrap-repository.ts";
import { PrismaGenerationRepository } from "./prisma/prisma-generation-repository.ts";
import { PrismaCreationRepository } from "./prisma/prisma-creation-repository.ts";
import { PrismaUserSettingsRepository } from "./prisma/prisma-user-settings-repository.ts";
import { systemClock, uuidGenerator } from "./system.ts";
import { createScrapUseCase } from "../usecase/create-scrap.ts";
import { getScrapUseCase } from "../usecase/get-scrap.ts";
import { updateScrapUseCase } from "../usecase/update-scrap.ts";
import { deleteScrapUseCase } from "../usecase/delete-scrap.ts";
import { updateCreationUseCase } from "../usecase/update-creation.ts";
import { deleteCreationUseCase } from "../usecase/delete-creation.ts";
import { createCreationUseCase } from "../usecase/create-creation.ts";
import { generateItemUseCase } from "../usecase/generate-item.ts";
import { getGenerationUseCase } from "../usecase/get-generation.ts";
import { getCreationUseCase } from "../usecase/get-creation.ts";
import { listScrapsUseCase } from "../usecase/list-scraps.ts";
import { listGenerationsUseCase } from "../usecase/list-generations.ts";
import { listCreationsUseCase } from "../usecase/list-creations.ts";
import { registerUseCase } from "../usecase/register.ts";
import { signInUseCase } from "../usecase/sign-in.ts";
import { getUserSettingsUseCase } from "../usecase/get-user-settings.ts";
import { updateUserSettingsUseCase } from "../usecase/update-user-settings.ts";

const env = readEnv();
const logger = createLogger();
const prisma = getPrismaClient();

const scraps = new PrismaScrapRepository(prisma);
const creations = new PrismaCreationRepository(prisma);
const generations = new PrismaGenerationRepository(prisma);
const settings = new PrismaUserSettingsRepository(prisma);
const storage = createImageStorage(logger);
const generator = createImageGenerator(env, storage, logger);

const auth = new BetterAuthGateway();

export const useCases = {
  signIn: signInUseCase({ auth, logger }),
  register: registerUseCase({ auth, logger }),
  getUserSettings: getUserSettingsUseCase({ settings }),
  updateUserSettings: updateUserSettingsUseCase({ settings, logger }),
  listScraps: listScrapsUseCase({ scraps }),
  createScrap: createScrapUseCase({
    scraps,
    storage,
    ids: uuidGenerator,
    clock: systemClock,
    logger,
  }),
  getScrap: getScrapUseCase({ scraps }),
  updateScrap: updateScrapUseCase({ scraps, logger }),
  deleteScrap: deleteScrapUseCase({ scraps, generations, storage, logger }),
  listCreations: listCreationsUseCase({ creations }),
  getCreation: getCreationUseCase({ creations }),
  createCreation: createCreationUseCase({
    creations,
    storage,
    ids: uuidGenerator,
    clock: systemClock,
    logger,
  }),
  updateCreation: updateCreationUseCase({
    creations,
    ids: uuidGenerator,
    logger,
  }),
  deleteCreation: deleteCreationUseCase({
    creations,
    generations,
    storage,
    logger,
  }),
  listGenerations: listGenerationsUseCase({ generations }),
  getGeneration: getGenerationUseCase({ generations }),
  generateItem: generateItemUseCase({
    creations,
    scraps,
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
