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
  imageKey: string;
}>;
