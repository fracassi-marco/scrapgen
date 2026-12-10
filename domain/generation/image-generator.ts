import type { Creation } from "../creation/creation.ts";
import type { GeneratedImage } from "../shared/ports.ts";
import type { GenerationAssignment } from "./generation.ts";

export type ImageGenerationRequest = Readonly<{
  creation: Creation;
  assignments: readonly GenerationAssignment[];
}>;

export type ImageGenerator = {
  generate(request: ImageGenerationRequest): Promise<GeneratedImage>;
};
