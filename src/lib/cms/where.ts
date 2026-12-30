import type { Where } from "payload";

/** Dia em Brasília (AAAA-MM-DD). */
export const day = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date(iso));

/** Eventos que ainda não terminaram. Sem fim cadastrado, o evento fica na agenda até o fim do dia em que começa. */
export function upcomingEvents(now = new Date().toISOString()): Where {
  const midnight = new Date(`${day(now)}T00:00:00-03:00`).toISOString();
  return { or: [{ endsAt: { greater_than_equal: now } }, { and: [{ endsAt: { exists: false } }, { startsAt: { greater_than_equal: midnight } }] }] };
}
