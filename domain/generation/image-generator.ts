import type { Pattern } from "../pattern/pattern.ts";
import type { GeneratedImage } from "../shared/ports.ts";
import type { GenerationAssignment } from "./generation.ts";

export type ImageGenerationRequest = Readonly<{
  pattern: Pattern;
  assignments: readonly GenerationAssignment[];
}>;

export type ImageGenerator = {
  generate(request: ImageGenerationRequest): Promise<GeneratedImage>;
};
