"use client";

/**
 * Compra de ingressos de um evento. Aberta (o não sócio compra sem login):
 * - sócio logado → checkout do sócio (pessoas do título, preço de sócio);
 * - sem login, ou o sócio no atalho `?modo=nao-socio` (alguém de fora do
 *   título) → checkout do não sócio.
 *
 * O evento é RELIDO ao abrir (o lote vira sozinho: esgotou ou passou a data);
 * o site nunca usa preço guardado de outra tela. Criado o pedido, a pessoa
 * segue para a página dele, onde estão o contador e o pagamento.
 *
 * [sessões] Com a tela aberta, relê o evento quando passa o `sales_ends_at`
 * mais próximo (a diária para de vender no fim da sessão): o checkout tira do
 * pedido o que fechou antes de a pessoa reservar.
 */

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faCircleExclamation, faRotateRight } from "@fortawesome/free-solid-svg-icons";
import globalStyle from "@/socio/styles/page.module.css";
import ui from "@/socio/styles/ui.module.css";
import style from "@/socio/styles/ticket.module.css";
import { Loading } from "@/socio/components/Common/loading";
import ReplayNotice from "@/socio/components/Replay/ReplayNotice";
import { EventsCover } from "@/socio/components/UI/covers";
import { PageHeader } from "@/socio/components/UI/ui";
import MemberCheckout from "@/socio/components/Ticket/MemberCheckout";
import GuestCheckout from "@/socio/components/Ticket/GuestCheckout";
import EventUnavailable from "@/socio/components/Ticket/EventUnavailable";
import useSalesChangeReload from "@/socio/components/Ticket/useSalesChangeReload";
import { fetchEvent, type TicketEvent, type TicketFailure } from "@/socio/services/ticket-api";
import { eventHref, formatInstant, formatWhen, idFromParam } from "@/socio/utils/ticket";

function BuyContent() {
    const { status } = useSession();
    const params = useParams();
    const pathname = usePathname() ?? "";
    const router = useRouter();
    const searchParams = useSearchParams();
    const eventId = idFromParam(params?.id);
    const guestMode = searchParams?.get("modo") === "nao-socio";

    const [event, setEvent] = useState<TicketEvent | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<TicketFailure | null>(null);

    const load = useCallback(
        async (quiet = false) => {
            if (!eventId) {
                setLoading(false);
                return;
            }
            if (!quiet) setLoading(true);
            const result = await fetchEvent(eventId);
            if (result.ok) {
                setEvent(result.data);
                setError(null);
            } else if (!quiet) {
                setError(result);
            }
            setLoading(false);
        },
        [eventId]
    );

    useEffect(() => {
        load();
    }, [load]);

    const reloadQuiet = useCallback(() => load(true), [load]);
    useSalesChangeReload(event, reloadQuiet);


    let body: React.ReactNode;
    if (loading || status === "loading") {
        body = <Loading />;
    } else if (!eventId || error?.status === 404) {
        // Encerrado, cancelado ou fora do ar: a Lara responde 404 `event_not_found`.
        body = <EventUnavailable />;
    } else if (error || !event) {
        body = (
            <ReplayNotice
                icon={faCircleExclamation}
                title="Não conseguimos carregar o evento"
                description={error?.error}
                tone="alert"
                action={
                    <button type="button" className={`${ui.btn} ${ui.btnPrimary}`} onClick={() => load()}>
                        <FontAwesomeIcon icon={faRotateRight} /> Tentar novamente
                    </button>
                }
            />
        );
    } else if (!event.sales_open) {
        body = (
            <ReplayNotice
                icon={faCircleExclamation}
                title="Vendas fechadas"
                description={
                    event.sales_starts_at && Date.parse(event.sales_starts_at) > Date.now()
                        ? `As vendas abrem em ${formatInstant(event.sales_starts_at)}.`
                        : "As vendas deste evento não estão abertas."
                }
                action={
                    <Link href={eventHref(event)} className={`${ui.btn} ${ui.btnPrimary}`}>
                        Ver o evento
                    </Link>
                }
            />
        );
    } else if (status === "authenticated" && !guestMode) {
        body = (
            <MemberCheckout
                event={event}
                onEventReload={reloadQuiet}
                onGuestMode={() => router.push(`${pathname}?modo=nao-socio`)}
            />
        );
    } else {
        body = (
            <GuestCheckout
                event={event}
                onEventReload={reloadQuiet}
                onMemberMode={status === "authenticated" ? () => router.push(pathname) : undefined}
            />
        );
    }

    return (
        <>
            {event && (
                <Link href={eventHref(event)} className={style.backLink}>
                    <FontAwesomeIcon icon={faArrowLeft} /> {event.title}
                </Link>
            )}
            {event && (
                <PageHeader
                    kicker={status === "authenticated" && !guestMode ? "Compra de sócio" : "Compra sem cadastro"}
                    title="Comprar ingressos"
                    lead={[formatWhen(event.starts_at, event.ends_at, event.days), event.venue].filter(Boolean).join(" · ")}
                />
            )}
            {body}
        </>
    );
}

export default function TicketBuyPage() {
    return (
        <div className={globalStyle.page}>
            <EventsCover />
            <div className={`${globalStyle.main} ${ui.page}`}>
                <Suspense fallback={<Loading />}>
                    <BuyContent />
                </Suspense>
            </div>
        </div>
    );
}
