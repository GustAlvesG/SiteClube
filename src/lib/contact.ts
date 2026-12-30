import { randomInt } from "node:crypto";
import { z } from "zod";

/** Fale Conosco e Ouvidoria: regras do formulário (os campos são os do site antigo). */
export const KINDS = { contato: "Fale conosco", ouvidoria: "Ouvidoria" } as const;
export type Kind = keyof typeof KINDS;

const text = (max: number) => z.string().trim().max(max, `Use no máximo ${max} caracteres.`);
export const ContactForm = z.object({
  kind: z.enum(["contato", "ouvidoria"]),
  member: z.enum(["sim", "nao"], { error: "Informe se você é sócio." }).transform((v) => v === "sim"),
  registration: text(30),
  name: text(120).min(3, "Informe seu nome completo."),
  email: text(160).pipe(z.email("Informe um e-mail válido.")),
  phone: text(30).refine((v) => !v || [10, 11].includes(v.replace(/\D/g, "").length), "Informe o número com DDD."),
  message: text(5000).min(10, "Escreva sua mensagem (pelo menos 10 letras)."),
  consent: z.literal("on", { error: "Marque para podermos responder." }),
});
export type FieldName = keyof z.input<typeof ContactForm>;

/** Sem 0/O e 1/I: o protocolo é ditado por telefone. */
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function newProtocol(kind: Kind, date = new Date()) {
  const code = Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
  return `${kind === "ouvidoria" ? "OUV" : "FAL"}-${date.getFullYear()}-${code}`;
}

/** Limite de envios por endereço, em memória: o site roda em um processo só. */
export function rateLimiter(max: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return (key: string, now = Date.now()) => {
    for (const [k, t] of hits) if (t[t.length - 1] <= now - windowMs) hits.delete(k);
    const recent = (hits.get(key) ?? []).filter((t) => t > now - windowMs);
    if (recent.length >= max) return false;
    hits.set(key, [...recent, now]);
    return true;
  };
}
