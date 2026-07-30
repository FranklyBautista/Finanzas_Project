import { expect, test } from "@playwright/test";

test.describe("Flujo completo de optimización y exportación", () => {
  test("ejecuta la optimización y muestra métricas, gráficos y exportación", async ({
    page,
  }) => {
    await page.goto("/");

    // 1. Verificar encabezado e insumos
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Evoluciona una cartera",
    );

    const submitBtn = page.getByRole("button", {
      name: "Ejecutar optimización",
    });
    await expect(submitBtn).toBeVisible();

    // 2. Ejecutar la optimización
    await submitBtn.click();

    // 3. Esperar que aparezcan los resultados y las métricas principales
    await expect(page.getByText("Sharpe")).toBeVisible({ timeout: 15000 });
    await expect(page.getByText("Rendimiento")).toBeVisible();
    await expect(page.getByText("Volatilidad")).toBeVisible();
    await expect(page.getByText("Fuente")).toBeVisible();

    // 4. Verificar secciones de gráficas
    await expect(
      page.getByRole("heading", { name: "Convergencia" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Nube de portfolios" }),
    ).toBeVisible();

    // 5. Verificar presencia de la distribución de pesos y botones de exportación
    await expect(page.getByText("Asignación por activo")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Exportar JSON" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Exportar CSV" }),
    ).toBeVisible();
  });
});
