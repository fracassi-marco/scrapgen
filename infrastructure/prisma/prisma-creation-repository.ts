import type { Prisma, PrismaClient } from "@prisma/client";

import type { Creation } from "../../domain/creation/creation.ts";
import type { CreationRepository } from "../../domain/creation/creation-repository.ts";

const withComponents = {
  components: { orderBy: { position: "asc" } },
} satisfies Prisma.CreationInclude;

type CreationRow = Prisma.CreationGetPayload<{
  include: typeof withComponents;
}>;

export class PrismaCreationRepository implements CreationRepository {
  private readonly prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async create(creation: Creation): Promise<void> {
    await this.prisma.creation.create({
      data: {
        id: creation.id,
        userId: creation.userId,
        name: creation.name,
        description: creation.description,
        imageKey: creation.imageKey,
        createdAt: creation.createdAt,
        components: {
          create: creation.components.map((component) => ({
            id: component.id,
            name: component.name,
            regionX: component.region.x,
            regionY: component.region.y,
            regionWidth: component.region.width,
            regionHeight: component.region.height,
            position: component.position,
          })),
        },
      },
    });
  }

  async listByUser(userId: string): Promise<readonly Creation[]> {
    const rows = await this.prisma.creation.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: withComponents,
    });
    return rows.map(toDomain);
  }

  async findById(id: string, userId: string): Promise<Creation | null> {
    const row = await this.prisma.creation.findFirst({
      where: { id, userId },
      include: withComponents,
    });
    return row ? toDomain(row) : null;
  }
}

function toDomain(row: CreationRow): Creation {
  return {
    id: row.id,
    userId: row.userId,
    name: row.name,
    description: row.description,
    imageKey: row.imageKey,
    createdAt: row.createdAt,
    components: row.components.map((component) => ({
      id: component.id,
      name: component.name,
      region: {
        x: component.regionX,
        y: component.regionY,
        width: component.regionWidth,
        height: component.regionHeight,
      },
      position: component.position,
    })),
  };
}
