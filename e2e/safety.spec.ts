import { expect, test } from "@playwright/test";
import { startGame, waitForResult } from "./helpers";

test.describe("After Dark", () => {
  test("requires confirmation on the warning screen before entering", async ({
    page,
  }) => {
    await page.goto("/after-dark");

    await expect(page.getByText("After Dark", { exact: true })).toBeVisible();
    await expect(
      page.getByText(/adults aged 18 and over/i),
    ).toBeVisible();
    await expect(page.getByTestId("after-dark-continue")).toBeHidden();

    await page.getByTestId("age-confirm").click();

    await expect(page.getByTestId("after-dark-continue")).toBeVisible();
    await expect(page.getByTestId("intensity-flirty")).toBeVisible();
  });

  test("going back leaves without unlocking anything", async ({ page }) => {
    await page.goto("/after-dark");
    await page.getByTestId("age-back").click();
    await page.waitForURL("**/play");

    await page.goto("/after-dark");
    await expect(page.getByTestId("age-confirm")).toBeVisible();
  });

  test("adult packs are unavailable in a standard game", async ({ page }) => {
    await page.goto("/setup?mode=reels");

    await expect(page.getByTestId("pack-party-starter")).toBeVisible();
    await expect(page.getByTestId("pack-ad-flirty")).toHaveCount(0);
    await expect(page.getByTestId("pack-ad-spicy")).toHaveCount(0);
    await expect(page.getByTestId("pack-ad-very-spicy")).toHaveCount(0);
  });

  test("adult packs appear once After Dark is confirmed", async ({ page }) => {
    await page.goto("/after-dark");
    await page.getByTestId("age-confirm").click();
    await expect(page.getByTestId("pack-ad-flirty")).toBeVisible();
  });
});

test.describe("Skip and comfort controls", () => {
  test("skipping is free and never costs a point", async ({ page }) => {
    await page.goto("/setup?mode=reels");
    for (const name of ["Maya", "Alex", "Sam"]) {
      await page.getByTestId("player-name-input").fill(name);
      await page.getByTestId("add-player").click();
    }
    // Turn scoring on so a penalty would be visible if one existed.
    await page.getByText("Keep score", { exact: true }).click();
    await page.getByTestId("start-game").click();
    await page.waitForURL("**/game/reels");

    await page.getByTestId("spin-button").click();
    await waitForResult(page);

    await expect(page.getByText("Skipping is always allowed.")).toBeVisible();
    await page.getByTestId("skip-button").click();

    await expect(page.getByTestId("result-screen")).toBeHidden();

    await page.getByRole("button", { name: "Scores" }).click();
    await expect(page.getByText("Scoreboard")).toBeVisible();
    // Nobody has lost points: every score is still zero.
    await expect(page.locator("text=-1")).toHaveCount(0);
  });

  test("pause menu opens and resumes", async ({ page }) => {
    await startGame(page, "reels");
    await page.getByTestId("header-pause").click();
    await expect(page.getByTestId("pause-menu")).toBeVisible();
    await page.getByTestId("resume-button").click();
    await expect(page.getByTestId("pause-menu")).toBeHidden();
  });
});

test.describe("Session persistence", () => {
  test("restores the game after a refresh", async ({ page }) => {
    await startGame(page, "reels");
    await page.getByTestId("spin-button").click();
    await waitForResult(page);
    await page.getByTestId("complete-button").click();

    await page.goto("/");
    await expect(page.getByText(/game in progress/i)).toBeVisible();

    await page.getByRole("button", { name: "Resume" }).click();
    await page.waitForURL("**/game/reels");
    await expect(page.getByTestId("spin-button")).toBeVisible();
    await expect(page.getByText(/Round 2/)).toBeVisible();
  });
});
