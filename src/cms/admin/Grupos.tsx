"use client";

import { useRowLabel } from "@payloadcms/ui";
import { groupLabel } from "@/lib/boards";

type Row = { group?: string; role?: string };
const text = (r?: Row) => (r?.group ? [groupLabel(r.group), r.role].filter(Boolean).join(": ") : "");

/** Título de cada linha de "Onde participa". */
export function GrupoLabel() {
  const { data } = useRowLabel<Row>();
  return <span>{text(data) || "Novo grupo"}</span>;
}
/** Coluna "Onde participa" da lista. */
export const GruposCell = ({ cellData }: { cellData?: Row[] }) => <span>{Array.isArray(cellData) ? cellData.map(text).join(" · ") : ""}</span>;
