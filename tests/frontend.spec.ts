import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { initialExams, rooms, teachers } from "../src/data/mock";
async function enter(page: Page, role: string, path = "/dashboard") {
  await page.goto("/login");
  await page.evaluate((role) => {
    sessionStorage.setItem("examflow.role", role);
  }, role);
  await page.goto(path);
}
test("dashboard reflects the available data and handles an empty planning", async ({
  page,
}) => {
  await enter(page, "responsable");
  const values = page.locator(".dashboard-card strong");
  await expect(values).toHaveText([
    String(initialExams.length),
    String(rooms.length),
    String(teachers.length),
    String(initialExams.filter((exam) => exam.status === "Conflit").length),
  ]);
  await page.evaluate(() => localStorage.setItem("examflow.exams.v1", "[]"));
  await page.reload();
  await expect(values.first()).toHaveText("0");
  await expect(
    page.getByRole("progressbar", { name: "Avancement du planning" }),
  ).toHaveAttribute("value", "0");
});
test("login demo, remember-me and logout", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Se souvenir de moi").check();
  await page
    .getByRole("button", { name: "Accès démo Responsable", exact: true })
    .click();
  await expect(page).toHaveURL(/dashboard/);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Vue d’ensemble" }),
  ).toBeVisible();
  await page.locator(".sidebar").hover();
  await page.getByRole("button", { name: "Déconnexion" }).click();
  await expect(page).toHaveURL(/login/);
});
test("real login does not pretend to authenticate", async ({ page }) => {
  await page.goto("/login");
  await page
    .getByRole("textbox", { name: "Adresse e-mail" })
    .fill("student@example.com");
  await page.getByLabel("Mot de passe", { exact: true }).fill("Demo@123");
  await page.getByRole("button", { name: "Se connecter", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("n’est pas connecté");
  await expect(page).toHaveURL(/login/);
});
test("password validation displays missing rules and rejects weak passwords", async ({
  page,
}) => {
  await page.goto("/login");
  await page.getByLabel("Adresse e-mail").fill("student@example.com");
  await page.getByLabel("Mot de passe", { exact: true }).fill("exam");
  await expect(page.locator(".rule-invalid")).toHaveCount(4);
  await page.getByRole("button", { name: "Se connecter", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("Veuillez respecter");
  await page.getByLabel("Mot de passe", { exact: true }).fill("Exam@123");
  await expect(page.locator(".rule-valid")).toHaveCount(5);
});
for (const [role, path, expected, forbidden] of [
  ["chef", "/dashboard", "Validation", "Nouvel examen"],
  ["responsable", "/dashboard", "Nouvel examen", "Validation"],
  ["enseignant", "/enseignant", "Mes surveillances", "Validation"],
  ["etudiant", "/etudiant", "Calendrier", "Mes surveillances"],
]) {
  test(`dedicated layout and sidebar: ${role}`, async ({ page }) => {
    await enter(page, role, path);
    await expect(page.locator(`[data-layout="${role}"]`)).toBeVisible();
    const nav = page.getByRole("navigation", { name: "Navigation principale" });
    await expect(
      nav.getByRole("link", { name: expected, exact: true }),
    ).toBeVisible();
    await expect(
      nav.getByRole("link", { name: forbidden, exact: true }),
    ).toHaveCount(0);
  });
}
test("student cannot open administrative routes or other groups", async ({
  page,
}) => {
  await enter(page, "etudiant", "/etudiant");
  await expect(
    page.getByRole("link", { name: "Examens", exact: true }),
  ).toHaveCount(0);
  for (const path of [
    "/dashboard",
    "/examens/nouveau",
    "/validation",
    "/modules",
    "/salles",
    "/examens",
    "/historique",
  ]) {
    await page.goto(path);
    await expect(page).toHaveURL(/etudiant/);
  }
  await page.goto("/planning");
  await expect(
    page.getByRole("button", { name: /Systèmes d’exploitation/ }),
  ).toHaveCount(0);
});
test("teacher has read access, no creation or validation", async ({ page }) => {
  await enter(page, "enseignant", "/enseignant");
  await expect(page.getByRole("link", { name: "Nouvel examen" })).toHaveCount(
    0,
  );
  await page.goto("/examens/nouveau");
  await expect(page).toHaveURL(/enseignant/);
  await page.goto("/validation");
  await expect(page).toHaveURL(/enseignant/);
});
test("responsable cannot publish, chef cannot create", async ({ page }) => {
  await enter(page, "responsable", "/validation");
  await expect(page).toHaveURL(/dashboard/);
  await page.evaluate(() => sessionStorage.setItem("examflow.role", "chef"));
  await page.goto("/examens/nouveau");
  await expect(page).toHaveURL(/dashboard/);
});
test("create detects conflicts and persists a valid exam", async ({ page }) => {
  await enter(page, "responsable", "/examens/nouveau");
  await expect(page.getByRole("alert")).toContainText("Conflit détecté");
  await page.getByRole("button", { name: "Suivant", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Corrigez");
  await page.getByLabel("Date", { exact: true }).fill("2027-01-20");
  await page.getByRole("button", { name: /S002/ }).click();
  await expect(page.getByRole("alert")).toHaveCount(0);
  for (let i = 0; i < 3; i++)
    await page
      .getByRole("button", { name: "Suivant", exact: true })
      .or(page.getByRole("button", { name: "Vérifier", exact: true }))
      .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page
    .getByRole("button", { name: "Créer l’examen", exact: true })
    .click();
  await expect(page).toHaveURL(/examens\?created/);
  await expect(page.getByRole("status")).toContainText("Examen créé");
  await page.reload();
  await page
    .getByRole("textbox", { name: "Rechercher un module" })
    .fill("Génie");
  await expect(page.locator("tbody tr")).toHaveCount(2);
});
test("filters and details", async ({ page }) => {
  await enter(page, "responsable", "/planning");
  await page.getByRole("textbox", { name: "Rechercher un module" }).fill("POO");
  await expect(page.locator(".calendar-exam")).toHaveCount(1);
  await page.locator(".calendar-exam").click();
  await expect(page.getByRole("dialog")).toContainText("TP3");
  await page.getByRole("button", { name: "Fermer", exact: true }).click();
  await page.getByRole("button", { name: "Réinitialiser les filtres" }).click();
  await expect(page.locator(".calendar-exam")).toHaveCount(16);
});
test("publication blocked by conflicts", async ({ page }) => {
  await enter(page, "chef", "/validation");
  await page
    .getByRole("button", { name: "Valider et publier le planning" })
    .click();
  await expect(page.getByRole("dialog")).toContainText("3 conflits");
  await page.getByRole("button", { name: "Vérifier et publier" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Résolvez tous les conflits",
  );
});
test("PDF and Excel are real downloads", async ({ page }) => {
  await enter(page, "responsable", "/planning");
  for (const type of ["PDF", "Excel"]) {
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Exporter " + type }).click();
    const file = await download;
    expect(file.suggestedFilename()).toMatch(
      type === "PDF" ? /\.pdf$/ : /\.xlsx$/,
    );
    const stream = await file.createReadStream();
    let size = 0;
    for await (const data of stream!) size += data.length;
    expect(size).toBeGreaterThan(1000);
  }
});
for (const [role, path] of [
  ["responsable", "/dashboard"],
  ["responsable", "/examens/nouveau"],
  ["responsable", "/planning"],
  ["chef", "/validation"],
  ["etudiant", "/etudiant"],
  ["", "/login"],
])
  test(`assets and responsive layout ${path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    if (role) await enter(page, role, path);
    else await page.goto(path);
    for (const width of [1440, 768, 390]) {
      await page.setViewportSize({ width, height: 1024 });
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          [...document.images].map((i) => i.decode().catch(() => {})),
        );
      });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      expect(
        await page.evaluate(() =>
          [...document.images]
            .filter(
              (i) =>
                i.getBoundingClientRect().width > 0 &&
                (!i.complete || !i.naturalWidth),
            )
            .map((i) => i.src),
        ),
      ).toEqual([]);
    }
    expect(errors).toEqual([]);
  });
test("mobile sidebar opens and navigates", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await enter(page, "responsable");
  await page.getByRole("button", { name: "Ouvrir le menu" }).click();
  await page.getByRole("link", { name: "Plannings", exact: true }).click();
  await expect(page).toHaveURL(/planning/);
  await expect(page.locator(".sidebar")).not.toHaveClass(/is-open/);
});
test("correct conflicts as responsable then publish as chef", async ({
  page,
}) => {
  await enter(page, "responsable");
  for (const [id, date] of [
    ["occupied", "2027-01-20"],
    ["e13", "2027-01-21"],
    ["e14", "2027-01-22"],
  ]) {
    await page.goto(`/examens/${id}/modifier`);
    await page.getByLabel("Date", { exact: true }).fill(date);
    for (let i = 0; i < 3; i++)
      await page
        .getByRole("button", { name: "Suivant", exact: true })
        .or(page.getByRole("button", { name: "Vérifier", exact: true }))
        .click();
    await page
      .getByRole("button", { name: "Enregistrer les modifications" })
      .click();
    await expect(page).toHaveURL(/examens\?updated/);
  }
  await page.evaluate(() => sessionStorage.setItem("examflow.role", "chef"));
  await page.goto("/validation");
  await page
    .getByRole("button", { name: "Valider et publier le planning" })
    .click();
  await page.getByRole("button", { name: "Vérifier et publier" }).click();
  await expect(page.getByRole("status")).toContainText("validé et publié");
  await expect(
    page.getByRole("button", { name: "Planning publié", exact: true }),
  ).toBeDisabled();
});
test("all secondary routes render", async ({ page }) => {
  await enter(page, "responsable");
  for (const path of [
    "/examens",
    "/modules",
    "/salles",
    "/surveillants",
    "/notifications",
    "/historique",
    "/profil",
  ]) {
    await page.goto(path);
    await expect(page.locator("main h1")).toBeVisible();
  }
  await page.goto("/unknown");
  await expect(
    page.getByRole("heading", { name: "Page introuvable" }),
  ).toBeVisible();
});
test("student PDF and complete calendar", async ({ page }) => {
  await enter(page, "etudiant", "/etudiant");
  const downloaded = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Télécharger mon planning PDF" })
    .click();
  expect((await downloaded).suggestedFilename()).toMatch(/\.pdf$/);
  await page.getByRole("link", { name: "Voir le planning complet" }).click();
  await expect(page).toHaveURL(/planning/);
});
