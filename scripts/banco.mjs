/**
 * PostgreSQL local para desenvolvimento, sem instalar nada no computador (`npm run banco`, deixe aberto).
 * Os dados ficam em .banco/ (fora do Git). No servidor o banco é o PostgreSQL do Ubuntu (docs/deploy-vps.md).
 */
import { existsSync } from "node:fs";
import EmbeddedPostgres from "embedded-postgres";

const url = new URL(process.env.DATABASE_URL || "postgres://postgres:local@127.0.0.1:54329/postgres");
if (!["127.0.0.1", "localhost"].includes(url.hostname)) throw new Error("DATABASE_URL aponta para outro servidor; este script é só para o banco local.");
const dir = process.env.BANCO_DIR || ".banco";
const pg = new EmbeddedPostgres({
  databaseDir: dir, user: url.username, password: url.password, port: Number(url.port || 5432), persistent: true,
  initdbFlags: ["--encoding=UTF8", "--locale=C"], onLog: () => {},
});
if (!existsSync(`${dir}/PG_VERSION`)) await pg.initialise();
await pg.start();
console.log(`Banco local pronto na porta ${url.port}. Ctrl+C encerra.`);
const stop = async () => { await pg.stop(); process.exit(0); };
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
setInterval(() => {}, 1 << 30);
