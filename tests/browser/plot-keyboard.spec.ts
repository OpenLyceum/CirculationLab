import { expect, test } from "@playwright/test";

test("work endpoints move on both axes and refresh the summary at zero progress", async ({ page }) => {
  await page.goto("/?ea&screens=1&listenerOrder=random&randomSeed=20261126");
  const a = page.getByRole("application", { name: "Endpoint A", exact: true });
  const b = page.getByRole("application", { name: "Endpoint B", exact: true });
  await a.press("ArrowLeft");
  await a.press("Shift+ArrowUp");
  await b.press("ArrowUp");
  await expect(page.getByText(/A = \(-1\.05, 0\.01\), B = \(1, 0\.05\)/)).toBeAttached();
  await expect(page.getByRole("slider", { name: "Path progress", exact: true })).toHaveAttribute("aria-valuenow", "0");
});

for (const { screen, name, xName, yName, x, y } of [
  { screen: 2, name: "Gate center", xName: "Gate center x", yName: "Gate center y", x: 0.05, y: 0.01 },
  { screen: 3, name: "Field probe", xName: "Probe x", yName: "Probe y", x: 0.45, y: 0.31 },
]) {
  test(`${name} moves on both axes from the plot's tab stop`, async ({ page }) => {
    await page.goto(`/?ea&screens=${screen}`);
    const target = page.getByRole("application", { name, exact: true });
    await target.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(target).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Shift+ArrowUp");
    await expect(page.getByRole("slider", { name: xName, exact: true })).toHaveAttribute("aria-valuenow", String(x));
    await expect(page.getByRole("slider", { name: yName, exact: true })).toHaveAttribute("aria-valuenow", String(y));
    await expect(target).toBeFocused();
  });
}

test("gate end grips turn and resize the gate about its centre", async ({ page }) => {
  await page.goto("/?ea&screens=2");
  const end = page.getByRole("application", { name: "Gate end 2", exact: true });
  await end.focus();
  // The end starts at (0.7, 0): one step up turns the gate, one step right lengthens it.
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("slider", { name: "Gate length", exact: true })).toHaveAttribute("aria-valuenow", "1.5");
  await page.keyboard.press("ArrowUp");
  await expect(page.getByRole("slider", { name: "Gate angle", exact: true })).toHaveAttribute("aria-valuenow", "3.8");
  await expect(page.getByRole("slider", { name: "Gate center x", exact: true })).toHaveAttribute("aria-valuenow", "0");
});

test("probe corner grows and shrinks the square one step per key", async ({ page }) => {
  await page.goto("/?ea&screens=3");
  const corner = page.getByRole("application", { name: "Probe corner", exact: true });
  const size = page.getByRole("slider", { name: "Probe side length", exact: true });
  await corner.focus();
  await page.keyboard.press("ArrowRight");
  await expect(size).toHaveAttribute("aria-valuenow", "1.05");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowLeft");
  await expect(size).toHaveAttribute("aria-valuenow", "0.95");
});

test("the cell picker steps between cells and reports the chosen cell", async ({ page }) => {
  await page.goto("/?ea&screens=4");
  const picker = page.getByRole("application", { name: "Cell picker", exact: true });
  await picker.focus();
  await expect(page.getByText("Selected cell: ∮ F · dr = —").first()).toBeAttached();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText(/Selected cell: ∮ F · dr = /).first()).toBeAttached();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Escape");
  await expect(page.getByText("Selected cell: ∮ F · dr = —").first()).toBeAttached();
});

test("a gate end grip cannot stretch the gate off the plane", async ({ page }) => {
  await page.goto("/?ea&screens=2");
  const x = page.getByRole("slider", { name: "Gate center x", exact: true });
  await x.focus();
  await page.keyboard.press("End");
  await expect(x).toHaveAttribute("aria-valuenow", "1.5");
  const end = page.getByRole("application", { name: "Gate end 2", exact: true });
  await end.focus();
  // Centre at x = 1.5 on a ±2.5 plane leaves room for half a length of 1.
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press("ArrowRight");
  }
  await expect(page.getByRole("slider", { name: "Gate length", exact: true })).toHaveAttribute("aria-valuenow", "2");
});
