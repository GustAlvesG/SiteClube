/**
 * Remonta a cada navegação: o miolo da página nova materializa (opacidade + 8px + blur, 420ms)
 * como um bloco só. Cabeçalho, barra inferior e rodapé ficam no layout e não se mexem.
 * Ver .page-enter em globals.css e docs/movimento.md.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
