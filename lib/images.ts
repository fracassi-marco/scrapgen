export function imageUrl(key: string): string {
  return `/api/images/${key.split("/").map(encodeURIComponent).join("/")}`;
}
