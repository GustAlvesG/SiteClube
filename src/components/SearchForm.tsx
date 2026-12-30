import { comBase } from "@/socio/utils/base-path";
import { Icon } from "./Icon";

/** Busca no servidor, por parâmetro de URL (funciona sem JavaScript). `keep`: filtros que continuam valendo. */
export function SearchForm({ action, label, q, keep = {} }: { action: string; label: string; q: string; keep?: Record<string, string | undefined> }) {
  const id = `q${action.replaceAll("/", "-")}`;
  return (
    <form role="search" action={comBase(action)} className="relative">
      <label htmlFor={id} className="sr-only">{label}</label>
      <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink-3" />
      <input id={id} name="q" type="search" defaultValue={q} placeholder={label} className="h-14 w-full rounded-full border pl-12 pr-28 text-base" />
      {Object.entries(keep).map(([k, v]) => v && <input key={k} type="hidden" name={k} value={v} />)}
      <button type="submit" className="press absolute right-1.5 top-1.5 inline-flex h-11 items-center rounded-full bg-grena px-5 text-sm font-bold text-white hover:bg-grena-hover">Buscar</button>
    </form>
  );
}
