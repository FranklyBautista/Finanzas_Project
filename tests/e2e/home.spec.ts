import { expect, test } from "@playwright/test";

test("muestra la página inicial de Portfolio Evolution", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Evoluciona una cartera",
  );
  await expect(
    page.getByRole("button", { name: "Ejecutar optimización" }),
  ).toBeVisible();
});
