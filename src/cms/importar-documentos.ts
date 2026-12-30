import config from "@payload-config";
import { getPayload } from "payload";
import { slugify } from "@/lib/text";
import documentos from "./conteudo/documentos.json";

/**
 * Traz os PDFs públicos do site antigo (`npm run cms:documentos`). Rode ANTES de apontar o domínio para o site novo.
 * Retomável: o que já entrou é pulado. `--limite 5` baixa só alguns, para testar.
 */
const ORIGIN = process.env.SITE_ANTIGO || "https://www.clubedosfuncionarios.com.br";
const at = process.argv.indexOf("--limite");
const limit = at > 0 ? Number(process.argv[at + 1]) : Infinity;
type Item = { type: string; title: string; legacyPath: string; year?: number; month?: number; group?: string };

const payload = await getPayload({ config });
const existing = await payload.find({ collection: "documents", pagination: false, depth: 0, select: { legacyPath: true, type: true } });
const key = (d: { type: string; legacyPath?: string | null }) => `${d.type} ${d.legacyPath}`;
const have = new Set(existing.docs.map((d) => key(d)));

let ok = 0;
const failed: string[] = [];
for (const d of documentos as Item[]) {
  if (ok >= limit) break;
  if (have.has(key(d))) continue;
  try {
    const res = await fetch(ORIGIN + encodeURI(d.legacyPath), { signal: AbortSignal.timeout(120_000) });
    if (!res.ok) throw new Error(`resposta ${res.status}`);
    const data = Buffer.from(await res.arrayBuffer());
    if (data.subarray(0, 1024).indexOf("%PDF-") < 0) throw new Error("não é um PDF");
    const name = `${slugify([d.type, d.group, d.title].filter(Boolean).join(" "))}${d.year && !d.title.includes(String(d.year)) ? `-${d.year}` : ""}.pdf`;
    await payload.create({ collection: "documents", context: { noRevalidate: true }, data: d as never, file: { data, name, mimetype: "application/pdf", size: data.length } });
    if (++ok % 25 === 0) console.log(`documentos: ${ok} importados`);
  } catch (e) {
    failed.push(`${d.title} (${d.legacyPath}): ${e instanceof Error ? e.message : e}`);
  }
}
console.log(`documentos: ${ok} importados agora, ${have.size} já existiam, ${failed.length} com falha`);
for (const f of failed) console.log(`  falhou: ${f}`);
console.log("Se o site já está no ar, salve qualquer item no painel (ou reinicie o serviço) para as páginas atualizarem.");
process.exit(failed.length ? 1 : 0);
