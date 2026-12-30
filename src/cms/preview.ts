import type { LivePreviewConfig } from "payload";
import { comBase } from "@/socio/utils/base-path";

/** Cadastros com rascunho e página própria no site. */
export const PREVIEWABLE = ["news", "events", "galleries", "sports", "highlights", "pages"];

export const livePreview: LivePreviewConfig & { collections: string[] } = {
  collections: PREVIEWABLE,
  url: ({ data, collectionConfig }) => (data?.id && collectionConfig ? comBase(`/previa?colecao=${collectionConfig.slug}&id=${data.id}`) : null),
  breakpoints: [
    { name: "celular", label: "Celular", width: 390, height: 844 },
    { name: "tablet", label: "Tablet", width: 820, height: 1180 },
    { name: "computador", label: "Computador", width: 1280, height: 800 },
  ],
};
