/**
 * Telas dos serviços do sócio. Só nelas o site consulta o Lara com a sessão do sócio (validação do login e carrinho):
 * nas páginas institucionais, um Lara fora do ar ou um login vencido não pode tirar ninguém da página.
 */
const SERVICOS = ["/quadras", "/places", "/place", "/checkout", "/espacos-sociais", "/ingressos", "/torneios", "/mesas", "/replay", "/meus-videos", "/luz", "/profile", "/termo-menores", "/painel", "/login", "/forgot-password"];

const dentro = (pathname: string, raiz: string) => pathname === raiz || pathname.startsWith(raiz + "/");

export const ehServico = (pathname: string | null) => SERVICOS.some((raiz) => dentro(pathname ?? "", raiz));
