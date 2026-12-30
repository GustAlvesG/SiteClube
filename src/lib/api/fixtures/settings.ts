import type { Settings } from "../types";

// Extraído do rodapé de www.clubedosfuncionarios.com.br/site/ em 13/11/2026.
// Também é a carga inicial do banco (src/cms/carga.ts); depois disso, edita-se no painel.
export const settings: Settings = {
  hours: [
    {
      label: "Clube",
      lines: [
        "Segunda a sábado, 6h às 23h",
        "Domingos e feriados, 6h às 21h",
      ],
    },
    {
      label: "Parque aquático",
      lines: [
        "Segunda a sábado, 7h às 20h",
        "Domingos e feriados, 7h às 19h30",
      ],
    },
    {
      label: "Secretaria",
      lines: [
        "Segunda a sexta, 7h às 19h50",
        "Sábados, domingos e feriados, 7h10 às 18h",
      ],
    },
  ],
  units: [
    {
      name: "PET – Praça de Esportes Tabajaras",
      short: "PET",
      address: "Rua Hiroshi Matsuda Filho, s/n (antiga Rua 90), Vila Santa Cecília, Volta Redonda/RJ",
      cep: "27261-260",
      cnpj: "32.500.951/0005-40",
      mapUrl: "https://www.google.com/maps/search/?api=1&query=Pra%C3%A7a+de+Esportes+Tabajaras+Volta+Redonda",
    },
    {
      name: "Sede Social",
      short: "Sede",
      address: "Rua Oswaldo Pinto da Veiga, 231, Vila Santa Cecília, Volta Redonda/RJ",
      cep: "27211-130",
      cnpj: "32.500.951/0001-16",
      mapUrl: "https://www.google.com/maps/search/?api=1&query=Rua+Oswaldo+Pinto+da+Veiga+231+Volta+Redonda",
    },
  ],
  phones: ["(24) 2102-2750", "(24) 99251-0959"],
  whatsapp: "(24) 99251-0959",
  email: "atendimento@clubedosfuncionarios.com.br",
  social: [
    { label: "Instagram", url: "https://www.instagram.com/clubedosfuncionarios" },
    { label: "Facebook", url: "https://www.facebook.com/clubedosfuncionarios" },
    { label: "YouTube", url: "https://www.youtube.com/@CFCSN" },
  ],
  external: {
    memberPortal: "https://portal.multiclubes.com.br/cfcsn/login.aspx",
    spaces: "https://espacos.clubedosfuncionarios.com.br",
    tickets: "https://www.guicheweb.com.br",
  },
};
