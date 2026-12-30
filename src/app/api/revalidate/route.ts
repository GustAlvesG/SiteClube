import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { TAGS, type Tag } from "@/lib/api/schemas";

/**
 * Aviso de atualização (plano-integracao-api.md, 4.9). O sistema interno chama a cada criação,
 * edição, exclusão, publicação ou despublicação:
 *   POST /api/revalidate   Authorization: Bearer {REVALIDATE_TOKEN}   { "tags": ["news"] }
 * 204 = páginas com essas etiquetas atualizam na próxima visita; 401 = token errado;
 * 400 = corpo inválido ou etiqueta desconhecida; 503 = REVALIDATE_TOKEN não configurado.
 */
export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_TOKEN;
  if (!secret) return Response.json({ error: "not_configured", message: "REVALIDATE_TOKEN não configurado" }, { status: 503 });

  const sent = Buffer.from(req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "");
  const expected = Buffer.from(secret);
  if (sent.length !== expected.length || !timingSafeEqual(sent, expected)) {
    return Response.json({ error: "unauthorized", message: "Token inválido" }, { status: 401 });
  }

  let tags: unknown;
  try {
    tags = ((await req.json()) as { tags?: unknown }).tags;
  } catch {
    return Response.json({ error: "bad_request", message: "Corpo JSON inválido" }, { status: 400 });
  }
  const valid = Array.isArray(tags) && tags.length > 0 && tags.every((t) => (TAGS as readonly unknown[]).includes(t));
  if (!valid) {
    return Response.json({ error: "bad_request", message: `tags deve ser uma lista não vazia de: ${TAGS.join(", ")}` }, { status: 400 });
  }

  for (const t of new Set(tags as Tag[])) revalidateTag(t);
  return new Response(null, { status: 204 });
}
