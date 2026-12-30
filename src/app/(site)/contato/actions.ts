"use server";

import config from "@payload-config";
import { headers } from "next/headers";
import { getPayload } from "payload";
import { ContactForm, KINDS, newProtocol, rateLimiter, type FieldName } from "@/lib/contact";

export type FormState = { protocol?: string; error?: string; fields?: Partial<Record<FieldName, string>>; values?: Partial<Record<FieldName, string>> };

const allow = rateLimiter(5, 10 * 60 * 1000);

export async function sendMessage(_prev: FormState, form: FormData): Promise<FormState> {
  const get = (k: string) => { const v = form.get(k); return typeof v === "string" ? v : ""; };
  const values = Object.fromEntries((["kind", "member", "registration", "name", "email", "phone", "message", "consent"] as const).map((k) => [k, get(k)])) as Record<FieldName, string>;

  const parsed = ContactForm.safeParse(values);
  if (!parsed.success) {
    const fields: FormState["fields"] = {};
    for (const i of parsed.error.issues) fields[i.path[0] as FieldName] ??= i.message;
    return { error: "Confira os campos marcados.", fields, values };
  }
  const { consent: _c, ...data } = parsed.data;
  const protocol = newProtocol(data.kind);
  // Campo escondido preenchido = robô. Responde como se tivesse dado certo, sem gravar.
  if (get("website")) return { protocol };

  // X-Real-IP é escrito pelo nginx (deploy/nginx.conf); o visitante não consegue forjar.
  if (!allow((await headers()).get("x-real-ip") ?? "local")) return { error: "Muitos envios seguidos. Tente de novo em alguns minutos.", values };

  try {
    const payload = await getPayload({ config });
    await payload.create({ collection: "messages", data: { ...data, protocol, status: "nova" } });
    // O aviso não leva o conteúdo: relato de ouvidoria se lê só no painel, com login.
    const to = data.kind === "ouvidoria" ? process.env.OUVIDORIA_EMAIL || process.env.CONTATO_EMAIL : process.env.CONTATO_EMAIL;
    if (process.env.SMTP_HOST && to) {
      await payload.sendEmail({ to, subject: `${KINDS[data.kind]}: nova mensagem ${protocol}`, text: `Chegou uma mensagem pelo site. Leia no painel: ${process.env.NEXT_PUBLIC_SITE_URL}/admin/collections/messages` })
        .catch((e: unknown) => console.error("[contato] aviso por e-mail:", e instanceof Error ? e.message : e));
    }
    return { protocol };
  } catch (e) {
    console.error("[contato] gravar:", e instanceof Error ? e.message : e);
    return { error: "Não conseguimos enviar agora. Tente de novo ou use o telefone e o e-mail desta página.", values };
  }
}
