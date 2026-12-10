import type { Scrap as ScrapRow, PrismaClient } from "@prisma/client";

import { isScrapStatus, type Scrap } from "../../domain/scrap/scrap.ts";
import type { ScrapRepository } from "../../domain/scrap/scrap-repository.ts";

export class PrismaScrapRepository implements ScrapRepository {
  private readonly prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async create(scrap: Scrap): Promise<void> {
    await this.prisma.scrap.create({
      data: {
        id: scrap.id,
        userId: scrap.userId,
        name: scrap.name,
        description: scrap.description,
        color: scrap.color,
        status: scrap.status,
        imageKey: scrap.imageKey,
        createdAt: scrap.createdAt,
      },
    });
  }

  async update(scrap: Scrap): Promise<void> {
    await this.prisma.scrap.updateMany({
      where: { id: scrap.id, userId: scrap.userId },
      data: {
        name: scrap.name,
        description: scrap.description,
        color: scrap.color,
        status: scrap.status,
      },
    });
  }

  async delete(id: string, userId: string): Promise<void> {
    await this.prisma.scrap.deleteMany({ where: { id, userId } });
  }

  async findById(id: string, userId: string): Promise<Scrap | null> {
    const row = await this.prisma.scrap.findFirst({ where: { id, userId } });
    return row ? toDomain(row) : null;
  }

  async listByUser(userId: string): Promise<readonly Scrap[]> {
    const rows = await this.prisma.scrap.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
    return rows.map(toDomain);
  }

  async findByIds(
    ids: readonly string[],
    userId: string,
  ): Promise<readonly Scrap[]> {
    if (ids.length === 0) {
      return [];
    }
    const rows = await this.prisma.scrap.findMany({
      where: { id: { in: [...ids] }, userId },
    });
    return rows.map(toDomain);
  }
}

function toDomain(row: ScrapRow): Scrap {
  return {
    id: row.id,
    userId: row.userId,
    name: row.name,
    description: row.description,
    color: row.color,
    status: isScrapStatus(row.status) ? row.status : "available",
    imageKey: row.imageKey,
    createdAt: row.createdAt,
  };
}
