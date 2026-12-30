import Image from "next/image";
import Link from "next/link";
import { CardRail } from "@/components/CardRail";
import { Carousel } from "@/components/Carousel";
import { EventCard, GalleryCard, NewsCard, SportCard } from "@/components/Cards";
import { VideoList } from "@/components/Dialogs";
import { Icon } from "@/components/Icon";
import { HeroProvider, HeroSubtitle } from "@/components/HeroSlideshow";
import { SectionNav } from "@/components/SectionNav";
import { SectionHeader } from "@/components/ui";
import { api, orEmpty } from "@/lib/api";
import { areaVars, SECTION_AREA } from "@/lib/areas";
import { comBase } from "@/socio/utils/base-path";
import { clubYears, fillYears, FOUNDED, heroOrderScript } from "@/lib/hero";

export const revalidate = 300;

/** Seções que o menu da página (SectionNav) acompanha durante a rolagem. A ordem é a da página. */
const SECTIONS = [
  { id: "destaques", label: "Destaques" },
  { id: "agenda", label: "Agenda" },
  { id: "noticias", label: "Notícias" },
  { id: "esportes", label: "Esportes" },
  { id: "historia", label: "História" },
  { id: "fotos", label: "Fotos" },
  { id: "videos", label: "Vídeos" },
];

export default async function Home() {
  // Topo e configurações são essenciais; as demais seções somem sozinhas se a leitura falhar.
  const [hero, settings, highlights, news, sports, galleries, videos, events] = await Promise.all([
    api.hero(),
    api.settings(),
    orEmpty(api.highlights(), [], "destaques"),
    orEmpty(api.news(), { items: [], page: 1, pages: 1, total: 0 }, "notícias"),
    orEmpty(api.sports(), [], "modalidades"),
    orEmpty(api.galleries(), [], "galerias"),
    orEmpty(api.videos(), [], "vídeos"),
    orEmpty(api.events(), [], "eventos"),
  ]);
  const years = clubYears();
  const subtitle = hero.subtitle ? fillYears(hero.subtitle) : null;
  const youtube = settings.social.find((s) => s.label === "YouTube")?.url;
  const sections = SECTIONS.filter((s) =>
    ({ destaques: true, agenda: events.length > 0, noticias: news.items.length > 0, esportes: sports.length > 0, historia: true, fotos: galleries.length > 0, videos: videos.length > 0 })[s.id],
  );

  // Acesso rápido: o que o sócio faz com mais frequência, ao alcance do polegar.
  const quick = [
    { label: "Reservar quadra", href: "/quadras", icon: "court", area: SECTION_AREA.quadras },
    { label: "Ingressos", href: "/ingressos", icon: "ticket", area: SECTION_AREA.ingressos },
    { label: "Horários e turmas", href: "/esportes", icon: "clock", area: SECTION_AREA.esportes },
    { label: "Portal do Sócio", href: settings.external.memberPortal, icon: "user", area: SECTION_AREA.inicio, external: true },
  ];

  return (
    <>
      {/* ---------- Topo: fotos em ordem aleatória com zoom lento, sob o cabeçalho transparente
           (-mt-[65px] = 64px + 1px de borda). O script sorteia a ordem antes da primeira pintura. ---------- */}
      <section id="hero" aria-labelledby="h-hero" className="on-photo relative -mt-[65px] flex min-h-[min(86svh,820px)] items-end overflow-hidden bg-[rgb(26_6_14)]">
        <script dangerouslySetInnerHTML={{ __html: heroOrderScript(hero.photos.length) }} />
        <HeroProvider photos={hero.photos}>
          <div className="hero-shade absolute inset-0" aria-hidden="true" />
          <div className="relative mx-auto w-full max-w-page px-4 pb-24 pt-28 sm:px-6 sm:pb-28 lg:pb-32">
            <div className="max-w-3xl">
              {hero.eyebrow && <p className="label-section !text-ink-2">{fillYears(hero.eyebrow)}</p>}
              <h1 id="h-hero" className="mt-3 whitespace-pre-line font-display text-[clamp(2.4rem,9vw,5.6rem)] font-bold leading-[0.95] tracking-[-0.03em]">
                {fillYears(hero.title)}
              </h1>
              <HeroSubtitle
                texts={hero.photos.map((p) => (p.text ? fillYears(p.text) : subtitle))}
                className="mt-5 max-w-xl text-lg text-ink-2 sm:text-xl"
              />
              {hero.ctas.length > 0 && (
                <div className="mt-7 flex flex-wrap gap-3">
                  {hero.ctas.map((c, i) => {
                    const external = /^https?:\/\//.test(c.href);
                    const cls = i === 0
                      ? "press inline-flex min-h-12 items-center gap-2 rounded-full bg-grena px-6 font-bold text-white hover:bg-grena-hover"
                      : "press inline-flex min-h-12 items-center gap-2 rounded-full border border-[rgb(255_255_255/.45)] bg-[rgb(255_255_255/.12)] px-6 font-bold backdrop-blur hover:bg-[rgb(255_255_255/.2)]";
                    const icon = <Icon name={external ? "external" : "arrow-right"} className="size-4" />;
                    return external
                      ? <a key={c.href} href={c.href} target="_blank" rel="noopener" className={cls}>{c.label} {icon}</a>
                      : <Link key={c.href} href={c.href} className={cls}>{c.label} {i === 0 && icon}</Link>;
                  })}
                </div>
              )}
            </div>
          </div>
        </HeroProvider>
      </section>

      <div className="mx-auto max-w-page px-4 sm:px-6">
        <SectionNav sections={sections} />

        <div className="flex flex-col gap-12 pb-16 pt-8 lg:gap-16 lg:pt-10">
          <section id="destaques" aria-label="Destaques" className="flex scroll-mt-12 flex-col gap-4">
            {highlights.length > 0 && <Carousel slides={highlights} />}
            <nav aria-label="Acesso rápido">
              <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {quick.map((q) => {
                  const cls = "card-lift flex min-h-16 items-center gap-3 rounded-card bg-surface p-3 pr-4 font-bold shadow-card";
                  const inner = (
                    <>
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-area text-area-ink"><Icon name={q.icon} /></span>
                      <span className="text-sm leading-tight">{q.label}</span>
                    </>
                  );
                  return (
                    <li key={q.label} style={areaVars(q.area)}>
                      {q.external ? <a href={q.href} target="_blank" rel="noopener" className={cls}>{inner}</a> : <Link href={q.href} className={cls}>{inner}</Link>}
                    </li>
                  );
                })}
              </ul>
            </nav>
          </section>

          {events.length > 0 && (
          <section id="agenda" aria-labelledby="h-agenda" className="scroll-mt-12">
            <SectionHeader id="h-agenda" title="Próximos eventos" href="/eventos" linkLabel="Agenda completa" />
            <CardRail label="Próximos eventos">{events.map((e) => <EventCard key={e.slug} e={e} />)}</CardRail>
          </section>
          )}

          {news.items.length > 0 && (
          <section id="noticias" aria-labelledby="h-noticias" className="scroll-mt-12">
            <SectionHeader id="h-noticias" title="Últimas notícias" href="/noticias" />
            <CardRail label="Últimas notícias">{news.items.map((n) => <NewsCard key={n.slug} n={n} />)}</CardRail>
          </section>
          )}

          {sports.length > 0 && (
          <section id="esportes" aria-labelledby="h-esportes" className="scroll-mt-12">
            <SectionHeader id="h-esportes" title={`${sports.length} modalidades esportivas`} href="/esportes" linkLabel="Turmas e valores" />
            <CardRail label="Modalidades" size="sm">{sports.map((s) => <SportCard key={s.slug} s={s} compact />)}</CardRail>
          </section>
          )}

          {/* ---------- História: a única seção editorial da home ---------- */}
          <section id="historia" aria-labelledby="h-historia" className="grid scroll-mt-12 items-center gap-6 overflow-hidden rounded-card bg-surface shadow-card md:grid-cols-[1.15fr_1fr]">
            <div className="relative aspect-[16/10] md:aspect-auto md:h-full md:min-h-[360px]">
              <Image
                src={comBase("/images/clube-historia-1942.jpg")}
                alt="Colagem de fotos históricas do Clube: salão de festas, trampolim da piscina, desfile esportivo e premiações"
                fill
                sizes="(min-width: 768px) 55vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-col gap-4 p-6 pt-0 md:p-10 md:pl-2">
              <p className="label-section">Nossa história</p>
              <h2 id="h-historia" className="flex items-baseline gap-3 font-display tracking-tight">
                <span className="text-6xl font-bold leading-none text-grena-ink sm:text-7xl">{years}</span>
                <span className="text-2xl font-semibold sm:text-3xl">anos de Clube</span>
              </h2>
              <p className="text-ink-2">
                {/* Texto provisório: confirmar com a comunicação do Clube. */}
                Desde {FOUNDED}, o Clube cresce junto com Volta Redonda: dos saltos no trampolim e dos desfiles esportivos
                aos torneios, bailes e escolinhas que seguem formando atletas.
              </p>
              <Link href="/o-clube/historia" className="nudge inline-flex min-h-11 items-center gap-1 self-start font-bold text-grena-ink hover:underline">
                Conhecer a história <Icon name="arrow-right" className="size-4" />
              </Link>
            </div>
          </section>

          {galleries.length > 0 && (
          <section id="fotos" aria-labelledby="h-fotos" className="scroll-mt-12">
            <SectionHeader id="h-fotos" title="Fotos" href="/fotos" linkLabel="Todas as galerias" />
            <CardRail label="Galerias de fotos">{galleries.map((g) => <GalleryCard key={g.slug} g={g} />)}</CardRail>
          </section>
          )}

          {videos.length > 0 && (
          <section id="videos" aria-labelledby="h-videos" className="band-dark -mx-4 scroll-mt-12 px-4 py-10 sm:-mx-6 sm:px-6 lg:rounded-card lg:px-10">
            <SectionHeader id="h-videos" title="Vídeos" />
            <VideoList videos={videos} />
            {youtube && <a href={youtube} target="_blank" rel="noopener" className="press mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong px-5 text-sm font-bold hover:bg-subtle">
              Ver canal no YouTube <Icon name="external" className="size-4" />
            </a>}
          </section>
          )}
        </div>
      </div>
    </>
  );
}
