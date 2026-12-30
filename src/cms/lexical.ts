/**
 * Texto simples das cargas (src/cms/conteudo/*.json) → formato do editor do painel (Lexical).
 * Blocos: ["h2" | "h3" | "p", texto] e ["ul", [textos]]. No texto valem <strong>, <br> e <a href>.
 */
export type Block = [string, string | string[]];
type Node = { type: string; version: number; [k: string]: unknown };

const base = { version: 1, direction: "ltr" as const, format: "" as const, indent: 0 };
const decode = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const textNode = (text: string, bold: boolean): Node => ({ type: "text", version: 1, text: decode(text), format: bold ? 1 : 0, mode: "normal", style: "", detail: 0 });

export function inline(source: string): Node[] {
  const out: Node[] = [];
  let bold = false;
  let link: Node[] | null = null;
  for (const part of source.split(/(<[^>]+>)/).filter(Boolean)) {
    const target = link ?? out;
    if (part === "<strong>") bold = true;
    else if (part === "</strong>") bold = false;
    else if (part === "<br>") target.push({ type: "linebreak", version: 1 });
    else if (part.startsWith("<a ")) {
      link = [];
      const url = part.match(/href="([^"]+)"/)?.[1] ?? "/";
      out.push({ type: "link", ...base, version: 3, children: link, fields: { linkType: "custom", newTab: false, url } });
    } else if (part === "</a>") link = null;
    else if (part.startsWith("<")) throw new Error(`Marcação não prevista na carga: ${part}`);
    else target.push(textNode(part, bold));
  }
  return out;
}

export function toLexical(blocks: Block[]) {
  const children = blocks.map(([kind, value]): Node => {
    if (kind === "ul") {
      return { type: "list", ...base, listType: "bullet", tag: "ul", start: 1, children: (value as string[]).map((t, i) => ({ type: "listitem", ...base, value: i + 1, children: inline(t) })) };
    }
    return kind === "p"
      ? { type: "paragraph", ...base, textFormat: 0, textStyle: "", children: inline(value as string) }
      : { type: "heading", ...base, tag: kind, children: inline(value as string) };
  });
  return { root: { type: "root", ...base, children } };
}
