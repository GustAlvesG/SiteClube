import "server-only";
import config from "@payload-config";
import { AsyncLocalStorage } from "node:async_hooks";
import { draftMode, headers } from "next/headers";
import { getPayload, type TypedUser } from "payload";
import { cache } from "react";

/**
 * Pré-visualização de rascunhos. Exige duas coisas em cada visita: o modo rascunho do Next (ligado por /previa)
 * e uma sessão válida do painel. Saiu do painel, o rascunho deixa de aparecer mesmo com o cookie do modo ligado.
 */
export const previewUser = cache(async (): Promise<TypedUser | null> => {
  let on = false;
  try { on = (await draftMode()).isEnabled; } catch { /* fora de uma visita (build): não há prévia */ }
  if (!on) return null;
  const { user } = await (await getPayload({ config })).auth({ headers: await headers() });
  return user;
});

/** Quem está lendo durante a execução de uma leitura em prévia (src/lib/cms/index.ts). */
export const viewer = new AsyncLocalStorage<TypedUser>();
