import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  // server-only barra importação fora do servidor do Next; nos testes vira módulo vazio.
  resolve: { alias: { "@": path.resolve(__dirname, "src"), "server-only": path.resolve(__dirname, "tests/empty.ts") } },
  test: { include: ["tests/**/*.test.ts"] },
});
