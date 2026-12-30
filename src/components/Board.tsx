import type { Metadata } from "next";
import { RichText } from "@/components/RichText";
import { EmptyState, Media } from "@/components/ui";
import { api } from "@/lib/api";
import { SECTION_AREA } from "@/lib/areas";
import { initials, members, period, rank, type Board, type Member } from "@/lib/boards";

const area = SECTION_AREA.administracao;

export const boardMetadata = (b: Board): Metadata => ({
  title: `${b.title} · Os poderes do Clube`,
  description: `${b.groups.map((g) => g.title).join(", ")}: quem faz parte, no Clube dos Funcionários.`,
});

/** Um poder: grupos de pessoas e, no fim, as atribuições. */
export async function BoardView({ board }: { board: Board }) {
  const [people, texts] = await Promise.all([api.people(), api.boardTexts()]);
  const groups = board.groups.map((g) => ({ ...g, list: members(people, g.key) })).filter((g) => g.list.length > 0);
  const text = texts.boards[board.slug];
  return (
    <>
      <h2 className="mb-5 font-display text-xl font-semibold tracking-tight sm:text-2xl">{board.title}</h2>
      {groups.length === 0 && <EmptyState icon="users">A lista deste poder ainda não foi publicada.</EmptyState>}
      <div className="flex flex-col gap-10">
        {groups.map((g) => (
          <section key={g.key} aria-label={g.title}>
            {groups.length > 1 && <h3 className="mb-4 font-display text-lg font-semibold tracking-tight">{g.title}</h3>}
            {g.key === "ex-presidente" ? <Timeline list={g.list} /> : <Portraits list={g.list} />}
          </section>
        ))}
        {text && <RichText html={text} className="max-w-narrow border-t border-line pt-8" />}
        {texts.footer && <RichText html={texts.footer} className="max-w-narrow" />}
      </div>
    </>
  );
}

/** Foto ou iniciais, com a fita de luto quando for o caso. */
function Photo({ m, sizes, ratio = "sq", className = "" }: { m: Member; sizes: string; ratio?: "sq" | "tall"; className?: string }) {
  // alt vazio: o nome vem escrito ao lado.
  return <Media src={m.photo?.url} position={m.photo?.focus} initials={initials(m.name)} area={area} ratio={ratio} sizes={sizes} className={`${m.inMemoriam ? "mourning" : ""} ${className}`} />;
}

function Caption({ m, large = false }: { m: Member; large?: boolean }) {
  return (
    <>
      <strong className={`block leading-snug ${large ? "sm:text-lg" : ""}`}>{m.name}</strong>
      {m.role && <span className="block text-sm font-semibold text-grena-ink">{m.role}</span>}
      {m.inMemoriam && <span className="block text-sm text-ink-2">In memoriam</span>}
    </>
  );
}

/** Presidente e vice em cartões grandes; os demais em retratos. */
function Portraits({ list }: { list: Member[] }) {
  const heads = list.filter((m) => rank(m.role) < 2);
  const rest = list.filter((m) => rank(m.role) === 2);
  return (
    <>
      {heads.length > 0 && (
        <ul className="mb-6 grid gap-4 sm:grid-cols-2">
          {heads.map((m) => (
            <li key={m.id} className="flex items-center gap-4 rounded-card bg-surface p-3 shadow-card sm:p-4">
              <Photo m={m} sizes="160px" className="w-28 shrink-0 rounded-2xl sm:w-40" />
              <div className="min-w-0"><Caption m={m} large /></div>
            </li>
          ))}
        </ul>
      )}
      {rest.length > 0 && (
        <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-5 lg:gap-y-8">
          {rest.map((m, i) => (
            <li key={`${m.id}-${i}`}>
              <Photo m={m} sizes="(min-width: 1024px) 230px, (min-width: 640px) 30vw, 45vw" className="mb-2 rounded-2xl" />
              <Caption m={m} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/** Ex-presidentes por ordem de mandato: linha vertical no celular, em três colunas no computador. */
function Timeline({ list }: { list: Member[] }) {
  return (
    <ol className="ml-2 border-l-[3px] border-grena lg:ml-0 lg:grid lg:grid-cols-3 lg:gap-x-6 lg:border-l-0">
      {list.map((m) => (
        <li
          key={`${m.id}-${m.from}`}
          className="relative flex items-center gap-4 py-3 pl-6 before:absolute before:-left-[9px] before:top-1/2 before:size-[15px] before:-translate-y-1/2 before:rounded-full before:border-[3px] before:border-canvas before:bg-grena lg:border-t-[3px] lg:border-grena lg:pb-7 lg:pl-0 lg:pt-6 lg:before:-top-[9px] lg:before:left-0 lg:before:translate-y-0"
        >
          {/* 80px: as fotos antigas têm só 70px de largura e borram se crescerem. */}
          <Photo m={m} sizes="80px" ratio="tall" className="!w-20 shrink-0 rounded-xl" />
          <div className="min-w-0">
            <span className="block font-display text-lg font-semibold tracking-tight text-grena-ink">{period(m)}</span>
            <Caption m={m} />
          </div>
        </li>
      ))}
    </ol>
  );
}
