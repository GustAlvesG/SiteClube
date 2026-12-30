import config from "@payload-config";
import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { getPayload, type CollectionSlug } from "payload";
import { publicPath } from "@/lib/publicPath";
import { comBase } from "@/socio/utils/base-path";
import { PREVIEWABLE } from "@/cms/preview";

/**
 * Liga a pré-visualização e leva ao item: /previa?colecao=news&id=12. Só para quem está logado no painel.
 * Sem parâmetros, apenas religa o modo (usado pelo quadro da prévia a cada gravação).
 */
export async function GET(req: Request) {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: req.headers });
  if (!user) return new Response("Entre no painel para ver a pré-visualização.", { status: 401, headers: { "content-type": "text/plain; charset=utf-8" } });

  const q = new URL(req.url).searchParams;
  const collection = q.get("colecao"), id = q.get("id");
  if (!collection) { (await draftMode()).enable(); return new Response(null, { status: 204 }); }

  const doc = PREVIEWABLE.includes(collection) && id && /^\d+$/.test(id)
    ? await payload.findByID({ collection: collection as CollectionSlug, id, draft: true, depth: 0, user, overrideAccess: false, disableErrors: true })
    : null;
  const path = doc && publicPath(collection, doc as { slug?: string | null; section?: string | null });
  if (!path) return new Response("Item não encontrado.", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  (await draftMode()).enable();
  redirect(comBase(path)); // em rota (route.ts) o Next não acrescenta o prefixo sozinho
}
