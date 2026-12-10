import { isSafeImageKey } from "@/domain/shared/image-key.ts";
import { getCurrentUser } from "@/infrastructure/auth/session.ts";
import { services } from "@/infrastructure/container.ts";

const ALLOWED_FOLDERS = new Set(["fabrics", "patterns", "generations"]);

export async function GET(
  _request: Request,
  context: { params: Promise<{ key: string[] }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { key: segments } = await context.params;
  const key = segments.join("/");
  const [folder, ownerId] = segments;

  if (
    !isSafeImageKey(key) ||
    !folder ||
    !ALLOWED_FOLDERS.has(folder) ||
    ownerId !== user.id
  ) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const image = await services.storage.get(key);
    return new Response(new Uint8Array(image.bytes), {
      status: 200,
      headers: {
        "Content-Type": image.contentType,
        "Cache-Control": "private, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
