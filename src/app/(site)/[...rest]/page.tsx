import { notFound } from "next/navigation";

/** Com dois layouts raiz (site e painel), endereço desconhecido precisa desta rota para usar o not-found do site. */
export default function Unknown() {
  notFound();
}
