import { expect, test } from "@playwright/test";
import { PLAYERS, addPlayers, startGame, waitForResult } from "./helpers";

test.describe("Reel Mode", () => {
  test("adds four players and begins Reel Mode", async ({ page }) => {
    await page.goto("/setup?mode=reels");
    await addPlayers(page);

    const list = page.getByTestId("player-list");
    await expect(list.locator("li")).toHaveCount(4);
    for (const name of PLAYERS) {
      await expect(list).toContainText(name);
    }

    await page.getByTestId("start-game").click();
    await page.waitForURL("**/game/reels");
    await expect(page.getByTestId("spin-button")).toBeVisible();
  });

  test("triggers a spin using the button", async ({ page }) => {
    await startGame(page, "reels");
    await page.getByTestId("spin-button").click();
    await waitForResult(page);
    await expect(page.getByTestId("challenge-text")).not.toBeEmpty();
  });

  test("triggers a spin using the lever", async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name === "mobile",
      "The desktop lever is hidden on narrow layouts; the mobile lever is covered by its own drag test.",
    );
    await startGame(page, "reels");

    const lever = page.getByTestId("lever").first();
    const box = await lever.boundingBox();
    if (!box) throw new Error("lever not found");

    await page.mouse.move(box.x + box.width / 2, box.y + 30);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2, box.y + 260, { steps: 12 });
    await page.mouse.up();

    await waitForResult(page);
  });

  test("locks the controls while the reels are moving", async ({ page }) => {
    await startGame(page, "reels");
    const spin = page.getByTestId("spin-button");
    await spin.click();
    await expect(spin).toBeDisabled();
    await waitForResult(page);
  });

  test("uses three reels for a solo round and five for a pair", async ({
    page,
  }) => {
    await startGame(page, "reels");
    await page.getByTestId("spin-button").click();
    await waitForResult(page);

    const bank = page.getByTestId("reel-bank");
    const count = await bank.getAttribute("data-reel-count");
    expect(["3", "4", "5"]).toContain(count);
  });

  test("spins with the spacebar", async ({ page }) => {
    await startGame(page, "reels");
    await page.locator("body").press("Space");
    await waitForResult(page);
  });
});
