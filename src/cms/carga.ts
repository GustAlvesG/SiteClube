import path from "node:path";
import config from "@payload-config";
import { getPayload } from "payload";
import { categories } from "@/lib/api/fixtures/content";
import { hero } from "@/lib/api/fixtures/hero";
import { settings } from "@/lib/api/fixtures/settings";
import duvidas from "./conteudo/duvidas.json";
import modalidades from "./conteudo/modalidades.json";
import paginas from "./conteudo/paginas.json";
import { toLexical, type Block } from "./lexical";

/**
 * Carga inicial (`npm run cms:carga`): conteúdo real do site antigo (lido em 30/12/2026) e o primeiro usuário.
 * Só preenche o que está vazio: rodar de novo nunca mexe no que foi editado no painel.
 * Notícias, eventos e galerias não entram: virão do banco do site antigo.
 */
const payload = await getPayload({ config });
const context = { noRevalidate: true };
const empty = async (collection: Parameters<typeof payload.count>[0]["collection"]) => (await payload.count({ collection })).totalDocs === 0;
const done = (what: string, n: number) => console.log(`carga: ${what} (${n})`);

if (await empty("users")) {
  const { ADMIN_NOME, ADMIN_EMAIL, ADMIN_SENHA } = process.env;
  if (ADMIN_EMAIL && ADMIN_SENHA) {
    if (ADMIN_SENHA.length < 12) throw new Error("ADMIN_SENHA precisa ter pelo menos 12 caracteres.");
    await payload.create({ collection: "users", data: { name: ADMIN_NOME || "Administrador", email: ADMIN_EMAIL, password: ADMIN_SENHA } });
    done("primeiro usuário", 1);
  } else if (process.env.NODE_ENV === "production") {
    // Sem usuário, a tela de primeiro acesso do painel ficaria aberta a qualquer visitante.
    throw new Error("Defina ADMIN_EMAIL e ADMIN_SENHA para criar o primeiro usuário.");
  }
}
if (await empty("news-categories")) {
  for (const { name } of categories) await payload.create({ collection: "news-categories", data: { name }, context });
  done("categorias", categories.length);
}
if (await empty("pages")) {
  for (const p of paginas) {
    await payload.create({ collection: "pages", context, data: { title: p.title, slug: p.slug, section: p.section as "o-clube" | "administracao", body: toLexical(p.body as Block[]), _status: "published" } });
  }
  done("páginas", paginas.length);
}
if (await empty("faq")) {
  for (const data of duvidas) await payload.create({ collection: "faq", data, context });
  done("dúvidas", duvidas.length);
}
if (await empty("sports")) {
  for (const s of modalidades) {
    await payload.create({ collection: "sports", context, data: { name: s.name, slug: s.slug, icon: s.icon as "trophy", details: toLexical(s.body as Block[]), _status: "published" } });
  }
  done("modalidades", modalidades.length);
}
if (!(await payload.findGlobal({ slug: "site-settings" })).email) {
  await payload.updateGlobal({ slug: "site-settings", context, data: {
    ...settings, phones: settings.phones.join("\n"), hours: settings.hours.map((h) => ({ label: h.label, lines: h.lines.join("\n") })),
  } });
  done("rodapé e contatos", 1);
}
if (!(await payload.findGlobal({ slug: "home-hero" })).title) {
  const photos = [];
  for (const { image, caption, text } of hero.photos) {
    const [focalX, focalY] = (image.focus ?? "50% 50%").split(" ").map((v) => parseFloat(v));
    const m = await payload.create({ collection: "media", context, filePath: path.resolve("public", image.url.slice(1)), data: { alt: image.alt, focalX, focalY } });
    photos.push({ image: m.id, caption, text });
  }
  const { eyebrow, title, subtitle, ctas } = hero;
  await payload.updateGlobal({ slug: "home-hero", context, data: { eyebrow, title, subtitle, ctas, photos } });
  done("topo da home", photos.length);
}
console.log("carga: concluída");
process.exit(0);
