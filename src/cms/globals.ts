import type { GlobalConfig } from "payload";
import { linkFields, loggedIn, refreshGlobal, seeOnSiteGlobal, validHref } from "./shared";

const access = { read: () => true, update: loggedIn };

export const HomeHero: GlobalConfig = {
  slug: "home-hero",
  label: "Topo da home",
  admin: { group: "Conteúdo do site", components: seeOnSiteGlobal, description: "Escreva {anos} em qualquer texto para mostrar a idade do Clube." },
  access, hooks: refreshGlobal,
  fields: [
    { name: "eyebrow", label: "Linha acima do título", type: "text", required: true },
    { name: "title", label: "Título", type: "textarea", required: true, admin: { description: "Enter quebra a linha." } },
    { name: "subtitle", label: "Subtítulo", type: "textarea" },
    { name: "ctas", label: "Botões", labels: { singular: "Botão", plural: "Botões" }, type: "array", maxRows: 2, fields: linkFields(true) },
    { name: "photos", label: "Fotos", labels: { singular: "Foto", plural: "Fotos" }, type: "array", minRows: 1, maxRows: 8, required: true, admin: { description: "Aparecem em ordem sorteada a cada visita." }, fields: [
      { name: "image", label: "Foto", type: "upload", relationTo: "media", required: true },
      { name: "caption", label: "Legenda", type: "text", required: true },
      { name: "text", label: "Texto especial", type: "textarea", admin: { description: "Opcional. Troca o subtítulo enquanto esta foto está na tela." } },
    ] },
  ],
};

export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  label: "Rodapé, horários e contatos",
  admin: { group: "Conteúdo do site", components: seeOnSiteGlobal },
  access, hooks: refreshGlobal,
  fields: [
    { name: "hours", label: "Horários", labels: { singular: "Horário", plural: "Horários" }, type: "array", required: true, fields: [
      { name: "label", label: "Setor", type: "text", required: true },
      { name: "lines", label: "Horários (um por linha)", type: "textarea", required: true },
    ] },
    { name: "phones", label: "Telefones (um por linha)", type: "textarea", required: true },
    { name: "whatsapp", label: "WhatsApp de atendimento", type: "text" },
    { name: "email", label: "E-mail", type: "email", required: true },
    { name: "units", label: "Unidades", labels: { singular: "Unidade", plural: "Unidades" }, type: "array", required: true, fields: [
      { type: "row", fields: [{ name: "name", label: "Nome", type: "text", required: true }, { name: "short", label: "Nome curto", type: "text", required: true }] },
      { name: "address", label: "Endereço", type: "text", required: true },
      { type: "row", fields: [{ name: "cep", label: "CEP", type: "text", required: true }, { name: "cnpj", label: "CNPJ", type: "text", required: true }] },
      { name: "mapUrl", label: "Link do mapa", type: "text", required: true, validate: validHref },
    ] },
    { name: "social", label: "Redes sociais", labels: { singular: "Rede", plural: "Redes" }, type: "array", fields: [
      { type: "row", fields: [{ name: "label", label: "Nome", type: "text", required: true }, { name: "url", label: "Endereço", type: "text", required: true, validate: validHref }] },
    ] },
    { name: "external", label: "Links dos sistemas parceiros", type: "group", fields: [
      { name: "memberPortal", label: "Portal do Sócio", type: "text", required: true, validate: validHref },
      // Sem uso desde a unificação com as reservas (o endereço antigo leva a este mesmo site). Escondido para não confundir; a coluna fica.
      { name: "spaces", label: "Aluguel de espaços", type: "text", required: true, validate: validHref, admin: { hidden: true } },
      { name: "tickets", label: "Ingressos", type: "text", required: true, validate: validHref },
    ] },
  ],
};
