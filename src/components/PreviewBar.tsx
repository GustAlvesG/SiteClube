"use client";

import { RefreshRouteOnSave } from "@payloadcms/live-preview-react";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { comBase } from "@/socio/utils/base-path";

/** Aviso de pré-visualização. Dentro do painel some (lá já é óbvio) e só atualiza a página a cada gravação. */
export function PreviewBar() {
  const router = useRouter();
  const path = usePathname() ?? "";
  const [place, setPlace] = useState<{ origin: string; framed: boolean } | null>(null);
  useEffect(() => setPlace({ origin: location.origin, framed: window.self !== window.top }), []);
  // Religa antes de atualizar: "Ver no site", em outra aba, desliga a prévia do navegador inteiro.
  const refresh = useCallback(() => { void fetch(comBase("/previa")).finally(() => router.refresh()); }, [router]);
  if (!place) return null;
  return (
    <>
      <RefreshRouteOnSave refresh={refresh} serverURL={place.origin} />
      {!place.framed && (
        <div role="status" className="flex flex-wrap items-center justify-center gap-x-4 bg-warn-soft px-4 py-1 text-sm font-bold text-warn">
          Pré-visualização: os rascunhos aparecem só para você.
          <a href={comBase(`/previa/sair?para=${path}`)} className="inline-flex min-h-11 items-center underline">Ver a versão publicada</a>
        </div>
      )}
    </>
  );
}
