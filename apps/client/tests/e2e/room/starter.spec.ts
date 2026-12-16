import { readFile } from "node:fs/promises";
import path from "node:path";
import { expect, test as it, test } from "@playwright/test";

import { strFromU8, unzipSync } from "fflate";

const ZIP_EXTENSION = /\.zip$/u;

test.describe("Starter templates", () => {
  test.beforeEach(async ({ page }) => {
    await page.route("**/api/status", (route) =>
      route.fulfill({ json: { status: "operational" } })
    );
    await page.route("https://api.github.com/**", (route) => route.abort());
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
  });
  it("creates a room from the selected TypeScript starter", async ({
    page,
  }) => {
    await page.goto("/");
    const section = page.getByLabel("Create a Room");
    await section.getByLabel("Starter template").selectOption("typescript");
    await section.getByPlaceholder("Enter your name").fill("Template host");
    await page
      .getByRole("button", { exact: true, name: "Create Room" })
      .click();
    await expect(page.getByRole("code")).toBeVisible();
    await page.getByRole("button", { exact: true, name: "Explorer" }).click();
    await expect(
      page.getByRole("list", { name: "Files" }).getByText("greet.ts")
    ).toBeVisible();
    await expect(
      page.getByRole("list", { name: "Files" }).getByText("main.ts")
    ).toBeVisible();
    const download = page.waitForEvent("download");
    await page.getByRole("button", { exact: true, name: "Export ZIP" }).click();
    const archive = await download;
    expect(archive.suggestedFilename()).toMatch(ZIP_EXTENSION);
    const archivePath = await archive.path();
    if (!archivePath) {
      throw new Error("Missing archive download");
    }
    const entries = unzipSync(await readFile(archivePath));
    expect(entries["notepad.xml"]).toBeDefined();
    expect(entries["room.yjs"].length).toBeGreaterThan(0);
    const main = Object.keys(entries).find((name) => name.endsWith("/main.ts"));
    if (!main) {
      throw new Error("Missing starter file in archive");
    }
    expect(strFromU8(entries[main])).toContain("import { greet }");
  });
});
