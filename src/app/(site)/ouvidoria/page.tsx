import type { Metadata } from "next";
import { ContactPage } from "@/components/ContactPage";

export const metadata: Metadata = { title: "Ouvidoria", description: "Registre reclamações, denúncias e elogios na ouvidoria do Clube." };
export const revalidate = 300;

export default function Ombudsman() {
  return <ContactPage kind="ouvidoria" title="Ouvidoria" icon="shield">Registre uma reclamação, crítica, denúncia ou elogio. Você recebe um número de protocolo.</ContactPage>;
}
