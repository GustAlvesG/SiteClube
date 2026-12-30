import type { CollectionConfig, GlobalConfig, NumberFieldSingleValidation } from "payload";
import { BOARDS, GROUPS } from "@/lib/boards";
import { loggedIn, openAccess, refreshGlobal, refreshHooks, searchField, seeOnSite, seeOnSiteGlobal } from "../shared";

const group = "Poderes do Clube";
const isExPresident = (_: unknown, sibling: { group?: string }) => sibling?.group === "ex-presidente";
const from: NumberFieldSingleValidation = (v, { siblingData }) =>
  !isExPresident(null, siblingData as object) || v != null || "Informe o ano em que o mandato começou.";
const to: NumberFieldSingleValidation = (v, { siblingData }) => {
  const start = (siblingData as { from?: number }).from;
  return v == null || start == null || v >= start || "O fim do mandato não pode vir antes do início.";
};

/** Uma pessoa é cadastrada uma vez e pode estar em vários grupos. Os grupos ficam em src/lib/boards.ts. */
export const People: CollectionConfig = {
  slug: "people",
  labels: { singular: "Pessoa", plural: "Poderes (pessoas)" },
  admin: {
    group, components: seeOnSite, useAsTitle: "name", defaultColumns: ["name", "photo", "roles", "inMemoriam"], listSearchableFields: ["name", "searchText"],
    description: "Conselhos, diretoria, subdiretores, Comissão Fiscal, ex-presidentes e beneméritos. Cadastre cada pessoa uma vez só e diga em que grupos ela está.",
  },
  defaultSort: "name", access: openAccess, hooks: refreshHooks,
  fields: [
    { name: "name", label: "Nome", type: "text", required: true },
    { name: "photo", label: "Foto", type: "upload", relationTo: "media", admin: { description: "De frente, com o rosto no centro. Sem foto, o site mostra as iniciais." } },
    {
      name: "roles", label: "Onde participa", labels: { singular: "Grupo", plural: "Grupos" }, type: "array", required: true, minRows: 1,
      admin: {
        description: "Saiu de um grupo? Remova só a linha dele. No site, presidente e vice vêm primeiro e os demais em ordem alfabética.",
        components: { Cell: "/cms/admin/Grupos#GruposCell", RowLabel: "/cms/admin/Grupos#GrupoLabel" },
      },
      fields: [
        { type: "row", fields: [
          { name: "group", label: "Grupo", type: "select", required: true, options: GROUPS.map((g) => ({ label: g.one, value: g.key })) },
          { name: "role", label: "Cargo", type: "text", maxLength: 80, admin: { placeholder: "Presidente, Diretor Social…", description: "Opcional.", condition: (d, s) => !isExPresident(d, s) } },
        ] },
        { type: "row", fields: [
          { name: "from", label: "Início do mandato (ano)", type: "number", min: 1940, max: 2100, validate: from, admin: { condition: isExPresident } },
          { name: "to", label: "Fim do mandato (ano)", type: "number", min: 1940, max: 2100, validate: to, admin: { condition: isExPresident } },
        ] },
      ],
    },
    { name: "inMemoriam", label: "Pessoa falecida", type: "checkbox", defaultValue: false, admin: { position: "sidebar", description: "Mostra a fita de luto e “In memoriam” em todos os grupos da pessoa." } },
    searchField("name"),
  ],
};

/** Atribuições e composição, abaixo das pessoas de cada aba. O nome do campo é o endereço da aba com _ no lugar de -. */
export const textField = (slug: string) => slug.replaceAll("-", "_");
export const BoardTexts: GlobalConfig = {
  slug: "board-texts",
  label: "Poderes (textos das abas)",
  admin: { group, components: seeOnSiteGlobal, description: "Atribuições e composição de cada poder. Aparecem abaixo das pessoas; vazio, não aparece nada." },
  access: { read: () => true, update: loggedIn }, hooks: refreshGlobal,
  fields: [
    ...BOARDS.map((b) => ({ name: textField(b.slug), label: b.title, type: "richText" as const })),
    { name: "footer", label: "Texto no fim de todas as abas", type: "richText" },
  ],
};
