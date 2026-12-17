import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Page } from "@playwright/test";

export const localAssets = async (page: Page) => {
  const root = path.join(process.cwd(), "node_modules/monaco-editor");
  await page.route(
    "https://cdn.jsdelivr.net/npm/monaco-editor@*/min/vs/**",
    async (route) => {
      const [, suffix] = new URL(route.request().url()).pathname.split(
        "/min/vs/"
      );
      const file = path.resolve(root, "min/vs", suffix);
      if (!file.startsWith(path.join(root, "min/vs") + path.sep)) {
        await route.abort();
        return;
      }
      await route.fulfill({
        body: await readFile(file),
        contentType: file.endsWith(".css") ? "text/css" : "text/javascript",
        headers: { "Access-Control-Allow-Origin": "*" },
      });
    }
  );
};
