"use client";

import { useMemo, useState } from "react";
import type { Sport } from "@/lib/api/types";
import { classDays } from "@/lib/format";
import { SportCard } from "./Cards";
import { Icon } from "./Icon";
import { EmptyState } from "./ui";

const AGES: Sport["ages"][number][] = ["Infantil", "Juvenil", "Adulto", "Melhor idade"];
const DAYS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];
const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** A lista vem inteira (21 itens): busca e filtros na página, resposta instantânea ao digitar. */
export function SportsBrowser({ sports }: { sports: Sport[] }) {
  const [q, setQ] = useState("");
  const [age, setAge] = useState<string | null>(null);
  const [day, setDay] = useState<string | null>(null);

  // Dias calculados das turmas (texto livre no cadastro).
  const days = useMemo(() => new Map(sports.map((s) => [s.slug, classDays(s.classes)])), [sports]);
  const list = useMemo(
    () => sports.filter((s) =>
      (!q || norm(`${s.name} ${s.summary}`).includes(norm(q))) &&
      (!age || s.ages.includes(age as Sport["ages"][number])) &&
      (!day || days.get(s.slug)?.includes(day))),
    [sports, days, q, age, day],
  );

  const chip = (active: boolean) =>
    `press inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-sm font-bold ${active ? "border-grena bg-grena text-white" : "border-line-strong bg-surface text-ink-2 hover:bg-subtle"}`;

  return (
    <>
      <div className="z-30 -mx-4 md:sticky md:top-[65px] mb-6 flex flex-col gap-3 border-b border-line bg-canvas/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-card sm:border sm:px-4">
        <div className="relative">
          <label htmlFor="q-esportes" className="sr-only">Buscar modalidade</label>
          <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink-3" />
          <input id="q-esportes" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar modalidade" className="h-12 w-full rounded-full border pl-12 pr-4 text-base" />
        </div>
        {/* Cada filtro só aparece quando alguma modalidade tem o dado cadastrado. */}
        {sports.some((s) => s.ages.length > 0) && <div role="group" aria-label="Filtrar por idade" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          <span className="label-section flex shrink-0 items-center pr-1">Idade</span>
          {AGES.map((a) => (
            <button key={a} type="button" aria-pressed={age === a} onClick={() => setAge(age === a ? null : a)} className={chip(age === a)}>{a}</button>
          ))}
        </div>}
        {sports.some((s) => s.classes.length > 0) && <div role="group" aria-label="Filtrar por dia" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          <span className="label-section flex shrink-0 items-center pr-1">Dia</span>
          {DAYS.filter((d) => d !== "Domingo" || sports.some((s) => days.get(s.slug)?.includes(d))).map((d) => (
            <button key={d} type="button" aria-pressed={day === d} onClick={() => setDay(day === d ? null : d)} className={chip(day === d)}>{d}</button>
          ))}
        </div>}
      </div>

      <p className="mb-4 text-sm text-ink-2" aria-live="polite">
        {list.length === sports.length ? `${list.length} modalidades` : `${list.length} de ${sports.length} modalidades`}
      </p>

      {list.length === 0 ? (
        <EmptyState>
          Nenhuma modalidade com esses filtros.{" "}
          <button type="button" onClick={() => { setQ(""); setAge(null); setDay(null); }} className="font-bold text-grena-ink hover:underline">Limpar filtros</button>
        </EmptyState>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((s) => <li key={s.slug}><SportCard s={s} /></li>)}
        </ul>
      )}
    </>
  );
}
