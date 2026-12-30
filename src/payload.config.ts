import path from "node:path";
import { fileURLToPath } from "node:url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { nodemailerAdapter } from "@payloadcms/email-nodemailer";
import { BlocksFeature, lexicalEditor, LinkFeature } from "@payloadcms/richtext-lexical";
import { pt } from "@payloadcms/translations/languages/pt";
import { buildConfig } from "payload";
import sharp from "sharp";
import { Documents, Media } from "./cms/collections/arquivos";
import { Events, Faq, Galleries, Highlights, News, NewsCategories, Pages, Sports } from "./cms/collections/conteudo";
import { BoardTexts, People } from "./cms/collections/poderes";
import { Messages, Users } from "./cms/collections/sistema";
import { HomeHero, SiteSettings } from "./cms/globals";
import { livePreview } from "./cms/preview";
import { youtubeId } from "./lib/youtubeId";
import { comBase, EM_HOMOLOGACAO } from "./socio/utils/base-path";

const dir = path.dirname(fileURLToPath(import.meta.url));
const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, EMAIL_FROM } = process.env;

/** Painel (/admin) e banco do site. Mudou um campo? `npm run cms:gerar` e `npm run cms:migracao -- nome`. */
export default buildConfig({
  secret: process.env.PAYLOAD_SECRET || "",
  // push: false = o banco só muda por migração, igual no desenvolvimento e no servidor.
  db: postgresAdapter({ pool: { connectionString: process.env.DATABASE_URL }, migrationDir: path.resolve(dir, "migrations"), push: false }),
  editor: lexicalEditor({
    features: ({ defaultFeatures }) => [
      ...defaultFeatures.filter((f) => !["link", "relationship", "checklist"].includes(f.key)),
      LinkFeature({ enabledCollections: [] }),
      BlocksFeature({ blocks: [{
        slug: "youtube", labels: { singular: "Vídeo do YouTube", plural: "Vídeos do YouTube" },
        fields: [{ name: "url", label: "Endereço do vídeo", type: "text", required: true, validate: (v: unknown) => !!youtubeId(String(v ?? "")) || "Cole o endereço de um vídeo do YouTube." }],
      }] }),
    ],
  }),
  // Sem SMTP o painel funciona, mas não envia "esqueci a senha" nem aviso de mensagem nova.
  email: SMTP_HOST ? nodemailerAdapter({
    defaultFromAddress: EMAIL_FROM || SMTP_USER || "", defaultFromName: "Clube dos Funcionários", skipVerify: true,
    transportOptions: { host: SMTP_HOST, port: Number(SMTP_PORT || 587), secure: SMTP_PORT === "465", auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined },
  }) : undefined,
  sharp,
  collections: [News, NewsCategories, Events, Galleries, Sports, Highlights, Pages, Faq, People, Media, Documents, Messages, Users],
  globals: [HomeHero, SiteSettings, BoardTexts],
  graphQL: { disable: true },
  telemetry: false,
  // Homologação e site no mesmo domínio: com o mesmo nome, entrar no painel de um derrubaria o login do outro.
  cookiePrefix: EM_HOMOLOGACAO ? "payload-homolog" : "payload",
  upload: { limits: { fileSize: 40 * 1024 * 1024 } },
  i18n: { supportedLanguages: { pt }, fallbackLanguage: "pt" },
  admin: {
    user: "users",
    avatar: "default", // o padrão consultaria o Gravatar, um serviço externo, com o e-mail do usuário
    importMap: { baseDir: dir, importMapFile: path.resolve(dir, "app/(payload)/admin/importMap.js") },
    meta: { titleSuffix: " · Clube dos Funcionários", icons: [{ rel: "icon", type: "image/svg+xml", url: comBase("/icon.svg") }] },
    // Aparência: src/app/(payload)/custom.css. Mudou um caminho daqui? `npm run cms:gerar`.
    components: {
      graphics: { Logo: "/cms/admin/Marca#Logo", Icon: "/cms/admin/Marca#Marca" },
      views: { dashboard: { Component: "/cms/admin/Inicio#Inicio" } },
    },
    livePreview,
    dateFormat: "dd/MM/yyyy HH:mm",
    timezones: { defaultTimezone: "America/Sao_Paulo" },
  },
  typescript: { outputFile: path.resolve(dir, "payload-types.ts") },
});
