import type { Sport, SportClass, SportPrice } from "../types";

// As 21 modalidades do menu atual. Turmas e valores são EXEMPLOS gerados de forma determinística
// e servem só a DATA_MODE=mock. A carga inicial do banco usa apenas nome, descrição, ícone e idades.
type Seed = [slug: string, name: string, icon: string, summary: string, ages: Sport["ages"], place: string, base: number];

const seeds: Seed[] = [
  ["academia", "Academia", "bolt", "Musculação e treino funcional com acompanhamento de instrutor.", ["Juvenil", "Adulto", "Melhor idade"], "Academia PET", 120],
  ["bale", "Balé", "star", "Balé clássico do baby class ao intermediário.", ["Infantil", "Juvenil"], "Sala de dança, Sede", 95],
  ["basquete", "Basquete", "trophy", "Fundamentos, treino tático e equipes de competição.", ["Infantil", "Juvenil", "Adulto"], "Ginásio PET", 80],
  ["beach-tennis", "Beach Tennis", "sun", "Aulas em grupo nas quadras de areia.", ["Juvenil", "Adulto"], "Quadras de areia", 110],
  ["danca-de-salao", "Dança de Salão", "users", "Samba de gafieira, bolero e zouk para casais e solteiros.", ["Adulto", "Melhor idade"], "Salão nobre, Sede", 85],
  ["forro", "Forró", "users", "Forró pé de serra e universitário, do básico ao avançado.", ["Adulto", "Melhor idade"], "Salão nobre, Sede", 75],
  ["futebol", "Futebol", "trophy", "Escolinha de campo e treino para categorias de base.", ["Infantil", "Juvenil"], "Campo PET", 90],
  ["futevolei", "Futevôlei", "sun", "Técnica de toque e jogo em dupla na areia.", ["Juvenil", "Adulto"], "Quadras de areia", 90],
  ["futsal", "Futsal", "trophy", "Escolinha e equipes de competição em quadra.", ["Infantil", "Juvenil", "Adulto"], "Ginásio PET", 80],
  ["ginastica-artistica", "Ginástica Artística", "star", "Solo, trave e aparelhos com turmas por nível.", ["Infantil", "Juvenil"], "Ginásio de ginástica", 100],
  ["hidroginastica", "Hidroginástica", "drop", "Exercício aeróbico na água, baixo impacto.", ["Adulto", "Melhor idade"], "Piscina coberta", 85],
  ["judo", "Judô", "shield", "Arte marcial olímpica, disciplina e defesa pessoal.", ["Infantil", "Juvenil", "Adulto"], "Dojô PET", 80],
  ["karate", "Karatê", "shield", "Estilo shotokan, kihon, kata e kumite.", ["Infantil", "Juvenil", "Adulto"], "Dojô PET", 80],
  ["natacao", "Natação", "drop", "Adaptação, aprendizado e aperfeiçoamento dos quatro estilos.", ["Infantil", "Juvenil", "Adulto", "Melhor idade"], "Piscina semiolímpica", 110],
  ["padel", "Padel", "sun", "Aulas em grupo e particulares nas quadras de vidro.", ["Juvenil", "Adulto"], "Quadras de padel", 130],
  ["taekwondo", "Taekwondo", "shield", "Arte marcial coreana com graduação por faixas.", ["Infantil", "Juvenil", "Adulto"], "Dojô PET", 80],
  ["tenis", "Tênis", "sun", "Escolinha e aulas para adultos em quadra de saibro.", ["Infantil", "Juvenil", "Adulto"], "Quadras de saibro", 140],
  ["tenis-de-mesa", "Tênis de Mesa", "trophy", "Técnica, saque e jogo para todas as idades.", ["Infantil", "Juvenil", "Adulto", "Melhor idade"], "Salão de jogos", 60],
  ["volei", "Vôlei", "trophy", "Fundamentos e equipes de competição em quadra.", ["Infantil", "Juvenil", "Adulto"], "Ginásio PET", 80],
  ["volei-de-areia", "Vôlei de Areia", "sun", "Jogo em dupla e quarteto nas quadras de areia.", ["Juvenil", "Adulto"], "Quadras de areia", 85],
  ["xadrez", "Xadrez", "grid", "Aberturas, tática e torneios internos.", ["Infantil", "Juvenil", "Adulto", "Melhor idade"], "Biblioteca, Sede", 50],
];

const DAY_SETS = [["Segunda", "Quarta"], ["Terça", "Quinta"], ["Sábado"], ["Segunda", "Quarta", "Sexta"]];
const TIMES = ["07:00–08:00", "08:00–09:00", "14:00–15:00", "16:00–17:00", "18:00–19:00", "19:00–20:00", "20:00–21:00"];
const TEACHERS = ["Ana Paula", "Bruno Lima", "Carla Mendes", "Diego Rocha", "Elisa Prado", "Fábio Nunes", "Gisele Moura"];
const AGE_RANGE: Record<string, string> = { Infantil: "4 a 10 anos", Juvenil: "11 a 17 anos", Adulto: "18+ anos", "Melhor idade": "60+ anos" };

const joinDays = (d: string[]) => (d.length > 1 ? `${d.slice(0, -1).join(", ")} e ${d[d.length - 1]}` : d[0]);

function build([slug, name, icon, summary, ages, place, base]: Seed, i: number): Sport {
  const classes: SportClass[] = [];
  ages.forEach((age, j) => {
    const days = DAY_SETS[(i + j) % DAY_SETS.length];
    classes.push({ day: joinDays(days), time: TIMES[(i * 3 + j * 2) % TIMES.length], ages: AGE_RANGE[age], teacher: TEACHERS[(i + j) % TEACHERS.length], place });
    if ((i + j) % 2 === 0) classes.push({ day: joinDays(DAY_SETS[(i + j + 1) % DAY_SETS.length]), time: TIMES[(i + j * 3 + 4) % TIMES.length], ages: AGE_RANGE[age], teacher: TEACHERS[(i + j + 2) % TEACHERS.length], place });
  });
  const prices: SportPrice[] = [
    { label: "Mensalidade, 2x por semana", member: base, nonMember: Math.round(base * 1.6), enrollment: 50 },
    { label: "Mensalidade, 3x por semana", member: Math.round(base * 1.35), nonMember: Math.round(base * 2.1), enrollment: 50 },
  ];
  return { slug, name, icon, summary, image: null, ages, classes, prices };
}

export const sports: Sport[] = seeds.map(build);
