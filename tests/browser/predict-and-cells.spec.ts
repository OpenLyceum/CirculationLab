import { expect, type Page, test } from "@playwright/test";

/** The text of every live region, where context responses are announced. */
const live = (page: Page) => page.locator("[aria-live]").filter({ hasText: /\S/ });

test("the number of cells stays whole for every slider key", async ({ page }) => {
  await page.goto("/?ea&screens=4");
  const cells = page.getByRole("slider", { name: "Cells per unit", exact: true });
  await cells.focus();
  for (const [key, value] of [
    ["Shift+ArrowRight", "3"],
    ["PageUp", "4"],
    ["PageDown", "3"],
    ["Shift+ArrowLeft", "2"],
    ["ArrowLeft", "1"],
  ] as const) {
    await page.keyboard.press(key);
    await expect(cells).toHaveAttribute("aria-valuenow", value);
    await expect(page.getByText(/∮ F · dr = 4\. ∬/).first()).toBeAttached();
  }
});

test("the probe corner keeps even steps past odd hundredths", async ({ page }) => {
  await page.goto("/?ea&screens=3");
  const corner = page.getByRole("application", { name: "Probe corner", exact: true });
  const size = page.getByRole("slider", { name: "Probe side length", exact: true });
  await corner.focus();
  for (let i = 1; i <= 11; i++) {
    await page.keyboard.press("Shift+ArrowLeft");
    await expect(size).toHaveAttribute("aria-valuenow", String((100 - i) / 100));
  }
  for (let i = 1; i <= 6; i++) {
    await page.keyboard.press("ArrowRight");
    await expect(size).toHaveAttribute("aria-valuenow", String((89 + 5 * i) / 100));
  }
});

test("a prediction is announced, and a new mode asks without giving the totals", async ({ page }) => {
  await page.goto("/?ea&screens=3");
  await page
    .getByRole("group", { name: /is ∇ · F positive, zero or negative\?/ })
    .getByRole("button", { name: "Positive", exact: true })
    .press("Enter");
  await expect(
    live(page).getByText(/Right\. At \(0\.4, 0\.3\), where you predicted, it was positive\./),
  ).toBeAttached();

  await page.getByRole("checkbox", { name: "Show circulation on edges", exact: true }).press("Space");
  const announcement = page.locator("[aria-live]").filter({ hasText: /Edges show circulation\./ });
  await expect(announcement.first()).toContainText("is (∇ × F)z positive, zero or negative?");
  await expect(announcement.first()).not.toContainText("∮");
  await expect(page.getByRole("group", { name: /is \(∇ × F\)z positive, zero or negative\?/ })).toBeAttached();
});

test("a new mode announces the totals when predictions are off", async ({ page }) => {
  await page.goto("/?ea&screens=3&predictFirst=false");
  await page.getByRole("checkbox", { name: "Show circulation on edges", exact: true }).press("Space");
  await expect(
    page
      .locator("[aria-live]")
      .filter({ hasText: /Edges show circulation\. ∮ F · n ds = 2\s+∮ F · dr = 0/ })
      .first(),
  ).toBeAttached();
});

test("the cell picker says which cell is chosen", async ({ page }) => {
  await page.goto("/?ea&screens=4");
  await page.getByRole("application", { name: "Cell picker", exact: true }).focus();
  for (const [key, text] of [
    ["ArrowRight", "Cell centered at (-0.75, -0.75). Selected cell: ∮ F · dr = 0.25"],
    ["ArrowUp", "Cell centered at (-0.75, -0.25). Selected cell: ∮ F · dr = 0.25"],
    ["Escape", "Cell selection cleared."],
  ] as const) {
    await page.keyboard.press(key);
    await expect(page.locator("[aria-live]").filter({ hasText: text }).first()).toBeAttached();
  }
});
