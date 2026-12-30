import { cleanHtml } from "@/lib/richText";

/** Texto formatado do sistema interno (notícias). Sempre limpo no servidor; estilo em .rich-text. */
export function RichText({ html, className = "" }: { html: string; className?: string }) {
  return <div className={`rich-text ${className}`} dangerouslySetInnerHTML={{ __html: cleanHtml(html) }} />;
}
