import type { Prisma, PrismaClient } from "@prisma/client";

import {
  MATERIAL_UNITS,
  type Creation,
  type MaterialUnit,
} from "../../domain/creation/creation.ts";
import type { CreationRepository } from "../../domain/creation/creation-repository.ts";

const withComponents = {
  components: { orderBy: { position: "asc" } },
  materials: { orderBy: { position: "asc" } },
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
            location: component.location,
            position: component.position,
          })),
        },
        materials: {
          create: creation.materials.map(toMaterialData),
        },
      },
    });
  }

  async update(creation: Creation): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.creation.updateMany({
        where: { id: creation.id, userId: creation.userId },
        data: { name: creation.name, description: creation.description },
      }),
      this.prisma.creationComponent.deleteMany({
        where: { creationId: creation.id, creation: { userId: creation.userId } },
      }),
      this.prisma.creationComponent.createMany({
        data: creation.components.map((component) => ({
          id: component.id,
          name: component.name,
          location: component.location,
          position: component.position,
          creationId: creation.id,
        })),
      }),
      this.prisma.creationMaterial.deleteMany({
        where: { creationId: creation.id, creation: { userId: creation.userId } },
      }),
      this.prisma.creationMaterial.createMany({
        data: creation.materials.map((material) => ({
          ...toMaterialData(material),
          creationId: creation.id,
        })),
      }),
    ]);
  }

  async delete(id: string, userId: string): Promise<void> {
    await this.prisma.creation.deleteMany({ where: { id, userId } });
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

function toMaterialData(material: Creation["materials"][number]) {
  return {
    id: material.id,
    name: material.name,
    quantity: material.quantity,
    unit: material.unit,
    position: material.position,
  };
}

function toMaterialUnit(value: string): MaterialUnit {
  const unit = MATERIAL_UNITS.find((candidate) => candidate === value);
  return unit ?? "pcs";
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
      location: component.location,
      position: component.position,
    })),
    materials: row.materials.map((material) => ({
      id: material.id,
      name: material.name,
      quantity: material.quantity,
      unit: toMaterialUnit(material.unit),
      position: material.position,
    })),
  };
}
