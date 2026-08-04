import type { Page } from "@playwright/test";

export const PLAYERS = ["Maya", "Alex", "Sam", "Jamie"];

/** Adds players on the setup screen. */
export async function addPlayers(page: Page, names: string[] = PLAYERS) {
  for (const name of names) {
    await page.getByTestId("player-name-input").fill(name);
    await page.getByTestId("add-player").click();
  }
}

/** Walks from the home screen into a running game in the given mode. */
export async function startGame(
  page: Page,
  mode: "reels" | "bottle" | "hybrid" | "group",
  names: string[] = PLAYERS,
) {
  await page.goto(`/setup?mode=${mode}`);
  await addPlayers(page, names);
  await page.getByTestId("start-game").click();
  await page.waitForURL(`**/game/${mode}`);
}

/** Waits for the result overlay to appear. */
export async function waitForResult(page: Page) {
  await page.getByTestId("result-screen").waitFor({ state: "visible" });
}
