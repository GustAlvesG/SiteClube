"use client";

import { Button, useDocumentInfo } from "@payloadcms/ui";
import { publicPath } from "@/lib/publicPath";
import { comBase } from "@/socio/utils/base-path";

/** Abre a versão publicada em outra aba. Só aparece quando existe algo no ar. */
export function VerNoSite() {
  const { id, collectionSlug, globalSlug, hasPublishedDoc, data } = useDocumentInfo();
  const path = publicPath(collectionSlug ?? globalSlug ?? "", data ?? {});
  const live = globalSlug || (collectionSlug === "faq" || collectionSlug === "people" ? id : hasPublishedDoc);
  if (!path || !live) return null;
  if (collectionSlug === "news" && data?.publishedAt && new Date(data.publishedAt) > new Date()) {
    return <span className="cf-scheduled">Agendada: ainda não aparece no site</span>;
  }
  return <Button el="anchor" url={comBase(`/previa/sair?para=${path}`)} newTab buttonStyle="secondary" size="medium" margin={false} className="cf-ver">Ver no site</Button>;
}
