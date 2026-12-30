import type { Hero } from "../types";

// Topo da home no modo mock: fotos de public/images/banner e os textos que o site já usava.
// Também é a carga inicial do banco (src/cms/carga.ts); depois disso, edita-se no painel.
export const hero: Hero = {
  eyebrow: "Volta Redonda · desde 1942",
  title: "Clube dos\nFuncionários",
  subtitle: "{anos} anos de esporte, lazer e convivência. 21 modalidades, parque aquático e uma agenda cheia o ano inteiro.",
  ctas: [
    { label: "Ver modalidades", href: "/esportes" },
    { label: "Agenda de eventos", href: "/eventos" },
  ],
  photos: [
    {
      image: { url: "/images/banner/clube-aereo-mata.jpg", width: 1700, height: 1275, focus: "50% 45%", alt: "Vista aérea do Clube cercado de mata: piscinas, quadras, campos de futebol e o ginásio com teto solar" },
      caption: "Vista aérea do Clube",
    },
    {
      image: { url: "/images/banner/clube-aereo-quadras.jpg", width: 1833, height: 880, focus: "58% 50%", alt: "Ginásio com cobertura de placas solares ao lado das piscinas e da quadra de saibro" },
      caption: "Quadras e parque aquático",
    },
    {
      image: { url: "/images/banner/clube-ginasio.jpg", width: 2000, height: 1012, focus: "55% 55%", alt: "Fachada do ginásio com o emblema do Clube, palmeiras e gramado em frente" },
      caption: "Ginásio da PET",
    },
    {
      image: { url: "/images/banner/clube-piscina.jpg", width: 2000, height: 1012, focus: "48% 60%", alt: "Piscina olímpica com o trampolim de saltos ao fundo" },
      caption: "Piscina e trampolim",
    },
  ],
};
