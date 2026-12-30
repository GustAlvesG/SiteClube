import type { CollectionConfig, Field } from "payload";
import { loggedIn } from "../shared";

export const Users: CollectionConfig = {
  slug: "users",
  labels: { singular: "Usuário", plural: "Usuários" },
  auth: {
    maxLoginAttempts: 5, lockTime: 10 * 60 * 1000, tokenExpiration: 8 * 60 * 60,
    cookies: { secure: !!process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://") && process.env.NODE_ENV === "production", sameSite: "Lax" },
  },
  admin: { useAsTitle: "name", defaultColumns: ["name", "email"], group: "Sistema" },
  access: { read: loggedIn, create: loggedIn, update: loggedIn, delete: loggedIn },
  fields: [{ name: "name", label: "Nome", type: "text", required: true }],
};

/** O que o visitante escreveu não se edita; só a situação e as anotações. */
const sent = (f: Field): Field => ({ ...f, access: { update: () => false } }) as Field;

/** Fale Conosco e Ouvidoria. Só o servidor do site grava (src/app/(site)/contato/actions.ts); só quem tem login lê. */
export const Messages: CollectionConfig = {
  slug: "messages",
  labels: { singular: "Mensagem", plural: "Mensagens recebidas" },
  admin: { useAsTitle: "protocol", group: "Atendimento", defaultColumns: ["protocol", "kind", "name", "status", "createdAt"], description: "Contêm dados pessoais (LGPD): use só para responder e apague quando não precisar mais." },
  defaultSort: "-createdAt",
  access: { read: loggedIn, create: () => false, update: loggedIn, delete: loggedIn },
  fields: [
    { name: "status", label: "Situação", type: "select", required: true, defaultValue: "nova", options: [{ label: "Nova", value: "nova" }, { label: "Em andamento", value: "andamento" }, { label: "Respondida", value: "respondida" }], admin: { position: "sidebar" } },
    { name: "notes", label: "Anotações internas", type: "textarea", admin: { position: "sidebar" } },
    sent({ name: "protocol", label: "Protocolo", type: "text", unique: true, required: true }),
    sent({ name: "kind", label: "Canal", type: "select", required: true, options: [{ label: "Fale conosco", value: "contato" }, { label: "Ouvidoria", value: "ouvidoria" }] }),
    sent({ name: "name", label: "Nome", type: "text", required: true }),
    sent({ name: "email", label: "E-mail", type: "email", required: true }),
    sent({ name: "phone", label: "WhatsApp/Celular", type: "text" }),
    sent({ name: "member", label: "É sócio", type: "checkbox" }),
    sent({ name: "registration", label: "Matrícula", type: "text" }),
    sent({ name: "message", label: "Mensagem", type: "textarea", required: true }),
  ],
};
