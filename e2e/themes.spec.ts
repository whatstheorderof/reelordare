import { expect, test } from "@playwright/test";

test.describe("Themes", () => {
  test("offers dark and light groups", async ({ page }) => {
    await page.goto("/settings");
    await expect(page.getByRole("heading", { name: "Dark" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Light" })).toBeVisible();
    await expect(page.getByTestId("theme-neon-arcade")).toBeVisible();
    await expect(page.getByTestId("theme-daylight-arcade")).toBeVisible();
  });

  test("switching to a light theme flips the document scheme", async ({ page }) => {
    await page.goto("/settings");

    await expect(page.locator("html")).toHaveAttribute("data-scheme", "dark");

    await page.getByTestId("theme-daylight-arcade").click();
    await expect(page.locator("html")).toHaveAttribute("data-scheme", "light");
    await expect(page.locator("html")).toHaveAttribute(
      "data-theme",
      "daylight-arcade",
    );

    // The veil tint flips so hairlines stay visible on a pale background.
    const veil = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue("--ror-veil")
        .trim(),
    );
    expect(veil).toBe("0 0 0");
  });

  test("the chosen theme survives a reload and reaches the game screen", async ({
    page,
  }) => {
    await page.goto("/settings");
    await page.getByTestId("theme-candy-club").click();

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute(
      "data-theme",
      "candy-club",
    );

    await page.goto("/setup?mode=reels");
    for (const name of ["Maya", "Alex", "Sam"]) {
      await page.getByTestId("player-name-input").fill(name);
      await page.getByTestId("add-player").click();
    }
    await page.getByTestId("start-game").click();
    await page.waitForURL("**/game/reels");

    await expect(page.locator("html")).toHaveAttribute("data-scheme", "light");

    // The recessed reel well must not collapse into the cabinet.
    const bg = await page.evaluate(() => {
      const bank = document.querySelector('[data-testid="reel-bank"]')
        ?.parentElement;
      return bank ? getComputedStyle(bank).backgroundColor : null;
    });
    expect(bg).not.toBe("rgba(0, 0, 0, 0)");
    expect(bg).not.toBe("rgb(255, 255, 255)");
  });
});
