import type { Fabric } from "../fabric/fabric.ts";
import type { Pattern, PatternComponent } from "../pattern/pattern.ts";
import { NotFoundError, ValidationError } from "../shared/errors.ts";

export type FabricSelection = Readonly<{
  componentId: string;
  fabricId: string;
}>;

export type GenerationAssignment = Readonly<{
  component: PatternComponent;
  fabric: Fabric;
}>;

type GenerationComponent = Readonly<{
  id: string;
  componentId: string;
  componentName: string;
  fabricId: string;
  fabricName: string;
  fabricImageKey: string;
  position: number;
}>;

export type Generation = Readonly<{
  id: string;
  userId: string;
  patternId: string;
  patternName: string;
  imageKey: string;
  components: readonly GenerationComponent[];
  createdAt: Date;
}>;

export type PlanGenerationInput = Readonly<{
  pattern: Pattern;
  fabrics: readonly Fabric[];
  selections: readonly FabricSelection[];
}>;

export type CreateGenerationInput = Readonly<{
  id: string;
  userId: string;
  pattern: Pattern;
  imageKey: string;
  assignments: readonly GenerationAssignment[];
  createdAt: Date;
}>;

export function planGeneration(
  input: PlanGenerationInput,
): readonly GenerationAssignment[] {
  const components = new Map(
    input.pattern.components.map((component) => [component.id, component]),
  );
  const fabrics = new Map(input.fabrics.map((fabric) => [fabric.id, fabric]));
  const selected = new Map<string, Fabric>();

  for (const selection of input.selections) {
    const component = components.get(selection.componentId);
    if (!component) {
      throw new ValidationError(
        "The selection contains an unknown pattern component.",
      );
    }
    if (selected.has(selection.componentId)) {
      throw new ValidationError(
        `Component "${component.name}" was selected more than once.`,
      );
    }

    const fabric = fabrics.get(selection.fabricId);
    if (!fabric) {
      throw new ValidationError(
        "One of the selected fabrics is not in your catalog.",
      );
    }
    if (fabric.userId !== input.pattern.userId) {
      throw new ValidationError(
        "One of the selected fabrics does not belong to this workshop.",
      );
    }

    selected.set(selection.componentId, fabric);
  }

  if (selected.size !== input.pattern.components.length) {
    throw new ValidationError("Choose a fabric for every component.");
  }

  return [...input.pattern.components]
    .sort((left, right) => left.position - right.position)
    .map((component) => {
      const fabric = selected.get(component.id);
      if (!fabric) {
        throw new NotFoundError(
          `No fabric selected for component "${component.name}".`,
        );
      }
      return { component, fabric };
    });
}

export function createGeneration(input: CreateGenerationInput): Generation {
  const id = input.id.trim();
  if (!id) {
    throw new ValidationError("Generation id is required.");
  }

  const imageKey = input.imageKey.trim();
  if (!imageKey) {
    throw new ValidationError("A generation image is required.");
  }

  if (input.assignments.length === 0) {
    throw new ValidationError("A generation needs at least one component.");
  }

  const components = input.assignments.map((assignment, index) => ({
    id: `${id}-${index + 1}`,
    componentId: assignment.component.id,
    componentName: assignment.component.name,
    fabricId: assignment.fabric.id,
    fabricName: assignment.fabric.name,
    fabricImageKey: assignment.fabric.imageKey,
    position: index,
  }));

  return {
    id,
    userId: input.userId,
    patternId: input.pattern.id,
    patternName: input.pattern.name,
    imageKey,
    components,
    createdAt: input.createdAt,
  };
}
