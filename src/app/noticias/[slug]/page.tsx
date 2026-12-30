import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GalleryCard, NewsCard } from "@/components/Cards";
import { Icon } from "@/components/Icon";
import { RichText } from "@/components/RichText";
import { Media, Page, Pill } from "@/components/ui";
import { api } from "@/lib/api";
import { SECTION_AREA } from "@/lib/areas";
import { formatDateLong } from "@/lib/format";

export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const n = await api.newsItem((await params).slug);
  return n
    ? { title: n.title, description: n.excerpt, openGraph: { title: n.title, description: n.excerpt, type: "article", images: n.cover ? [n.cover.url] : undefined } }
    : {};
}

export default async function NewsItemPage({ params }: Props) {
  const n = await api.newsItem((await params).slug);
  if (!n) notFound();
  const related = (await api.news({ category: n.category.slug })).items.filter((x) => x.slug !== n.slug).slice(0, 3);

  return (
    <Page narrow>
      <Link href="/noticias" className="mb-4 inline-flex min-h-11 items-center gap-1 text-sm font-bold text-grena-ink hover:underline">
        <Icon name="arrow-left" className="size-4" /> Notícias
      </Link>
      <article>
        <header className="mb-6">
          <div className="mb-3 flex items-center gap-2">
            <Pill kind="area" area={SECTION_AREA.noticias}>{n.category.name}</Pill>
            <time dateTime={n.publishedAt} className="font-mono text-xs text-ink-3">{formatDateLong(n.publishedAt)}</time>
          </div>
          <h1 className="font-display text-2xl font-semibold leading-tight tracking-tight sm:text-4xl">{n.title}</h1>
          <p className="mt-3 text-lg text-ink-2">{n.excerpt}</p>
        </header>
        <Media src={n.cover?.url} alt={n.cover?.alt} position={n.cover?.focus} area={SECTION_AREA.noticias} icon="news" ratio="video" className="mb-6 rounded-card" priority />
        <RichText html={n.body} />
      </article>

      {n.galleries.length > 0 && (
        <section aria-labelledby="h-fotos" className="mt-12">
          <h2 id="h-fotos" className="mb-4 font-display text-xl font-semibold tracking-tight">Fotos</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">{n.galleries.map((g) => <li key={g.slug}><GalleryCard g={g} /></li>)}</ul>
        </section>
      )}

      {related.length > 0 && (
        <section aria-labelledby="h-rel" className="mt-12">
          <h2 id="h-rel" className="mb-4 font-display text-xl font-semibold tracking-tight">Mais de {n.category.name}</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{related.map((r) => <li key={r.slug}><NewsCard n={r} /></li>)}</ul>
        </section>
      )}
    </Page>
  );
}
