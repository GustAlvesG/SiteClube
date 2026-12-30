import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Lightbox } from "@/components/Dialogs";
import { Icon } from "@/components/Icon";
import { Page, PageTitle } from "@/components/ui";
import { api } from "@/lib/api";
import { SECTION_AREA } from "@/lib/areas";
import { formatDate, formatDateLong } from "@/lib/format";

export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = await api.gallery((await params).slug);
  return g ? { title: g.title } : {};
}

export default async function GalleryPage({ params }: Props) {
  const g = await api.gallery((await params).slug);
  if (!g) notFound();
  return (
    <Page>
      <PageTitle title={g.title} area={SECTION_AREA.fotos} back={{ href: "/fotos", label: "Fotos" }}>
        <span className="font-mono text-sm">{formatDateLong(g.date)} · {g.photos.length} fotos</span>
      </PageTitle>
      {/* Ligações cadastradas na galeria: o evento (no máximo um) e as notícias. */}
      {(g.event || g.news.length > 0) && (
        <nav aria-label="Relacionado a esta galeria" className="mb-6 flex flex-wrap gap-2">
          {g.event && (
            <Link href={`/eventos/${g.event.slug}`} className="press inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong bg-surface px-4 text-sm font-bold hover:bg-subtle">
              <Icon name="calendar" className="size-4 text-ink-3" /> {g.event.title}
            </Link>
          )}
          {g.news.map((n) => (
            <Link key={n.slug} href={`/noticias/${n.slug}`} className="press inline-flex min-h-11 max-w-full items-center gap-2 rounded-full border border-line-strong bg-surface px-4 text-sm font-bold hover:bg-subtle">
              <Icon name="news" className="size-4 shrink-0 text-ink-3" /> <span className="truncate">{n.title}</span>
              <span className="sr-only">, notícia de {formatDate(n.publishedAt)}</span>
            </Link>
          ))}
        </nav>
      )}
      <Lightbox photos={g.photos} />
    </Page>
  );
}
