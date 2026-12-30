import { documentByLegacyPath } from "@/lib/cms";
import { comBase, semBase } from "@/socio/utils/base-path";

/**
 * Endereços do site antigo (/site/...) sem redirecionamento próprio em next.config.ts.
 * PDF já divulgado (/site/assets/docs/x.pdf) leva ao mesmo documento no site novo; o resto, ao início.
 */
export async function GET(req: Request) {
  let path = "";
  try { path = semBase(decodeURIComponent(new URL(req.url).pathname)); } catch { /* endereço malformado */ }
  const isPdf = /^\/site\/assets\/.{1,300}\.pdf$/i.test(path);
  const to = isPdf ? await documentByLegacyPath(path) : null;
  if (isPdf && !to) return new Response("Documento não encontrado.", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  // Location relativa: atrás do nginx, req.url traz o endereço interno.
  return new Response(null, { status: to ? 301 : 302, headers: { Location: to ?? comBase("/") } });
}
