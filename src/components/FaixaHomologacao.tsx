import { EM_HOMOLOGACAO } from "@/socio/utils/base-path";

/** Aviso no topo da homologação (/homolog). Fala com o mesmo Lara da produção: por isso o texto. Rola junto com a página. */
export function FaixaHomologacao() {
  if (!EM_HOMOLOGACAO) return null;
  return (
    <p role="note" className="border-b border-warn bg-warn-soft px-4 py-2 text-center text-sm text-ink">
      <strong>Homologação</strong>: versão em teste. Reservas e demais ações nos serviços do sócio são reais.
    </p>
  );
}
