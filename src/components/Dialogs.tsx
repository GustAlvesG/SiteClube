"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Img, Video } from "@/lib/api/types";
import { formatDate } from "@/lib/format";
import { Icon } from "./Icon";
import { Media } from "./ui";

/**
 * <dialog> nativo com showModal(): foco preso, Esc fecha, fundo inerte. Fecha ao tocar fora.
 * Entrada e saída animadas pelo CSS (dialog.modal em globals.css). O conteúdo continua montado
 * depois de fechar, para a saída não mostrar uma caixa vazia.
 */
function useDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const close = () => onClose();
    const backdrop = (e: MouseEvent) => { if (e.target === d) d.close(); };
    d.addEventListener("close", close);
    d.addEventListener("click", backdrop);
    return () => { d.removeEventListener("close", close); d.removeEventListener("click", backdrop); };
  }, [onClose]);
  return ref;
}

const dialogCls = "modal m-auto w-[min(100%-2rem,960px)] rounded-card bg-surface p-0 text-ink shadow-pop backdrop:bg-black/70";
const roundBtn = "press flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-subtle";

/** Faixa de vídeos: o player do YouTube (nocookie) só carrega depois do clique. */
export function VideoList({ videos }: { videos: Video[] }) {
  const [current, setCurrent] = useState<Video | null>(null);
  const [open, setOpen] = useState(false);
  const ref = useDialog(open, () => setOpen(false));
  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-3">
        {videos.map((v) => (
          <li key={v.id}>
            <button type="button" onClick={() => { setCurrent(v); setOpen(true); }} className="card-lift group block w-full overflow-hidden rounded-card bg-surface text-left">
              <div className="relative">
                <Media src={v.thumb} alt="" area="lara" icon="play" ratio="video" />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex size-14 items-center justify-center rounded-full bg-grena text-white shadow-pop transition-transform duration-[var(--dur-2)] ease-[var(--ease-out)] group-hover:scale-[1.06]">
                    {/* Triângulo deslocado 2px: centro óptico, não geométrico. */}
                    <Icon name="play" className="size-6 translate-x-0.5" />
                  </span>
                </span>
              </div>
              <span className="block p-4">
                <span className="block font-bold">{v.title}</span>
                <span className="mt-1 block font-mono text-xs text-ink-3">{formatDate(v.publishedAt)}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <dialog ref={ref} className={dialogCls} aria-label={current?.title ?? "Vídeo"}>
        {current && (
          <div>
            <div className="flex items-center justify-between gap-3 p-3 pl-5">
              <h2 className="font-bold">{current.title}</h2>
              <button type="button" onClick={() => setOpen(false)} className={roundBtn} aria-label="Fechar vídeo">
                <Icon name="x" />
              </button>
            </div>
            <div className="aspect-video bg-black">
              {/* O iframe sai junto com o fechamento: o som para na hora, a caixa sai animada. */}
              {open && (
                <iframe
                  className="size-full"
                  src={`https://www.youtube-nocookie.com/embed/${current.id}?autoplay=1&rel=0`}
                  title={current.title}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

/** Grade de fotos + visualizador: setas do teclado, deslizar no celular, Esc fecha. */
export function Lightbox({ photos }: { photos: Img[] }) {
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [animate, setAnimate] = useState(true); // teclado troca na hora (Emil: atalho não anima)
  const [open, setOpen] = useState(false);
  const ref = useDialog(open, () => setOpen(false));
  const startX = useRef<number | null>(null);
  const n = photos.length;
  const move = (d: 1 | -1, animated = true) => { setDir(d); setAnimate(animated); setIndex((i) => (i + d + n) % n); };

  return (
    <>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
        {photos.map((p, i) => (
          <li key={i}>
            <button type="button" onClick={() => { setIndex(i); setOpen(true); }} className="press block w-full overflow-hidden rounded-xl" aria-label={`Abrir ${p.alt}`}>
              <Media src={p.url} alt="" area="externos" icon="image" ratio="sq" sizes="(min-width:1024px) 25vw, 50vw" />
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={ref}
        className={`${dialogCls} bg-transparent shadow-none`}
        aria-label="Visualizador de fotos"
        onKeyDown={(e) => { if (e.key === "ArrowRight") move(1, false); if (e.key === "ArrowLeft") move(-1, false); }}
      >
        <figure
          className="relative overflow-hidden rounded-card bg-surface"
          onPointerDown={(e) => { startX.current = e.clientX; }}
          onPointerUp={(e) => {
            if (startX.current === null) return;
            const dx = e.clientX - startX.current;
            if (Math.abs(dx) > 50) move(dx < 0 ? 1 : -1);
            startX.current = null;
          }}
        >
          {/* key muda a cada foto: a nova entra do lado para onde a pessoa foi (--dir). */}
          <div key={index} className={animate ? "photo-swap" : undefined} style={{ ["--dir" as string]: dir } as CSSProperties}>
            <Media src={photos[index]?.url} alt={photos[index]?.alt ?? ""} area="externos" icon="image" ratio="short" sizes="960px" />
          </div>
          <figcaption className="flex items-center justify-between gap-2 p-2 pl-4">
            <span className="font-mono text-sm text-ink-2 tabular" aria-live="polite">{index + 1} / {n}</span>
            <span className="flex gap-1">
              <button type="button" onClick={() => move(-1)} className={roundBtn} aria-label="Foto anterior"><Icon name="chevron-left" /></button>
              <button type="button" onClick={() => move(1)} className={roundBtn} aria-label="Próxima foto"><Icon name="chevron-right" /></button>
              <button type="button" onClick={() => setOpen(false)} className={roundBtn} aria-label="Fechar visualizador"><Icon name="x" /></button>
            </span>
          </figcaption>
        </figure>
      </dialog>
    </>
  );
}
