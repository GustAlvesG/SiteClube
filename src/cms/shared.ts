import type { Access, CollectionAfterChangeHook, CollectionAfterDeleteHook, CollectionConfig, Field, FieldHook, GlobalConfig, PayloadRequest, TextFieldSingleValidation } from "payload";
import { revalidateTag } from "next/cache";
import { CMS_TAG } from "@/lib/cms/tag";
import { normalize, slugify } from "@/lib/text";

/* ---------- Acesso ---------- */

/** Sem níveis de permissão, por decisão do Clube (30/12/2026): quem entra no painel edita tudo. */
export const loggedIn: Access = ({ req }) => !!req.user;
/** Visitante só lê o que está publicado. */
export const publishedOrLoggedIn: Access = ({ req }) => (req.user ? true : { _status: { equals: "published" } });

export const openAccess: CollectionConfig["access"] = { read: () => true, create: loggedIn, update: loggedIn, delete: loggedIn };
export const draftAccess: CollectionConfig["access"] = { read: publishedOrLoggedIn, create: loggedIn, update: loggedIn, delete: loggedIn };
export const drafts: CollectionConfig["versions"] = { drafts: true, maxPerDoc: 20 };

/** Botão "Ver no site" ao lado de Salvar. */
export const seeOnSite = { edit: { beforeDocumentControls: ["/cms/admin/VerNoSite#VerNoSite"] } };
export const seeOnSiteGlobal = { elements: seeOnSite.edit };

/* ---------- Atualização do site ---------- */

/**
 * Salvou no painel, o site inteiro busca de novo na próxima visita. Uma etiqueta só (CMS_TAG): galeria aparece em
 * evento e notícia, imagem aparece em tudo; rastrear cada ligação seria frágil e o ganho, nenhum neste volume.
 * Scripts (carga, importação) rodam fora do Next e enviam context.noRevalidate.
 */
const refresh = (req: PayloadRequest) => {
  if (!req.context.noRevalidate) revalidateTag(CMS_TAG, { expire: 0 });
};
const afterChange: CollectionAfterChangeHook = ({ doc, req }) => { refresh(req); return doc; };
const afterDelete: CollectionAfterDeleteHook = ({ doc, req }) => { refresh(req); return doc; };
export const refreshHooks = { afterChange: [afterChange], afterDelete: [afterDelete] };
export const refreshGlobal: GlobalConfig["hooks"] = { afterChange: [({ doc, req }) => { refresh(req); return doc; }] };

/* ---------- Campos ---------- */

/** Slug nasce do título e nunca muda depois; repetido ganha -2, -3... */
const slugHook = (source: string): FieldHook => async ({ value, data, originalDoc, collection, req }) => {
  if (originalDoc?.slug) return originalDoc.slug;
  const base = slugify(value || data?.[source] || "") || "item";
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const { totalDocs } = await req.payload.count({ collection: collection!.slug, where: { slug: { equals: slug } }, req });
    if (!totalDocs) return slug;
  }
};
export const slugField = (source = "title"): Field => ({
  name: "slug", label: "Endereço", type: "text", unique: true, index: true,
  admin: { position: "sidebar", readOnly: true, description: "Criado sozinho a partir do nome. Não muda depois." },
  hooks: { beforeValidate: [slugHook(source)] },
});

/** Texto sem acento e em minúsculas, para a busca do site. */
export const searchField = (...sources: string[]): Field => ({
  name: "searchText", type: "text", admin: { hidden: true },
  hooks: { beforeChange: [({ data, originalDoc }) => normalize(sources.map((s) => data?.[s] ?? originalDoc?.[s] ?? "").join(" "))] },
});

export const validHref: TextFieldSingleValidation = (v, { required }) => {
  if (!v) return required ? "Informe o endereço do link." : true;
  return /^(\/(?!\/)|https:\/\/)/.test(v) || "Use um endereço completo (https://...) ou uma página do site (/eventos).";
};
export const linkFields = (required: boolean): Field[] => [
  { type: "row", fields: [
    { name: "label", label: "Texto do botão", type: "text", required },
    { name: "href", label: "Endereço", type: "text", required, validate: validHref, admin: { placeholder: "https://... ou /eventos" } },
  ] },
];
