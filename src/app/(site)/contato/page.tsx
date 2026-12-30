import type { Metadata } from "next";
import { ContactPage } from "@/components/ContactPage";

export const metadata: Metadata = { title: "Fale conosco", description: "Envie sua mensagem ao Clube dos Funcionários." };
export const revalidate = 300;

export default function Contact() {
  return <ContactPage kind="contato" title="Fale conosco" icon="chat">Dúvidas, sugestões e pedidos sobre o Clube.</ContactPage>;
}
