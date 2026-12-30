import type { Doc, Faq, Page } from "../types";

// EXEMPLOS curtos para testes e layout. O conteúdo real está em src/cms/conteudo (carga inicial do banco).
export const pages: Page[] = [
  { slug: "historia", section: "o-clube", title: "História do Clube", image: null, body: "<p>Fundado em 19 de fevereiro de 1942.</p>" },
  { slug: "poderes-do-clube", section: "administracao", title: "Os poderes do Clube", image: null, body: "<h2>Diretoria</h2><p>Texto de exemplo.</p>" },
];
export const faq: Faq[] = [
  { id: "1", question: "A segunda via da carteira é paga?", answer: "Resposta de exemplo." },
  { id: "2", question: "Onde encontro o horário das escolinhas?", answer: "Na página Esportes." },
];
export const documents: Doc[] = [
  { id: "1", title: "Balancete de janeiro", type: "balancete", year: 2025, month: 1, url: "/exemplo.pdf", size: 120000 },
  { id: "2", title: "Balancete de fevereiro", type: "balancete", year: 2025, month: 2, url: "/exemplo.pdf", size: 120000 },
  { id: "3", title: "Balancete de março", type: "balancete", year: 2024, month: 3, url: "/exemplo.pdf", size: 120000 },
  { id: "4", title: "Contrato nº 01", type: "cbc", group: "Edital 07", url: "/exemplo.pdf", size: 2500000 },
  { id: "5", title: "Estatuto vigente", type: "atas", url: "/exemplo.pdf", size: 900000 },
  { id: "6", title: "Março 2023", type: "revista", year: 2023, url: "/exemplo.pdf", size: 9000000 },
];
