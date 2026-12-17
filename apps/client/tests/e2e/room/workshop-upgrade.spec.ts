import { expect, test } from "@playwright/test";
import { localAssets } from "@/tests/utils/local-assets";
import { createRoom } from "@/tests/utils/setup";

const COMMENTS = /^Comments \(/u;
const CLOCK = /^Stopwatch \d/u;
const START = /^start$/iu;

test("adds comments, restores a checkpoint and opens a split editor", async ({
  page,
}) => {
  await createRoom(page, "Workshop host");
  await page.getByRole("code").click();
  await page.keyboard.insertText("original_value = 1");
  await page.getByText(COMMENTS).click();
  await page
    .getByRole("button", { exact: true, name: "Add Comment to Selection" })
    .click();
  await page
    .getByRole("textbox", { exact: true, name: "Comment" })
    .fill("Discuss this variable");
  await page.getByRole("button", { exact: true, name: "Post comment" }).click();
  await expect(
    page.getByText("Discuss this variable", { exact: false })
  ).toBeVisible();
  await page.getByRole("button", { exact: true, name: "Resolve" }).click();
  await expect(page.getByText("Comments (0)", { exact: true })).toBeVisible();
  await page.getByRole("button", { exact: true, name: "Snapshots" }).click();
  await page
    .getByRole("textbox", { name: "Snapshot name" })
    .fill("Before change");
  await page
    .getByRole("button", { exact: true, name: "Save Snapshot" })
    .click();
  await page.getByRole("code").click();
  await page.keyboard.press("Control+A");
  await page.keyboard.insertText("changed_value = 2");
  await page
    .getByRole("button", { exact: true, name: "Restore Snapshot" })
    .click();
  await page
    .getByRole("button", { exact: true, name: "Confirm restore" })
    .click();
  await expect(page.getByRole("code")).toContainText("original_value");
  await page.getByRole("button", { exact: true, name: "Split Editor" }).click();
  await expect(
    page.getByRole("region", { exact: true, name: "Split Editor" })
  ).toBeVisible();
  await expect(
    page.getByRole("combobox", { name: "Second editor file" })
  ).toHaveCount(1);
  await page
    .getByRole("button", { exact: true, name: "Close Split Editor" })
    .click();
});

test("host starts a timer and approves a locked room request", async ({
  page,
  browser,
  isMobile,
}) => {
  const url = await createRoom(page, "Host");
  await page.getByText(CLOCK).click();
  await page.getByRole("button", { name: START }).click();
  await expect(
    page.getByText("Running · Shared with everyone", { exact: true })
  ).toBeVisible();
  await page.getByText(CLOCK).click();
  await page.getByRole("button", { exact: true, name: "Participants" }).click();
  await page.getByLabel("Allow requests when locked").click();
  await expect(page.getByLabel("Allow requests when locked")).toBeChecked();
  await page.getByRole("button", { exact: true, name: "Lock Room" }).click();
  const guest = await browser.newPage({
    isMobile,
    viewport: page.viewportSize() ?? undefined,
  });
  await localAssets(guest);
  await guest.goto(`/?room=${url.split("/").pop()}`);
  await guest.getByPlaceholder("Enter your name").fill("Waiting guest");
  await guest.getByRole("button", { exact: true, name: "Join Room" }).click();
  await guest
    .getByRole("button", { exact: true, name: "Request to Join" })
    .click();
  await page
    .getByRole("region", { name: "Join requests" })
    .getByRole("button", { exact: true, name: "Approve" })
    .click();
  await expect(guest.getByRole("code")).toBeVisible();
  await guest.close();
});

test("opens a whiteboard and returns to the existing editor", async ({
  page,
}) => {
  await createRoom(page, "Designer");
  await page.getByRole("code").click();
  await page.keyboard.insertText("keep_this = True");
  await page.getByRole("button", { exact: true, name: "Whiteboard" }).click();
  await expect(
    page.getByRole("region", { name: "Shared whiteboard" })
  ).toBeVisible();
  await expect(page.locator(".excalidraw canvas").first()).toBeVisible();
  await page.getByRole("button", { exact: true, name: "Explorer" }).click();
  await expect(page.getByRole("code")).toContainText("keep_this");
});
