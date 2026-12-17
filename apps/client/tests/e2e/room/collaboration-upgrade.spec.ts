import { expect, test } from "@playwright/test";
import { createRoom, joinRoom } from "@/tests/utils/setup";

test("shares chat references and per-file run inputs", async ({
  browser,
  page: host,
  isMobile,
}) => {
  const guest = await browser.newPage({
    isMobile,
    viewport: host.viewportSize() ?? undefined,
  });
  const url = await createRoom(host, "Host");
  await joinRoom(guest, url, "Guest");
  await host.getByRole("button", { exact: true, name: "Chat" }).click();
  await host
    .getByLabel("Message", { exact: true })
    .fill("Review this selection");
  await host
    .getByRole("button", { name: "Reference Current Selection" })
    .click();
  await host.getByRole("button", { exact: true, name: "Send" }).click();
  await guest.getByRole("button", { exact: true, name: "Chat" }).click();
  await expect(
    guest.getByRole("list", { name: "Room messages" })
  ).toContainText("Review this selection");
  await guest
    .getByRole("button", { exact: true, name: "[main.py:L1-L1]" })
    .click();
  await host.getByText("Run input ·", { exact: false }).click();
  await guest.getByText("Run input ·", { exact: false }).click();
  await host.getByLabel("Shared standard input").fill("42");
  await expect(guest.getByLabel("Shared standard input")).toHaveValue("42");
  await host.close();
  await guest.close();
});

test("filters virtual folders and displays preview console messages", async ({
  page,
}) => {
  await createRoom(page, "Host");
  await page.getByRole("button", { exact: true, name: "Explorer" }).click();
  await page.getByRole("button", { exact: true, name: "New File" }).click();
  const input = page.getByRole("textbox", { name: "New file name" });
  await input.fill("src/index.html");
  await input.press("Enter");
  await page.getByRole("searchbox").fill("index");
  await expect(page.getByRole("list", { name: "Files" })).toContainText(
    "src/index.html"
  );
  await page.getByRole("code").click();
  await page.keyboard.insertText(
    '<h1>Preview</h1><script>console.log("preview-ready")</script>'
  );
  const preview = page.getByRole("button", {
    exact: true,
    name: "Toggle Live Preview",
  });
  if ((await preview.getAttribute("aria-pressed")) !== "true") {
    await preview.click();
  }
  await page
    .getByRole("button", { exact: true, name: "Mobile (375px)" })
    .click();
  await expect(page.getByTitle("Live Preview", { exact: true })).toHaveCSS(
    "width",
    "375px"
  );
  await page.getByText("Preview Console", { exact: false }).click();
  await expect(
    page.getByRole("list", { name: "Preview console messages" })
  ).toContainText("preview-ready");
});
