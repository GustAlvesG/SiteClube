import "server-only";
import { z } from "zod";
import type { Video } from "@/lib/api/types";

/**
 * Vídeos da faixa da home, buscados pelo servidor do site na YouTube Data API v3
 * (plano-integracao-api.md, seção 5). A chave fica só no .env do servidor.
 * - Sem YOUTUBE_API_KEY ou YOUTUBE_PLAYLIST_ID: devolve null (a camada de dados decide o que mostrar).
 * - Cache de 1 hora (etiqueta "videos"): ~24 unidades de cota por dia.
 * - Erro do YouTube: devolve null e registra no log; a faixa não derruba a página.
 */
const Item = z.object({
  snippet: z.object({
    title: z.string(),
    publishedAt: z.string().optional(),
    resourceId: z.object({ videoId: z.string() }),
    thumbnails: z.record(z.string(), z.object({ url: z.string(), width: z.number().optional() })).optional(),
  }),
  status: z.object({ privacyStatus: z.string() }).optional(),
});
const Res = z.object({ items: z.array(Item) });

const MAX = 12;

export async function fetchPlaylist(): Promise<Video[] | null> {
  const key = process.env.YOUTUBE_API_KEY;
  const playlist = process.env.YOUTUBE_PLAYLIST_ID;
  if (!key || !playlist) return null;

  const url = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,status&maxResults=${MAX}&playlistId=${encodeURIComponent(playlist)}&key=${encodeURIComponent(key)}`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000), next: { revalidate: 3600, tags: ["videos"] } });
    if (!res.ok) throw new Error(`YouTube respondeu ${res.status}`);
    const data = Res.parse(await res.json());
    return data.items
      .filter((i) => !i.status || i.status.privacyStatus === "public")
      .map((i) => {
        const t = i.snippet.thumbnails ?? {};
        const thumb = (t.maxres ?? t.standard ?? t.high ?? t.medium ?? t.default)?.url ?? null;
        return { id: i.snippet.resourceId.videoId, title: i.snippet.title, publishedAt: i.snippet.publishedAt ?? "", thumb };
      });
  } catch (e) {
    console.error("[youtube]", e instanceof Error ? e.message : e);
    return null;
  }
}
