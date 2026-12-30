const TZ = "America/Sao_Paulo";

/** Data sem hora (AAAA-MM-DD, galerias) vira meio-dia de Brasília: sem isso o fuso a mostra um dia antes. */
const toDate = (iso: string) => new Date(/^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso}T12:00:00-03:00` : iso);

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: TZ }).format(toDate(iso));

export const formatDateLong = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: TZ }).format(toDate(iso));

export const formatDateTime = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: TZ }).format(new Date(iso)).replace(",", "");

/** Partes para o "bloco de data" dos eventos: dia, mês abreviado, dia da semana e hora. */
export function dateParts(iso: string) {
  const d = new Date(iso);
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("pt-BR", { ...o, timeZone: TZ }).format(d);
  return {
    day: f({ day: "2-digit" }),
    month: f({ month: "short" }).replace(".", ""),
    weekday: f({ weekday: "long" }),
    time: f({ hour: "2-digit", minute: "2-digit" }).replace(":", "h"),
  };
}

export const formatMoney = (v: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

/**
 * Fim do evento para o cartão: só a hora se termina no mesmo dia; dia/mês e hora se termina em outro.
 * Sem fim cadastrado: null.
 */
export function eventEnd(startsAt: string, endsAt?: string | null): string | null {
  if (!endsAt) return null;
  const day = (iso: string) => new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", timeZone: TZ }).format(toDate(iso));
  const time = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: TZ }).format(new Date(endsAt)).replace(":", "h");
  return day(startsAt) === day(endsAt) ? time : `${day(endsAt)}, ${time}`;
}

const WEEKDAYS = [
  ["seg", "Segunda"], ["ter", "Terça"], ["qua", "Quarta"], ["qui", "Quinta"], ["sex", "Sexta"], ["sab", "Sábado"], ["dom", "Domingo"],
] as const;

/**
 * Dias da semana citados nas turmas. O dia é texto livre no cadastro ("Segunda e quarta",
 * "Seg/Qua/Sex", "Sábados"): reconhece o início de cada nome, sem acento e sem diferenciar caixa.
 */
export function classDays(classes: { day: string }[]): string[] {
  const text = classes.map((c) => c.day.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()).join(" ");
  return WEEKDAYS.filter(([k]) => new RegExp(`\\b${k}`).test(text)).map(([, name]) => name);
}

/** Tamanho de arquivo: "840 KB", "2,4 MB". */
export const formatSize = (bytes: number) =>
  bytes < 1_000_000
    ? `${Math.max(1, Math.round(bytes / 1000))} KB`
    : `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(bytes / 1_000_000)} MB`;
