import type { Scrap } from "../scrap/scrap.ts";
import type { Creation, CreationComponent } from "../creation/creation.ts";
import { NotFoundError, ValidationError } from "../shared/errors.ts";

export type ScrapSelection = Readonly<{
  componentId: string;
  scrapId: string;
}>;

export type GenerationAssignment = Readonly<{
  component: CreationComponent;
  scrap: Scrap;
}>;

type GenerationComponent = Readonly<{
  id: string;
  componentId: string;
  componentName: string;
  scrapId: string;
  scrapName: string;
  scrapImageKey: string;
  position: number;
}>;

export type Generation = Readonly<{
  id: string;
  userId: string;
  creationId: string;
  creationName: string;
  /** Optional custom title chosen by the user; empty when none was given. */
  title: string;
  /** Snapshot of the original creation photo. Empty when it is unknown. */
  creationImageKey: string;
  imageKey: string;
  components: readonly GenerationComponent[];
  createdAt: Date;
}>;

export type PlanGenerationInput = Readonly<{
  creation: Creation;
  scraps: readonly Scrap[];
  selections: readonly ScrapSelection[];
}>;

export type CreateGenerationInput = Readonly<{
  id: string;
  userId: string;
  creation: Creation;
  imageKey: string;
  assignments: readonly GenerationAssignment[];
  createdAt: Date;
  title?: string;
}>;

const MAX_TITLE_LENGTH = 120;

/** The title shown to users: the custom one, or the creation name. */
export function generationTitle(
  generation: Pick<Generation, "title" | "creationName">,
): string {
  return generation.title || generation.creationName;
}

export function planGeneration(
  input: PlanGenerationInput,
): readonly GenerationAssignment[] {
  const components = new Map(
    input.creation.components.map((component) => [component.id, component]),
  );
  const scraps = new Map(input.scraps.map((scrap) => [scrap.id, scrap]));
  const selected = new Map<string, Scrap>();

  for (const selection of input.selections) {
    const component = components.get(selection.componentId);
    if (!component) {
      throw new ValidationError(
        "generation.unknownComponent",
        "The selection contains an unknown creation component.",
      );
    }
    if (selected.has(selection.componentId)) {
      throw new ValidationError(
        "generation.componentSelectedTwice",
        `Component "${component.name}" was selected more than once.`,
        { name: component.name },
      );
    }

    const scrap = scraps.get(selection.scrapId);
    if (!scrap) {
      throw new ValidationError(
        "generation.scrapNotInCatalog",
        "One of the selected scraps is not in your catalog.",
      );
    }
    if (scrap.userId !== input.creation.userId) {
      throw new ValidationError(
        "generation.scrapNotOwned",
        "One of the selected scraps does not belong to this workshop.",
      );
    }

    selected.set(selection.componentId, scrap);
  }

  if (selected.size !== input.creation.components.length) {
    throw new ValidationError(
      "generation.scrapRequired",
      "Choose a scrap for every component.",
    );
  }

  return [...input.creation.components]
    .sort((left, right) => left.position - right.position)
    .map((component) => {
      const scrap = selected.get(component.id);
      if (!scrap) {
        throw new NotFoundError(
          "generation.noScrapForComponent",
          `No scrap selected for component "${component.name}".`,
          { name: component.name },
        );
      }
      return { component, scrap };
    });
}

export function createGeneration(input: CreateGenerationInput): Generation {
  const id = input.id.trim();
  if (!id) {
    throw new ValidationError("generation.idRequired", "Generation id is required.");
  }

  const title = (input.title ?? "").trim();
  if ([...title].length > MAX_TITLE_LENGTH) {
    throw new ValidationError(
      "generation.titleTooLong",
      `The title must be at most ${MAX_TITLE_LENGTH} characters.`,
      { max: MAX_TITLE_LENGTH },
    );
  }

  const imageKey = input.imageKey.trim();
  if (!imageKey) {
    throw new ValidationError(
      "generation.imageRequired",
      "A generation image is required.",
    );
  }

  if (input.assignments.length === 0) {
    throw new ValidationError(
      "generation.componentsRequired",
      "A generation needs at least one component.",
    );
  }

  const components = input.assignments.map((assignment, index) => ({
    id: `${id}-${index + 1}`,
    componentId: assignment.component.id,
    componentName: assignment.component.name,
    scrapId: assignment.scrap.id,
    scrapName: assignment.scrap.name,
    scrapImageKey: assignment.scrap.imageKey,
    position: index,
  }));

  return {
    id,
    userId: input.userId,
    creationId: input.creation.id,
    creationName: input.creation.name,
    title,
    creationImageKey: input.creation.imageKey,
    imageKey,
    components,
    createdAt: input.createdAt,
  };
}

/**
 * Reorders generations so those of the same creation sit next to each other.
 * Groups follow the position of their first (newest) item and the relative
 * order inside each group is preserved.
 */
export function groupByCreation<T extends Readonly<{ creationId: string }>>(
  generations: readonly T[],
): readonly T[] {
  const groups = new Map<string, T[]>();
  for (const generation of generations) {
    const group = groups.get(generation.creationId);
    if (group) {
      group.push(generation);
    } else {
      groups.set(generation.creationId, [generation]);
    }
  }
  return [...groups.values()].flat();
}
