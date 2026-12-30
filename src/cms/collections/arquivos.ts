import path from "node:path";
import type { CollectionConfig } from "payload";
import { DOC_TYPES } from "@/lib/documents";
import { openAccess, refreshHooks } from "../shared";

/** Pasta dos envios: MEDIA_DIR no servidor (fora da versão publicada, para sobreviver às atualizações). */
const dir = (sub: string) => path.join(/*turbopackIgnore: true*/ path.resolve(/*turbopackIgnore: true*/ process.env.MEDIA_DIR || "media"), sub);

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Imagem", plural: "Imagens" },
  admin: { group: "Arquivos", useAsTitle: "filename", defaultColumns: ["filename", "alt", "updatedAt"] },
  access: openAccess, hooks: refreshHooks,
  upload: {
    staticDir: dir("imagens"),
    // Sem SVG: pode carregar script.
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
    focalPoint: true,
    // Foto de câmera entra com até 2400px: o arquivo original de vários MB não fica guardado.
    resizeOptions: { width: 2400, height: 2400, fit: "inside", withoutEnlargement: true },
  },
  fields: [{ name: "alt", label: "Descrição da imagem", type: "text", admin: { description: "O que a foto mostra, para quem usa leitor de tela. Vazio: o site usa o título da notícia, do evento ou da galeria." } }],
};

export const Documents: CollectionConfig = {
  slug: "documents",
  labels: { singular: "Documento", plural: "Documentos (PDF)" },
  admin: { group: "Arquivos", useAsTitle: "title", defaultColumns: ["title", "type", "year", "filename"], description: "Transparência, atas, projetos CBC e a revista Informa Clube. Todo documento daqui é público." },
  defaultSort: "-year",
  access: openAccess, hooks: refreshHooks,
  upload: { staticDir: dir("documentos"), mimeTypes: ["application/pdf"] },
  fields: [
    { name: "title", label: "Título", type: "text", required: true },
    { name: "type", label: "Tipo", type: "select", required: true, index: true, options: Object.entries(DOC_TYPES).map(([value, label]) => ({ value, label })) },
    { type: "row", fields: [
      { name: "year", label: "Ano", type: "number", min: 1940, max: 2100 },
      { name: "month", label: "Mês (balancetes)", type: "number", min: 1, max: 12 },
    ] },
    { name: "group", label: "Grupo", type: "text", admin: { description: "Só para Projetos CBC: junta os arquivos do mesmo edital (ex.: Edital 12)." } },
    // Endereço do arquivo no site antigo: links já divulgados continuam funcionando (src/app/site).
    { name: "legacyPath", type: "text", index: true, admin: { hidden: true } },
  ],
};
