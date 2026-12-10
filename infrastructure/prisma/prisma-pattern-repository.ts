import type { Prisma, PrismaClient } from "@prisma/client";

import type { Pattern } from "../../domain/pattern/pattern.ts";
import type { PatternRepository } from "../../domain/pattern/pattern-repository.ts";

const withComponents = {
  components: { orderBy: { position: "asc" } },
} satisfies Prisma.PatternInclude;

type PatternRow = Prisma.PatternGetPayload<{
  include: typeof withComponents;
}>;

export class PrismaPatternRepository implements PatternRepository {
  private readonly prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async create(pattern: Pattern): Promise<void> {
    await this.prisma.pattern.create({
      data: {
        id: pattern.id,
        userId: pattern.userId,
        name: pattern.name,
        description: pattern.description,
        imageKey: pattern.imageKey,
        createdAt: pattern.createdAt,
        components: {
          create: pattern.components.map((component) => ({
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

  async listByUser(userId: string): Promise<readonly Pattern[]> {
    const rows = await this.prisma.pattern.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: withComponents,
    });
    return rows.map(toDomain);
  }

  async findById(id: string, userId: string): Promise<Pattern | null> {
    const row = await this.prisma.pattern.findFirst({
      where: { id, userId },
      include: withComponents,
    });
    return row ? toDomain(row) : null;
  }
}

function toDomain(row: PatternRow): Pattern {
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
