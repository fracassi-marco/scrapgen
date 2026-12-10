import type { ScrapStatus } from "@/domain/scrap/scrap";

export type GenerateCreationOption = Readonly<{
  id: string;
  name: string;
  imageKey: string;
  components: readonly Readonly<{
    id: string;
    name: string;
  }>[];
}>;

export type GenerateScrapOption = Readonly<{
  id: string;
  name: string;
  color: string;
  status: ScrapStatus;
  imageKey: string;
}>;
