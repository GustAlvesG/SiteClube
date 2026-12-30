import type { ClubEvent, Highlight, Img, News, NewsCategory, Video } from "../types";

// Títulos e categorias das notícias e galerias: home do site atual em 13/11/2026.
// Datas, resumos, textos, eventos e vídeos: EXEMPLOS até o backend existir.
// Formato = contrato de docs/plano-integracao-api.md; as ligações (galerias ↔ eventos/notícias) são montadas em ../mock.ts.

export const highlights: Highlight[] = [
  { id: "hifi", kicker: "Ingressos à venda", title: "Hi-Fi especial de fim de ano", description: "Baile no salão nobre da Sede Social, 13 de dezembro.", image: null, link: { href: "/eventos#hi-fi-fim-de-ano", label: "Ver evento" }, color: "freela" },
  { id: "padel", kicker: "Inscrições abertas", title: "Torneio de Padel do Clube", description: "Categorias masculina, feminina e mista. Vagas limitadas.", image: null, link: { href: "/eventos#torneio-de-padel", label: "Inscrever-se" }, color: "reservas" },
  { id: "espacos", kicker: "Aluguel de espaços", title: "Sua festa no Clube", description: "Salões, quiosques e churrasqueiras para sócios e convidados.", image: null, link: { href: "https://espacos.clubedosfuncionarios.com.br", label: "Ver espaços" }, color: "compras" },
  { id: "cast", kicker: "No YouTube", title: "Clube Cast", description: "O novo podcast do Clube com histórias de sócios e atletas.", image: null, link: { href: "/#videos", label: "Assistir" }, color: "lara" },
];

const p = (t: string) => [
  t,
  "O Clube dos Funcionários convida sócios e familiares a participarem. A programação completa e as regras de acesso estão na secretaria e nas redes sociais do Clube.",
  "Dúvidas podem ser enviadas pelo Fale Conosco ou pelo WhatsApp de atendimento.",
].map((x) => `<p>${x}</p>`).join("");

export const categories: NewsCategory[] = ["Eventos", "Esportes", "Variedades", "Eleição", "Administração", "Notícias"].map((name) => ({
  slug: name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(),
  name,
}));
const cat = (name: string) => categories.find((c) => c.name === name)!;

export const news: Omit<News, "galleries">[] = [
  { slug: "oktoberpet-comeca-nesta-sexta", title: "OktoberPET começa nesta sexta-feira com quatro dias de chope, música e tradição alemã no Clube dos Funcionários", excerpt: "Quatro dias de festa na PET com bandas, gastronomia típica e chope artesanal.", category: cat("Eventos"), publishedAt: "2026-10-08T10:00:00-03:00", body: p("A OktoberPET volta à Praça de Esportes Tabajaras com quatro dias de programação para toda a família.") },
  { slug: "clube-se-prepara-oktoberpet", title: "Clube dos Funcionários se prepara para mais uma edição do OktoberPET", excerpt: "Montagem da estrutura e venda antecipada de ingressos começam esta semana.", category: cat("Eventos"), publishedAt: "2026-10-01T10:00:00-03:00", body: p("A equipe do Clube iniciou a montagem da estrutura da OktoberPET.") },
  { slug: "clube-cast-podcast-youtube", title: "Clube dos Funcionários lança nesta quinta-feira o Clube Cast, novo podcast no YouTube", excerpt: "Episódios quinzenais com histórias de sócios, atletas e funcionários.", category: cat("Variedades"), publishedAt: "2026-09-24T10:00:00-03:00", body: p("O Clube Cast estreia com um episódio sobre os 84 anos do Clube.") },
  { slug: "arraia-da-pet-2026", title: "Arraiá da PET 2026 fortalece tradições e movimenta a região", excerpt: "Quadrilhas, barracas e shows reuniram milhares de pessoas.", category: cat("Eventos"), publishedAt: "2026-07-06T10:00:00-03:00", body: p("O Arraiá da PET 2026 reuniu famílias de toda a região.") },
  { slug: "fanpet-2026-copa-do-mundo", title: "Clube dos Funcionários lança o FanPET 2026 para os jogos da Copa do Mundo", excerpt: "Telão, praça de alimentação e programação para todos os jogos do Brasil.", category: cat("Eventos"), publishedAt: "2026-06-05T10:00:00-03:00", body: p("O FanPET transmite todos os jogos da seleção brasileira em telão.") },
  { slug: "circuito-carioca-de-padel", title: "Circuito Carioca de Padel chega a Volta Redonda em etapa que celebra os 84 anos do Clube dos Funcionários", excerpt: "Etapa reúne atletas de todo o estado nas novas quadras do Clube.", category: cat("Esportes"), publishedAt: "2026-05-20T10:00:00-03:00", body: p("As quadras de padel do Clube recebem uma etapa do Circuito Carioca.") },
  { slug: "vencedores-eleicao-conselho-2026", title: "Confira os vencedores da Eleição do Conselho Deliberativo 2026", excerpt: "Resultado oficial da apuração e composição do novo Conselho.", category: cat("Eleição"), publishedAt: "2026-04-28T10:00:00-03:00", body: p("A comissão eleitoral divulgou o resultado da eleição do Conselho Deliberativo.") },
  { slug: "candidatos-conselho-deliberativo", title: "Conheça os candidatos para membro do Conselho Deliberativo", excerpt: "Lista de candidatos e regras da votação.", category: cat("Eleição"), publishedAt: "2026-04-10T10:00:00-03:00", body: p("A comissão eleitoral publicou a lista de candidatos.") },
  { slug: "coquetel-projetos-parceria", title: "Clube dos Funcionários promove coquetel para apresentar projetos e oportunidades de parceria", excerpt: "Empresários da região conheceram os projetos esportivos e sociais.", category: cat("Administração"), publishedAt: "2026-03-18T10:00:00-03:00", body: p("A diretoria apresentou os projetos a empresários da região.") },
  { slug: "projeto-distribui-alimentos", title: "Projeto do Clube dos Funcionários distribui cerca de 5 toneladas de alimentos para instituições de Volta Redonda", excerpt: "Doações arrecadadas em eventos chegaram a 12 instituições.", category: cat("Notícias"), publishedAt: "2026-02-25T10:00:00-03:00", body: p("As doações arrecadadas nos eventos do Clube foram entregues a instituições da cidade.") },
];

/** Foto de exemplo: sem fotos reais no mock, todas apontam para o mesmo desenho neutro. */
const photos = (n: number, t: string): Img[] =>
  Array.from({ length: n }, (_, i) => ({ url: "/images/exemplo/foto.svg", width: 1200, height: 900, alt: `${t}, foto ${i + 1}` }));

/** Galeria como o sistema interno cadastra: no máximo um evento e quaisquer notícias. */
export type GallerySeed = { slug: string; title: string; date: string; cover: Img | null; photos: Img[]; event: string | null; news: string[] };

export const galleries: GallerySeed[] = [
  { slug: "palestra-outubro-rosa", title: "Palestra Outubro Rosa", date: "2026-10-22", cover: null, photos: photos(18, "Palestra Outubro Rosa"), event: null, news: [] },
  { slug: "sexta-dancante-halloween", title: "Sexta Dançante Especial Halloween", date: "2026-10-31", cover: null, photos: photos(32, "Sexta Dançante Halloween"), event: null, news: [] },
  { slug: "tarde-alegre-apadefi", title: "Tarde Alegre na APADEFI", date: "2026-10-15", cover: null, photos: photos(12, "Tarde Alegre na APADEFI"), event: null, news: [] },
  { slug: "oktoberpet-2026", title: "OktoberPET 2026", date: "2026-10-12", cover: null, photos: photos(48, "OktoberPET 2026"), event: "oktoberpet-2026", news: ["oktoberpet-comeca-nesta-sexta", "clube-se-prepara-oktoberpet"] },
  { slug: "circuito-padel", title: "Circuito Carioca de Padel", date: "2026-05-24", cover: null, photos: photos(26, "Circuito Carioca de Padel"), event: null, news: ["circuito-carioca-de-padel"] },
  { slug: "arraia-da-pet", title: "Arraiá da PET 2026", date: "2026-07-05", cover: null, photos: photos(40, "Arraiá da PET"), event: null, news: ["arraia-da-pet-2026"] },
];

export const videos: Video[] = [
  { id: "ep01", title: "Clube Cast #1: 84 anos de Clube dos Funcionários", publishedAt: "2026-09-25" },
  { id: "ep02", title: "OktoberPET 2026: melhores momentos", publishedAt: "2026-10-14" },
  { id: "ep03", title: "Clube Cast #2: a natação que formou campeões", publishedAt: "2026-10-09" },
];

export const events: Omit<ClubEvent, "galleries">[] = [
  { slug: "oktoberpet-2026", title: "OktoberPET 2026", startsAt: "2026-10-09T18:00:00-03:00", endsAt: "2026-10-12T23:00:00-03:00", place: "PET", summary: "Quatro dias de festa com bandas, gastronomia típica e chope artesanal.", free: false, links: [] },
  { slug: "sexta-dancante-novembro", title: "Sexta Dançante", startsAt: "2026-11-20T21:00:00-03:00", place: "Salão nobre, Sede Social", summary: "Baile com banda ao vivo. Entrada gratuita para sócios.", free: true, links: [] },
  { slug: "torneio-de-padel", title: "Torneio de Padel do Clube", startsAt: "2026-11-28T08:00:00-03:00", place: "Quadras de padel, PET", summary: "Categorias masculina, feminina e mista.", free: false, links: [{ label: "Inscrição no Gripo", href: "https://gripo.app" }] },
  { slug: "cine-9-de-abril-dezembro", title: "Cine 9 de Abril: sessão de Natal", startsAt: "2026-12-06T19:00:00-03:00", place: "Cine 9 de Abril", summary: "Filme para toda a família, com pipoca.", free: true, links: [] },
  { slug: "hi-fi-fim-de-ano", title: "Hi-Fi especial de fim de ano", startsAt: "2026-12-13T22:00:00-03:00", place: "Salão nobre, Sede Social", summary: "O baile mais tradicional do Clube.", free: false, links: [{ label: "Ingressos no Guichê Web", href: "https://www.guicheweb.com.br" }] },
  { slug: "natal-das-criancas", title: "Natal das Crianças", startsAt: "2026-12-19T15:00:00-03:00", place: "PET", summary: "Chegada do Papai Noel, brinquedos e oficinas.", free: true, links: [] },
];
