import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { localPath } from "@/lib/publicPath";
import { comBase } from "@/socio/utils/base-path";

/** Desliga a pré-visualização e abre a versão publicada: /previa/sair?para=/noticias/exemplo. */
export async function GET(req: Request) {
  (await draftMode()).disable();
  redirect(comBase(localPath(new URL(req.url).searchParams.get("para"))));
}
