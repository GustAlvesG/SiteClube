import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  // server-only barra importação fora do servidor do Next; nos testes vira módulo vazio.
  resolve: { alias: { "@payload-config": path.resolve(__dirname, "src/payload.config.ts"), "@": path.resolve(__dirname, "src"), "server-only": path.resolve(__dirname, "tests/empty.ts") } },
  // Fixtures em vez do banco: os testes rodam em qualquer máquina.
  test: { env: { DATA_MODE: "mock" }, include: ["tests/**/*.test.ts"] },
});
