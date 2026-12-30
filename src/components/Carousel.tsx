"use client";

import useEmblaCarousel from "embla-carousel-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import type { Highlight } from "@/lib/api/types";
import { areaVars } from "@/lib/areas";
import { Icon, IconSwap } from "./Icon";
import { Media } from "./ui";

const DELAY = 7000;
/** Posição na escada do texto do banner (ver [data-animate] .stagger no CSS). */
const step = (i: number) => ({ ["--i" as string]: i }) as CSSProperties;

/**
 * Destaques da home. Regras (plano 1.1): botão de pausa sempre visível; pausa ao passar o mouse ou
 * focar; parado para quem pede menos movimento; setas, pontos com rótulo e arraste; só o 1º slide
 * com prioridade. No celular a arte é 4:5 e o texto fica abaixo dela, legível sem sobrepor a foto.
 */
export function Carousel({ slides }: { slides: Highlight[] }) {
  // loop: da última segue para a 1ª no mesmo sentido (sem rolar de volta pelo trilho). Pedido do usuário.
  const [ref, embla] = useEmblaCarousel({ loop: true, duration: 24 });
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hold, setHold] = useState(false); // mouse/foco dentro
  const [changed, setChanged] = useState(false); // texto só anima depois da 1ª troca
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    // Começa a passar sozinho só se a pessoa não pediu menos movimento.
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (!embla) return;
    const onSelect = () => { setIndex(embla.selectedScrollSnap()); setChanged(true); };
    embla.on("select", onSelect).on("reInit", onSelect);
    // Arrastar com o dedo é uma interação: pausa de vez.
    embla.on("pointerDown", () => setPlaying(false));
    return () => { embla.off("select", onSelect); };
  }, [embla]);

  useEffect(() => {
    if (!embla || !playing || hold) return;
    const t = window.setInterval(() => embla.scrollNext(), DELAY);
    return () => window.clearInterval(t);
  }, [embla, playing, hold]);

  const go = useCallback((i: number) => embla?.scrollTo(i), [embla]);
  const n = slides.length;

  return (
    <section
      ref={rootRef}
      aria-roledescription="carrossel"
      aria-label="Destaques"
      className="relative"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={(e) => { if (!rootRef.current?.contains(e.relatedTarget as Node)) setHold(false); }}
    >
      <div className="overflow-hidden rounded-card shadow-card" ref={ref}>
        <div className="flex touch-pan-y" aria-live={playing && !hold ? "off" : "polite"}>
          {slides.map((s, i) => {
            const external = /^https?:\/\//.test(s.link?.href ?? "");
            const area = s.color ?? undefined;
            const mobile = s.imageMobile ?? s.image;
            return (
              <div
                key={s.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} de ${n}: ${s.title}`}
                aria-hidden={i !== index}
                data-animate={changed && i === index ? "true" : undefined}
                className="relative min-w-0 flex-[0_0_100%] bg-surface"
                style={areaVars(area)}
              >
                {/* Celular: arte 4:5 cortada para 4:3 + texto abaixo. Computador: 5:2 com texto sobre a área de cor. */}
                <div className="md:hidden">
                  <Media src={mobile?.url} alt={mobile?.alt} position={mobile?.focus} area={area} icon="star" ratio="short" priority={i === 0} sizes="100vw" />
                </div>
                <div className="hidden md:block">
                  <Media src={s.image?.url} alt={s.image?.alt} position={s.image?.focus} area={area} icon="star" ratio="wide" priority={i === 0} sizes="1280px" />
                </div>
                <div className="stagger flex flex-col gap-2 p-5 pb-14 md:absolute md:inset-y-0 md:left-0 md:w-1/2 md:justify-center md:bg-gradient-to-r md:from-area md:via-area/90 md:to-transparent md:p-12 md:pb-12">
                  {s.kicker && <span style={step(0)} className="label-section !text-area-ink">{s.kicker}</span>}
                  <h2 style={step(1)} className="font-display text-2xl font-bold tracking-tight md:text-4xl md:text-area-ink">{s.title}</h2>
                  {s.description && <p style={step(2)} className="text-ink-2 md:text-area-ink md:opacity-90">{s.description}</p>}
                  {s.link && (
                    <div style={step(3)} className="mt-2">
                      {external ? (
                        <a href={s.link.href} target="_blank" rel="noopener" tabIndex={i === index ? 0 : -1} className="press inline-flex min-h-11 items-center gap-2 rounded-full bg-grena px-5 text-sm font-bold text-white hover:bg-grena-hover">
                          {s.link.label} <Icon name="external" className="size-4" />
                        </a>
                      ) : (
                        <Link href={s.link.href} tabIndex={i === index ? 0 : -1} className="press inline-flex min-h-11 items-center gap-2 rounded-full bg-grena px-5 text-sm font-bold text-white hover:bg-grena-hover">
                          {s.link.label} <Icon name="arrow-right" className="size-4" />
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Controles: no celular, barra abaixo da arte; sempre alvo de 44px. */}
      <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between gap-2 md:bottom-4 md:left-12 md:right-4">
        <div className="flex items-center">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => go(i)}
              aria-label={`Ir para o destaque ${i + 1}: ${s.title}`}
              aria-current={i === index ? "true" : undefined}
              className="flex size-8 items-center justify-center"
            >
              <span className={`block h-2 w-6 rounded-full transition-[transform,background-color] duration-[var(--dur-2)] ease-[var(--ease-out)] ${i === index ? "scale-x-100 bg-grena" : "scale-x-[.3333] bg-ink-3/60"}`} />
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setPlaying((p) => !p)} className="press flex size-10 items-center justify-center rounded-full bg-surface/90 text-ink shadow-card" aria-label={playing ? "Pausar destaques" : "Passar destaques automaticamente"}>
            <IconSwap on={playing} a="pause" b="play" className="size-4" />
          </button>
          <button type="button" onClick={() => embla?.scrollPrev()} className="press flex size-10 items-center justify-center rounded-full bg-surface/90 text-ink shadow-card" aria-label="Destaque anterior">
            <Icon name="chevron-left" className="size-5" />
          </button>
          <button type="button" onClick={() => embla?.scrollNext()} className="press flex size-10 items-center justify-center rounded-full bg-surface/90 text-ink shadow-card" aria-label="Próximo destaque">
            <Icon name="chevron-right" className="size-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
