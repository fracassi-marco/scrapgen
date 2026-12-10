import type { Fabric as FabricRow, PrismaClient } from "@prisma/client";

import type { Fabric } from "../../domain/fabric/fabric.ts";
import type { FabricRepository } from "../../domain/fabric/fabric-repository.ts";

export class PrismaFabricRepository implements FabricRepository {
  private readonly prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async create(fabric: Fabric): Promise<void> {
    await this.prisma.fabric.create({
      data: {
        id: fabric.id,
        userId: fabric.userId,
        name: fabric.name,
        description: fabric.description,
        color: fabric.color,
        imageKey: fabric.imageKey,
        createdAt: fabric.createdAt,
      },
    });
  }

  async listByUser(userId: string): Promise<readonly Fabric[]> {
    const rows = await this.prisma.fabric.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
    return rows.map(toDomain);
  }

  async findByIds(
    ids: readonly string[],
    userId: string,
  ): Promise<readonly Fabric[]> {
    if (ids.length === 0) {
      return [];
    }
    const rows = await this.prisma.fabric.findMany({
      where: { id: { in: [...ids] }, userId },
    });
    return rows.map(toDomain);
  }
}

function toDomain(row: FabricRow): Fabric {
  return {
    id: row.id,
    userId: row.userId,
    name: row.name,
    description: row.description,
    color: row.color,
    imageKey: row.imageKey,
    createdAt: row.createdAt,
  };
}
