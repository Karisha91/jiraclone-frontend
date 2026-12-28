import { expect, test, type Page } from "@playwright/test";

const column = (page: Page, name: string) => page.getByRole("region", { name, exact: true });

test("a new visitor registers, makes a project and finishes an issue", async ({ page }) => {
  const username = `e2e-${Date.now()}`;

  await page.goto("/register");
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Email").fill(`${username}@example.com`);
  await page.getByLabel("Password").fill("a-long-password");
  await page.getByRole("button", { name: "Create account" }).click();

  await expect(page).toHaveURL(/\/login$/);
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill("a-long-password");
  await page.getByRole("button", { name: "Log in" }).click();

  await page.getByRole("button", { name: "New workspace" }).click();
  await page.getByLabel("Name").fill("Garden");
  await page.getByLabel("Description").fill("Everything outside");
  await page.getByRole("button", { name: "Create workspace" }).click();
  await page.getByRole("main").getByRole("link", { name: "Garden" }).click();

  await page.getByRole("main").getByRole("button", { name: "New project" }).click();
  await page.getByLabel("Name").fill("Vegetables");
  await page.getByRole("button", { name: "Create project" }).click();
  await page.getByRole("main").getByRole("link", { name: "Vegetables" }).click();
  await page.getByRole("link", { name: "Board", exact: true }).click();

  await page.getByRole("button", { name: "New issue" }).click();
  await page.getByLabel("Issue title").fill("Plant tomatoes");
  await page.getByRole("button", { name: "Create issue" }).click();
  await expect(column(page, "To do")).toContainText("Plant tomatoes");

  // With the mouse to In progress, and with the button on the card to In review and Done
  const card = await page.getByRole("group", { name: /Plant tomatoes/ }).boundingBox();
  const target = await column(page, "In progress").boundingBox();
  if (!card || !target) throw new Error("The board is not on the screen");
  const saved = page.waitForResponse((response) => response.url().endsWith("/move") && response.ok());
  await page.mouse.move(card.x + 20, card.y + 12);
  await page.mouse.down();
  await page.mouse.move(target.x + 60, target.y + 60, { steps: 15 });
  await page.mouse.up();
  await saved;
  await expect(column(page, "In progress")).toContainText("Plant tomatoes");
  for (const next of ["In review", "Done"]) {
    const moved = page.waitForResponse((response) => response.url().endsWith("/move") && response.ok());
    await page.getByRole("button", { name: new RegExp(`^Move .* to ${next}$`) }).click();
    await moved;
  }

  await page.reload();
  await expect(column(page, "Done")).toContainText("Plant tomatoes");
  await expect(page.getByText("1 of 1 done")).toBeVisible();

  // Leave nothing behind
  await page.getByRole("link", { name: "Settings" }).click();
  await page.getByRole("button", { name: "Delete this workspace" }).click();
  await page.getByRole("button", { name: "Delete workspace", exact: true }).click();
  await expect(page.getByText("No workspaces yet")).toBeVisible();
  const deleted = await page.evaluate(async () => {
    const api = performance.getEntriesByType("resource").map(({ name }) => name).find((name) => name.includes("/api/workspace"));
    const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };
    return (await fetch(new URL("/api/users/me", api), { method: "DELETE", headers })).status;
  });
  expect(deleted).toBe(200);
});
