import { expect, test } from "@playwright/test";
import { startGame, waitForResult } from "./helpers";

test.describe("Bottle Mode", () => {
  test("starts bottle mode and selects a player", async ({ page }) => {
    await startGame(page, "bottle");

    await expect(page.getByTestId("bottle-board")).toBeVisible();
    await expect(page.getByTestId("bottle")).toBeVisible();

    await page.getByTestId("bottle-spin-button").click();

    // Default sub-mode is Truth or Dare, so the chooser appears first.
    await page.getByTestId("tod-choice").waitFor({ state: "visible" });
    await page.getByTestId("tod-truth").click();

    await waitForResult(page);
    await expect(page.getByTestId("challenge-text")).not.toBeEmpty();
  });

  test("seats every player around the circle", async ({ page }) => {
    await startGame(page, "bottle", ["Maya", "Alex", "Sam", "Jamie", "Emma"]);
    const seats = page.locator('[data-testid^="seat-"]');
    await expect(seats).toHaveCount(5);
  });

  test("passing a challenge is treated as a skip, not a failure", async ({
    page,
  }) => {
    await startGame(page, "bottle");
    await page.getByTestId("bottle-spin-button").click();
    await page.getByTestId("tod-choice").waitFor({ state: "visible" });
    await page.getByTestId("tod-pass").click();

    // Round advances without a result overlay or any penalty.
    await expect(page.getByTestId("result-screen")).toBeHidden();
    await expect(page.getByTestId("bottle-board")).toBeVisible();
  });
});

test.describe("Hybrid Mode", () => {
  test("completes the full bottle-to-reel flow", async ({ page }) => {
    await startGame(page, "hybrid");

    // Step one: the bottle.
    await expect(page.getByTestId("bottle-board")).toBeVisible();
    await page.getByTestId("bottle-spin-button").click();

    // Step two: the machine takes over.
    await page.getByTestId("spin-button").waitFor({ state: "visible" });
    await expect(page.getByTestId("spin-button")).toBeEnabled();

    // Step three: the reels.
    await page.getByTestId("spin-button").click();
    await waitForResult(page);
    await expect(page.getByTestId("challenge-text")).not.toBeEmpty();
  });
});

test.describe("Group Mode", () => {
  test("runs a round with six players", async ({ page }) => {
    await startGame(page, "group", [
      "Maya",
      "Alex",
      "Sam",
      "Jamie",
      "Emma",
      "Noor",
    ]);
    await page.getByTestId("spin-button").click();
    await waitForResult(page);
    await expect(page.getByTestId("challenge-text")).not.toBeEmpty();
  });
});
