import type { CollectionConfig, Validate } from "payload";
import { AGES } from "@/lib/api/schemas";
import { AREAS } from "@/lib/areas";
import { draftAccess, drafts, linkFields, openAccess, refreshHooks, searchField, seeOnSite, slugField } from "../shared";

const group = "Conteúdo do site";
const dateTime = { pickerAppearance: "dayAndTime" as const, displayFormat: "dd/MM/yyyy HH:mm", timeFormat: "HH:mm" };

/** O fim não pode vir antes do início. */
const afterStart: Validate = (v, { siblingData }) => {
  const start = (siblingData as { startsAt?: string }).startsAt;
  return !v || !start || new Date(v as string) >= new Date(start) || "O fim precisa ser depois do início.";
};

const COLORS: Record<(typeof AREAS)[number], string> = {
  inicio: "Grená suave", reservas: "Verde (Esportes)", info: "Azul-esverdeado (Notícias)", externos: "Lilás (Fotos)", freela: "Laranja (Agenda)",
  compras: "Areia (O Clube)", cartao: "Azul-ardósia (Administração)", placar: "Verde-oliva (Projetos CBC)", lara: "Rosa (Contato)", portaria: "Azul (Localização)",
};
const ICONS = { trophy: "Troféu", bolt: "Raio", star: "Estrela", sun: "Sol", users: "Pessoas", drop: "Gota", shield: "Escudo", grid: "Tabuleiro" };

export const News: CollectionConfig = {
  slug: "news",
  labels: { singular: "Notícia", plural: "Notícias" },
  admin: { group, components: seeOnSite, useAsTitle: "title", defaultColumns: ["title", "category", "publishedAt", "_status"] },
  defaultSort: "-publishedAt",
  versions: drafts, access: draftAccess, hooks: refreshHooks,
  fields: [
    { name: "title", label: "Título", type: "text", required: true },
    { name: "excerpt", label: "Resumo", type: "textarea", required: true, maxLength: 300 },
    { name: "cover", label: "Foto de capa", type: "upload", relationTo: "media" },
    { name: "body", label: "Texto", type: "richText", required: true },
    { name: "category", label: "Categoria", type: "relationship", relationTo: "news-categories", required: true, admin: { position: "sidebar" } },
    { name: "publishedAt", label: "Data de publicação", type: "date", required: true, defaultValue: () => new Date().toISOString(), admin: { position: "sidebar", date: dateTime, description: "Com data futura, a notícia só aparece no site a partir dela." } },
    slugField(),
    searchField("title", "excerpt"),
  ],
};

export const NewsCategories: CollectionConfig = {
  slug: "news-categories",
  labels: { singular: "Categoria de notícia", plural: "Categorias de notícia" },
  admin: { group, useAsTitle: "name", description: "A ordem daqui é a dos filtros do site: arraste para mudar." },
  orderable: true, access: openAccess, hooks: refreshHooks,
  fields: [{ name: "name", label: "Nome", type: "text", required: true }, slugField("name")],
};

export const Events: CollectionConfig = {
  slug: "events",
  labels: { singular: "Evento", plural: "Agenda (eventos)" },
  admin: { group, components: seeOnSite, useAsTitle: "title", defaultColumns: ["title", "startsAt", "place", "_status"] },
  defaultSort: "-startsAt",
  versions: drafts, access: draftAccess, hooks: refreshHooks,
  fields: [
    { name: "title", label: "Nome do evento", type: "text", required: true },
    { type: "row", fields: [
      { name: "startsAt", label: "Início", type: "date", required: true, index: true, admin: { date: dateTime } },
      { name: "endsAt", label: "Fim", type: "date", validate: afterStart as never, admin: { date: dateTime } },
    ] },
    { name: "place", label: "Local", type: "text", required: true },
    { name: "summary", label: "Descrição", type: "textarea", required: true },
    { name: "image", label: "Foto ou arte", type: "upload", relationTo: "media" },
    { name: "free", label: "Entrada gratuita", type: "checkbox", defaultValue: false },
    { name: "links", label: "Botões (ingresso, inscrição)", labels: { singular: "Botão", plural: "Botões" }, type: "array", maxRows: 4, fields: linkFields(true) },
    slugField(),
  ],
};

export const Galleries: CollectionConfig = {
  slug: "galleries",
  labels: { singular: "Galeria", plural: "Fotos (galerias)" },
  admin: { group, components: seeOnSite, useAsTitle: "title", defaultColumns: ["title", "date", "event", "_status"] },
  defaultSort: "-date",
  versions: drafts, access: draftAccess, hooks: refreshHooks,
  fields: [
    { name: "title", label: "Título", type: "text", required: true },
    { name: "date", label: "Data", type: "date", required: true, admin: { date: { pickerAppearance: "dayOnly", displayFormat: "dd/MM/yyyy" } } },
    { name: "photos", label: "Fotos", type: "upload", relationTo: "media", hasMany: true, admin: { description: "Dá para enviar várias de uma vez e arrastar para mudar a ordem." } },
    { name: "cover", label: "Capa", type: "upload", relationTo: "media", admin: { description: "Vazio: usa a primeira foto." } },
    { name: "event", label: "Evento", type: "relationship", relationTo: "events", admin: { position: "sidebar" } },
    { name: "news", label: "Notícias ligadas", type: "relationship", relationTo: "news", hasMany: true, admin: { position: "sidebar" } },
    slugField(),
  ],
};

export const Sports: CollectionConfig = {
  slug: "sports",
  labels: { singular: "Modalidade", plural: "Esportes (modalidades)" },
  admin: { group, components: seeOnSite, useAsTitle: "name", defaultColumns: ["name", "ages", "_status"] },
  defaultSort: "name",
  versions: drafts, access: draftAccess, hooks: refreshHooks,
  fields: [
    { name: "name", label: "Nome", type: "text", required: true },
    { name: "summary", label: "Descrição curta", type: "textarea", maxLength: 200, admin: { description: "Aparece no cartão e no topo da página." } },
    { name: "image", label: "Foto", type: "upload", relationTo: "media" },
    { name: "details", label: "Turmas, horários e valores em texto", type: "richText", admin: { description: "Texto livre da página. Se preencher as tabelas de turmas e valores, abaixo, apague daqui o que ficar repetido." } },
    { name: "ages", label: "Faixas de idade", type: "select", hasMany: true, options: AGES.map((a) => ({ label: a, value: a })) },
    { name: "classes", label: "Turmas", labels: { singular: "Turma", plural: "Turmas" }, type: "array", fields: [
      { type: "row", fields: [
        { name: "day", label: "Dias", type: "text", required: true, admin: { placeholder: "Segunda e quarta" } },
        { name: "time", label: "Horário", type: "text", required: true, admin: { placeholder: "08:00–09:00" } },
        { name: "ages", label: "Idade", type: "text", admin: { placeholder: "7 a 12 anos" } },
      ] },
      { type: "row", fields: [{ name: "teacher", label: "Professor", type: "text" }, { name: "place", label: "Local", type: "text" }] },
    ] },
    { name: "prices", label: "Valores", labels: { singular: "Valor", plural: "Valores" }, type: "array", fields: [
      { name: "label", label: "Plano", type: "text", required: true, admin: { placeholder: "Mensalidade, 2x por semana" } },
      { type: "row", fields: [
        { name: "member", label: "Sócio (R$)", type: "number", min: 0, required: true },
        { name: "nonMember", label: "Não sócio (R$)", type: "number", min: 0, required: true },
        { name: "enrollment", label: "Matrícula (R$)", type: "number", min: 0 },
      ] },
    ] },
    { name: "icon", label: "Ícone", type: "select", required: true, defaultValue: "trophy", options: Object.entries(ICONS).map(([value, label]) => ({ value, label })), admin: { position: "sidebar" } },
    slugField("name"),
  ],
};

export const Highlights: CollectionConfig = {
  slug: "highlights",
  labels: { singular: "Destaque", plural: "Destaques da home" },
  admin: { group, components: seeOnSite, useAsTitle: "title", defaultColumns: ["title", "startsAt", "endsAt", "_status"], description: "Carrossel do início. Arraste para mudar a ordem." },
  orderable: true, versions: drafts, access: draftAccess, hooks: refreshHooks,
  fields: [
    { name: "kicker", label: "Chamada curta", type: "text", admin: { placeholder: "Ingressos à venda" } },
    { name: "title", label: "Título", type: "text", required: true },
    { name: "description", label: "Descrição", type: "textarea" },
    { name: "image", label: "Imagem (sem texto na arte)", type: "upload", relationTo: "media" },
    { name: "imageMobile", label: "Imagem para celular", type: "upload", relationTo: "media", admin: { description: "Opcional. Sem ela, o site recorta a imagem principal." } },
    { name: "link", label: "Botão", type: "group", fields: linkFields(false) },
    { name: "color", label: "Cor", type: "select", options: AREAS.map((value) => ({ value, label: COLORS[value] })), admin: { position: "sidebar" } },
    { name: "startsAt", label: "Mostrar a partir de", type: "date", admin: { position: "sidebar", date: dateTime } },
    { name: "endsAt", label: "Mostrar até", type: "date", validate: afterStart as never, admin: { position: "sidebar", date: dateTime } },
  ],
};

export const Pages: CollectionConfig = {
  slug: "pages",
  labels: { singular: "Página", plural: "Páginas" },
  admin: { group, components: seeOnSite, useAsTitle: "title", defaultColumns: ["title", "section", "_status"], description: "Página publicada entra sozinha no menu do site. Arraste para mudar a ordem." },
  orderable: true, versions: drafts, access: draftAccess, hooks: refreshHooks,
  fields: [
    { name: "title", label: "Título", type: "text", required: true },
    { name: "image", label: "Foto do topo", type: "upload", relationTo: "media" },
    { name: "body", label: "Texto", type: "richText", required: true },
    { name: "section", label: "Parte do menu", type: "select", required: true, defaultValue: "o-clube", options: [{ label: "O Clube", value: "o-clube" }, { label: "Administração", value: "administracao" }], admin: { position: "sidebar" } },
    slugField(),
  ],
};

export const Faq: CollectionConfig = {
  slug: "faq",
  labels: { singular: "Dúvida", plural: "Dúvidas frequentes" },
  admin: { group, components: seeOnSite, useAsTitle: "question", description: "Arraste para mudar a ordem." },
  orderable: true, access: openAccess, hooks: refreshHooks,
  fields: [
    { name: "question", label: "Pergunta", type: "text", required: true },
    { name: "answer", label: "Resposta", type: "textarea", required: true },
  ],
};
