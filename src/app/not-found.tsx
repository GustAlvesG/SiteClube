import Link from "next/link";
import { EmptyState, Page, btn } from "@/components/ui";

export default function NotFound() {
  return (
    <Page narrow>
      <EmptyState icon="info">
        <h1 className="mb-2 font-display text-xl font-semibold text-ink">Página não encontrada</h1>
        <p className="mb-4">O endereço pode ter mudado com o novo site.</p>
        <div className="flex flex-wrap justify-center gap-2">
          <Link href="/" className={btn.primary}>Ir para o início</Link>
          <Link href="/busca" className={btn.secondary}>Buscar no site</Link>
        </div>
      </EmptyState>
    </Page>
  );
}
