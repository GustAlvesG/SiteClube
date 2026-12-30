"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { areaVars } from "@/lib/areas";
import { ACCOUNT, PRIMARY, type NavGroup } from "@/lib/navigation";
import { useCart } from "@/socio/context/CartContext";
import { comBase } from "@/socio/utils/base-path";
import { Icon, IconSwap } from "./Icon";
import { Shield } from "./Shield";

/** Telas que pertencem a uma aba com outro endereço. */
const ALIASES: Record<string, string[]> = { "/quadras": ["/places", "/place", "/checkout"], "/ingressos": ["/torneios", "/mesas"] };
const inside = (path: string, href: string) => path === href || path.startsWith(`${href}/`);
const isActive = (path: string, href: string) => (href === "/" ? path === "/" : [href, ...(ALIASES[href] ?? [])].some((h) => inside(path, h)));

/* ---------- Logo: único lugar onde o carmim aparece ---------- */
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex min-h-11 items-center gap-2.5" aria-label="Clube dos Funcionários, página inicial">
      <Shield className="h-9 w-8 shrink-0 text-carmim" />
      {!compact && (
        <span className="leading-tight">
          <span className="block font-display text-[15px] font-bold tracking-tight">Clube dos Funcionários</span>
          <span className="block text-[11px] font-semibold text-ink-3">Volta Redonda · desde 1942</span>
        </span>
      )}
    </Link>
  );
}

/* ---------- Tema ---------- */
export function ThemeToggle({ className = "inline-flex" }: { className?: string }) {
  const [dark, setDark] = useState<boolean | null>(null);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  const toggle = () => {
    const html = document.documentElement;
    const next = !html.classList.contains("dark");
    // A troca de cores é instantânea: sem isso, só os elementos com transição de cor "deslizariam".
    html.classList.add("theme-switching");
    html.classList.toggle("dark", next);
    requestAnimationFrame(() => requestAnimationFrame(() => html.classList.remove("theme-switching")));
    try { localStorage.setItem("theme", next ? "dark" : "light"); } catch {}
    setDark(next);
  };
  return (
    <button type="button" onClick={toggle} className={`press ${className} size-11 items-center justify-center rounded-full text-ink-2 hover:bg-subtle hover:text-ink`} aria-label={dark ? "Usar tema claro" : "Usar tema escuro"}>
      <IconSwap on={!!dark} a="sun" b="moon" />
    </button>
  );
}

/* ---------- Conta do sócio (sessão do Lara, a mesma das reservas) ---------- */
function AccountSection({ onClose }: { onClose: () => void }) {
  const { data: session } = useSession();
  if (!session?.user) return null;
  // O link do painel de números é só conveniência: quem autoriza é o Lara, a cada página.
  const items = [...ACCOUNT, ...(session.user.site_role === "administrador" ? [{ label: "Painel de números", href: "/painel" }] : [])];
  return (
    <section style={areaVars("perfil")} aria-label="Minha conta">
      <div className="mb-1 flex items-center gap-3 px-2">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-area text-area-ink"><Icon name="user" /></span>
        <p className="min-w-0 leading-tight">
          <strong className="block truncate">{session.user.name}</strong>
          {session.user.title && <span className="text-sm text-ink-2">Matrícula <span className="font-mono">{session.user.title}</span></span>}
        </p>
      </div>
      <ul>
        {items.map((i) => (
          <li key={i.href}>
            <Link href={i.href} onClick={onClose} className="flex min-h-12 items-center justify-between rounded-xl px-2 hover:bg-subtle">
              {i.label}
              <Icon name="chevron-right" className="size-4 text-ink-3" />
            </Link>
          </li>
        ))}
        <li>
          <button type="button" onClick={() => signOut({ callbackUrl: comBase("/login") })} className="flex min-h-12 w-full items-center justify-between rounded-xl px-2 text-left font-bold text-danger hover:bg-subtle">
            Sair <Icon name="logout" className="size-4" />
          </button>
        </li>
      </ul>
    </section>
  );
}

/* ---------- Menu completo: <dialog> (gaveta de baixo no celular, painel lateral no computador) ---------- */
function MenuSheet({ open, onClose, links, groups }: { open: boolean; onClose: () => void; groups: NavGroup[]; links: { memberPortal: string } }) {
  const ref = useRef<HTMLDialogElement>(null);
  const path = usePathname() ?? "";
  const { status } = useSession();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  useEffect(() => { onClose(); }, [path]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      aria-label="Menu"
      className="sheet fixed inset-x-0 bottom-0 top-auto m-0 max-h-[88dvh] w-full max-w-none overflow-y-auto rounded-t-[24px] bg-surface p-0 text-ink shadow-pop backdrop:bg-black/50 lg:inset-y-0 lg:left-auto lg:right-0 lg:max-h-none lg:h-dvh lg:w-[420px] lg:rounded-none lg:rounded-l-[24px]"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-surface px-4 py-2">
        <span className="mx-auto mt-1 block h-1.5 w-10 rounded-full bg-line-strong lg:hidden" aria-hidden="true" />
        <button type="button" onClick={onClose} className="press absolute right-2 top-1 inline-flex size-11 items-center justify-center rounded-full hover:bg-subtle" aria-label="Fechar menu">
          <Icon name="x" />
        </button>
        <span className="hidden font-display font-semibold lg:block">Menu</span>
      </div>
      <div className="flex flex-col gap-6 p-4 pb-safe">
        <form action={comBase("/busca")} role="search" className="relative">
          <label htmlFor="menu-q" className="sr-only">Buscar no site</label>
          <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink-3" />
          <input id="menu-q" name="q" type="search" placeholder="Buscar modalidade, notícia, evento" className="h-12 w-full rounded-full border pl-12 pr-4 text-base" />
        </form>

        <div className="grid grid-cols-2 gap-2">
          {status !== "authenticated" && (
            <Link href="/login" onClick={onClose} className="press flex min-h-14 items-center gap-2 rounded-2xl bg-grena px-4 text-sm font-bold text-white">
              <Icon name="user" /> Entrar
            </Link>
          )}
          <a href={links.memberPortal} target="_blank" rel="noopener" className="press flex min-h-14 items-center gap-2 rounded-2xl border border-line-strong px-4 text-sm font-bold">
            <Icon name="external" /> Portal do Sócio
          </a>
        </div>

        <AccountSection onClose={onClose} />

        <nav aria-label="Seções" className="xl:hidden">
          <ul className="grid grid-cols-1 gap-1">
            {PRIMARY.slice(4).map((i) => (
              <li key={i.href}>
                <Link href={i.href} className="flex min-h-12 items-center gap-3 rounded-xl px-2 font-bold hover:bg-subtle" style={areaVars(i.area)}>
                  <span className="flex size-9 items-center justify-center rounded-xl bg-area text-area-ink"><Icon name={i.icon} className="size-5" /></span>
                  {i.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {groups.map((g) => (
          <section key={g.label} style={areaVars(g.area)}>
            <h2 className="mb-1 flex items-center gap-2 px-2 label-section">
              <span className="flex size-6 items-center justify-center rounded-lg bg-area text-area-ink"><Icon name={g.icon} className="size-3.5" /></span>
              {g.label}
            </h2>
            <ul>
              {g.items.map((i) => (
                <li key={i.href}>
                  <Link href={i.href} onClick={onClose} className="flex min-h-12 items-center justify-between rounded-xl px-2 hover:bg-subtle">
                    {i.label}
                    <Icon name="chevron-right" className="size-4 text-ink-3" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </dialog>
  );
}

/* ---------- Cabeçalho + barra inferior ---------- */
export function SiteChrome({ links, groups }: { groups: NavGroup[]; links: { memberPortal: string } }) {
  const path = usePathname() ?? "";
  const [menu, setMenu] = useState(false);
  const { data: session } = useSession();
  const { cart } = useCart();
  const close = useCallback(() => setMenu(false), []);

  // Na home o cabeçalho fica transparente sobre a foto (#hero) e ganha fundo quando ela passa
  // por baixo dele. Nas outras páginas é sempre sólido.
  const landing = path === "/";
  const [overPhoto, setOverPhoto] = useState(landing);
  useEffect(() => {
    if (!landing) { setOverPhoto(false); return; }
    let frame = 0;
    const check = () => {
      frame = 0;
      const hero = document.getElementById("hero");
      setOverPhoto(!!hero && hero.getBoundingClientRect().bottom > 72);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(check); };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(frame); };
  }, [landing]);

  return (
    <>
      <header
        data-over-photo={overPhoto || undefined}
        className={`site-header sticky top-0 z-40 border-b ${overPhoto ? "on-photo border-transparent bg-transparent" : "border-line bg-surface/90 shadow-card backdrop-blur supports-[backdrop-filter]:bg-surface/80"}`}
        style={{ top: "env(safe-area-inset-top, 0px)" }}
      >
        <div className="mx-auto flex h-16 max-w-page items-center gap-2 px-4 sm:px-6">
          <Logo />
          <nav aria-label="Principal" className="ml-3 hidden lg:block xl:ml-6">
            <ul className="flex items-center gap-1">
              {PRIMARY.map((i, n) => (
                <li key={i.href} className={n > 4 ? "hidden xl:block" : undefined}>
                  <Link
                    href={i.href}
                    aria-current={isActive(path, i.href) ? "page" : undefined}
                    className="press inline-flex min-h-11 items-center rounded-full px-3 text-sm font-bold text-ink-2 hover:bg-subtle hover:text-ink aria-[current=page]:bg-grena-tint aria-[current=page]:text-grena-ink"
                  >
                    {i.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <Link href="/busca" className="press inline-flex size-11 items-center justify-center rounded-full text-ink-2 hover:bg-subtle hover:text-ink" aria-label="Buscar no site">
              <Icon name="search" />
            </Link>
            {/* No celular a sacola toma o lugar do tema: não cabem os dois ao lado do logo em 360px. */}
            <ThemeToggle className={cart.length > 0 ? "hidden sm:inline-flex" : "inline-flex"} />
            {cart.length > 0 && (
              <Link href="/checkout" aria-label={`Carrinho: ${cart.length} ${cart.length === 1 ? "horário" : "horários"}`} className="press relative inline-flex size-11 items-center justify-center rounded-full text-ink-2 hover:bg-subtle hover:text-ink">
                <Icon name="bag" />
                <span className="absolute right-0.5 top-0.5 flex size-5 items-center justify-center rounded-full bg-grena text-[11px] font-bold text-white">{cart.length}</span>
              </Link>
            )}
            {session?.user ? (
              <button type="button" onClick={() => setMenu(true)} aria-haspopup="dialog" aria-label="Minha conta" className="press ml-1 hidden min-h-11 max-w-40 items-center gap-2 rounded-full bg-grena px-5 text-sm font-bold text-white hover:bg-grena-hover sm:inline-flex">
                <Icon name="user" className="size-4 shrink-0" /> <span className="truncate">{session.user.name?.split(" ")[0]}</span>
              </button>
            ) : (
              <Link href="/login" className="press ml-1 hidden min-h-11 items-center gap-2 rounded-full bg-grena px-5 text-sm font-bold text-white hover:bg-grena-hover sm:inline-flex">
                <Icon name="user" className="size-4" /> Entrar
              </Link>
            )}
            <button type="button" onClick={() => setMenu(true)} className="press hidden min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold text-ink-2 hover:bg-subtle lg:inline-flex" aria-haspopup="dialog">
              <Icon name="menu" /> Mais
            </button>
          </div>
        </div>
      </header>

      {/* Barra inferior do celular: as 4 seções mais usadas + menu, ao alcance do polegar. */}
      <nav aria-label="Atalhos" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 backdrop-blur pb-safe lg:hidden">
        <ul className="mx-auto grid max-w-md grid-cols-5">
          {PRIMARY.slice(0, 4).map((i) => {
            const active = isActive(path, i.href);
            return (
              <li key={i.href}>
                <Link href={i.href} aria-current={active ? "page" : undefined} className={`press flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-bold ${active ? "text-grena-ink" : "text-ink-3"}`}>
                  <span className={`flex h-7 w-12 items-center justify-center rounded-full transition-[background-color,transform] duration-[var(--dur-2)] ease-[var(--ease-out)] ${active ? "scale-100 bg-grena-tint" : "scale-90"}`}>
                    <Icon name={i.icon} className="size-5" />
                  </span>
                  {i.label}
                </Link>
              </li>
            );
          })}
          <li>
            <button type="button" onClick={() => setMenu(true)} aria-haspopup="dialog" className="press flex h-16 w-full flex-col items-center justify-center gap-1 text-[11px] font-bold text-ink-3">
              <span className="flex h-7 w-12 items-center justify-center rounded-full"><Icon name="menu" className="size-5" /></span>
              Menu
            </button>
          </li>
        </ul>
      </nav>

      <MenuSheet open={menu} onClose={close} links={links} groups={groups} />
    </>
  );
}
