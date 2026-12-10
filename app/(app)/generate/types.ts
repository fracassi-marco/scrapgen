export type GeneratePatternOption = Readonly<{
  id: string;
  name: string;
  imageKey: string;
  components: readonly Readonly<{
    id: string;
    name: string;
  }>[];
}>;

export type GenerateFabricOption = Readonly<{
  id: string;
  name: string;
  color: string;
  imageKey: string;
}>;
