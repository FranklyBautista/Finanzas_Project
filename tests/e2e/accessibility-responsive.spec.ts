import { expect, test } from "@playwright/test";

test.describe("Accesibilidad y Diseño Responsivo", () => {
  test("cumple estructura de encabezados y etiquetas de formulario", async ({
    page,
  }) => {
    await page.goto("/");

    // Jerarquía de encabezados accesibles (un h1 principal)
    const h1Count = await page.getByRole("heading", { level: 1 }).count();
    expect(h1Count).toBe(1);

    // Formulario accesible con encabezados de sección h2
    await expect(
      page.getByRole("heading", { name: "Configuración" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Parámetros genéticos" }),
    ).toBeVisible();

    // Validar visibilidad de inputs principales
    await expect(page.getByLabel(/Inicio/i)).toBeVisible();
    await expect(page.getByLabel(/Fin/i)).toBeVisible();
    await expect(page.getByLabel(/Tasa libre/i)).toBeVisible();
    await expect(page.getByLabel(/Semilla/i)).toBeVisible();
  });

  test("se adapta correctamente a vistas móviles sin desbordamiento horizontal", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 }); // iPhone X/12 viewport
    await page.goto("/");

    // El botón principal debe ser completamente visible y cliqueable en pantalla móvil
    const submitBtn = page.getByRole("button", {
      name: "Ejecutar optimización",
    });
    await expect(submitBtn).toBeVisible();

    // Verificar que el ancho del body no desborde la pantalla móvil
    const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
    expect(bodyWidth).toBeLessThanOrEqual(375);
  });
});
