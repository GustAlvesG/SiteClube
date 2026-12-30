"use client";

import Image from "next/image";
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { HeroPhoto } from "@/lib/api/types";
import { comBaseUmaVez } from "@/socio/utils/base-path";
import { IconSwap } from "./Icon";

const INTERVAL = 7000; // tempo de cada foto
const FADE = 1400; // troca por esmaecimento (igual ao .hero-slide no CSS)
const ZOOM = 1.12; // escala máxima do zoom lento

/**
 * Fundo do topo da home: fotos em ordem aleatória, zoom lento (aproxima numa, afasta na seguinte)
 * e troca por esmaecimento a cada 7s.
 *
 * - Ordem: sorteada pelo heroOrderScript em <html data-hero> antes da primeira pintura. Até hidratar,
 *   o <style> gerado aqui mostra a 1ª foto sorteada; depois o estado assume.
 * - Zoom com Web Animations API: cada ativação cria uma animação nova (reinicia sempre); a foto que
 *   sai mantém a dela enquanto esmaece, sem "pulo" de escala. Só transform.
 * - Movimento contínuo exige pausa: botão visível; pausa também com a aba em segundo plano.
 * - prefers-reduced-motion: sem zoom e sem troca automática (a pessoa pode ligar a troca no botão).
 * - HeroProvider guarda a foto atual para o HeroSubtitle trocar o texto junto (texto especial da foto).
 */
type HeroState = { photos: HeroPhoto[]; current: number | null };
const Ctx = createContext<HeroState>({ photos: [], current: null });

export function HeroProvider({ photos, children }: { photos: HeroPhoto[]; children: ReactNode }) {
  const [current, setCurrent] = useState<number | null>(null);
  return (
    <Ctx.Provider value={{ photos, current }}>
      <HeroSlideshow photos={photos} onChange={setCurrent} />
      {children}
    </Ctx.Provider>
  );
}

/**
 * Subtítulo do topo. Se alguma foto tem texto especial, cada versão fica empilhada na mesma célula
 * da grade (a altura é a do texto mais longo: nada abaixo se mexe) e só a da foto atual aparece.
 */
export function HeroSubtitle({ texts, className }: { texts: (string | null)[]; className: string }) {
  const { current } = useContext(Ctx);
  if (new Set(texts).size <= 1) return texts[0] ? <p className={className}>{texts[0]}</p> : null;
  // Versões repetidas viram uma só camada (a troca só acontece quando o texto muda de fato).
  const unique = Array.from(new Set(texts));
  const active = current === null ? null : unique.indexOf(texts[current]);
  const preCss = texts.map((t, i) => `html[data-hero-first="${i}"] [data-hero-text="${unique.indexOf(t)}"]{opacity:1}`).join("");
  return (
    <div className="grid">
      <style>{preCss}</style>
      {unique.map((t, i) => (
        <p
          key={i}
          data-hero-text={i}
          aria-hidden={active === null ? i !== 0 : i !== active}
          className={`hero-text col-start-1 row-start-1 ${className} ${i === active ? "is-active" : ""}`}
        >
          {t}
        </p>
      ))}
    </div>
  );
}

function HeroSlideshow({ photos, onChange }: { photos: HeroPhoto[]; onChange: (i: number | null) => void }) {
  const n = photos.length;
  const [order, setOrder] = useState<number[] | null>(null); // null = antes de hidratar
  const [pos, setPos] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [step, setStep] = useState(0); // nº de trocas: alterna aproximar/afastar
  const [playing, setPlaying] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [reduced, setReduced] = useState(false);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const anims = useRef(new Map<number, Animation>());

  useEffect(() => {
    const html = document.documentElement;
    const fromScript = (html.getAttribute("data-hero") ?? "").split(",").map(Number).filter((x) => x >= 0 && x < n);
    setOrder(new Set(fromScript).size === n ? fromScript : photos.map((_, i) => i));
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(rm);
    setPlaying(!rm);
    const vis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, [n, photos]);

  // Só depois que o estado marcou a foto ativa a regra de pré-hidratação sai (nenhum quadro vazio).
  useEffect(() => {
    if (order) document.documentElement.removeAttribute("data-hero-first");
  }, [order]);

  const current = order ? order[pos] : null;
  const leaving = order && prev !== null ? order[prev] : null;
  const paused = !playing || hidden;

  // Layout effect: o subtítulo troca no mesmo quadro que a foto (antes da regra de pré-hidratação sair).
  useLayoutEffect(() => onChange(current), [current, onChange]);

  // Troca automática.
  useEffect(() => {
    if (!order || paused || n < 2) return;
    const t = window.setTimeout(() => {
      setPrev(pos);
      setPos((pos + 1) % n);
      setStep((s) => s + 1);
    }, INTERVAL);
    return () => window.clearTimeout(t);
  }, [order, paused, pos, n]);

  // Zoom da foto que entra; cancela o das fotos paradas (a que sai continua o seu).
  useEffect(() => {
    if (current === null) return;
    anims.current.forEach((a, i) => { if (i !== current && i !== leaving) { a.cancel(); anims.current.delete(i); } });
    const el = layers.current[current];
    if (!el || reduced) return;
    const zoomIn = step % 2 === 0;
    const a = el.animate(
      [{ transform: `scale(${zoomIn ? 1 : ZOOM})` }, { transform: `scale(${zoomIn ? ZOOM : 1})` }],
      { duration: INTERVAL + FADE * 2, easing: "linear", fill: "forwards" },
    );
    anims.current.get(current)?.cancel();
    anims.current.set(current, a);
    if (paused) a.pause();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só ao trocar de foto
  }, [current, reduced]);

  // Pausa congela o zoom de todas as fotos visíveis.
  useEffect(() => {
    anims.current.forEach((a) => (paused ? a.pause() : a.play()));
  }, [paused]);

  // Antes de hidratar: mostra a 1ª foto sorteada pelo script (uma regra por foto).
  const preHydrationCss = photos.map((_, i) => `html[data-hero-first="${i}"] [data-hero-slide="${i}"]{opacity:1}`).join("");

  return (
    <>
      <style>{preHydrationCss}</style>
      {/* isolate: os z-index da troca ficam presos aqui dentro e não passam à frente do degradê e do título. */}
      <div className="absolute inset-0 isolate">
        {photos.map((p, i) => {
          const active = i === current;
          return (
            <div
              key={p.image.url + i}
              data-hero-slide={i}
              aria-hidden={order ? !active : undefined}
              className={`hero-slide ${active ? "is-active" : ""} ${i === leaving && !active ? "is-leaving" : ""}`}
            >
              <div ref={(el) => { layers.current[i] = el; }} className="absolute inset-0">
                <Image
                  src={comBaseUmaVez(p.image.url)}
                  alt={p.image.alt}
                  fill
                  sizes="100vw"
                  quality={75}
                  loading="eager"
                  className="object-cover"
                  style={{ objectPosition: p.image.focus ?? undefined }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Legenda da foto + pausa, na base do topo. */}
      <div className="absolute inset-x-0 bottom-0 z-10">
        <div className="mx-auto flex max-w-page items-center justify-between gap-3 px-4 pb-5 sm:px-6 sm:pb-7">
          <p className="min-w-0 truncate text-xs font-semibold text-ink-3" aria-live="off">
            {photos[current ?? 0].caption}
          </p>
          <button
            type="button"
            onClick={() => setPlaying((v) => !v)}
            className="press flex size-10 shrink-0 items-center justify-center rounded-full border border-[rgb(255_255_255/.35)] bg-[rgb(255_255_255/.12)] backdrop-blur hover:bg-[rgb(255_255_255/.2)]"
            aria-label={playing ? "Pausar fotos do topo" : "Passar fotos do topo"}
          >
            <IconSwap on={playing} a="pause" b="play" className="size-4" />
          </button>
        </div>
      </div>
    </>
  );
}
