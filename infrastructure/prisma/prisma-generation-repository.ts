import type { Prisma, PrismaClient } from "@prisma/client";

import type { Generation } from "../../domain/generation/generation.ts";
import type { GenerationRepository } from "../../domain/generation/generation-repository.ts";

const withComponents = {
  components: { orderBy: { position: "asc" } },
} satisfies Prisma.GenerationInclude;

type GenerationRow = Prisma.GenerationGetPayload<{
  include: typeof withComponents;
}>;

export class PrismaGenerationRepository implements GenerationRepository {
  private readonly prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async create(generation: Generation): Promise<void> {
    await this.prisma.generation.create({
      data: {
        id: generation.id,
        userId: generation.userId,
        creationId: generation.creationId,
        creationName: generation.creationName,
        title: generation.title,
        creationImageKey: generation.creationImageKey,
        imageKey: generation.imageKey,
        createdAt: generation.createdAt,
        components: {
          create: generation.components.map((component) => ({
            id: component.id,
            componentId: component.componentId,
            componentName: component.componentName,
            scrapId: component.scrapId,
            scrapName: component.scrapName,
            scrapImageKey: component.scrapImageKey,
            position: component.position,
          })),
        },
      },
    });
  }

  async isImageReferenced(imageKey: string, userId: string): Promise<boolean> {
    const count = await this.prisma.generation.count({
      where: {
        userId,
        OR: [
          { creationImageKey: imageKey },
          { components: { some: { scrapImageKey: imageKey } } },
        ],
      },
    });
    return count > 0;
  }

  async listByUser(userId: string): Promise<readonly Generation[]> {
    const rows = await this.prisma.generation.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: withComponents,
    });
    return rows.map(toDomain);
  }

  async findById(id: string, userId: string): Promise<Generation | null> {
    const row = await this.prisma.generation.findFirst({
      where: { id, userId },
      include: withComponents,
    });
    return row ? toDomain(row) : null;
  }
}

function toDomain(row: GenerationRow): Generation {
  return {
    id: row.id,
    userId: row.userId,
    creationId: row.creationId,
    creationName: row.creationName,
    title: row.title,
    creationImageKey: row.creationImageKey,
    imageKey: row.imageKey,
    createdAt: row.createdAt,
    components: row.components.map((component) => ({
      id: component.id,
      componentId: component.componentId,
      componentName: component.componentName,
      scrapId: component.scrapId,
      scrapName: component.scrapName,
      scrapImageKey: component.scrapImageKey,
      position: component.position,
    })),
  };
}
