import { randomUUID } from "node:crypto";
import { test, expect } from "@playwright/test";
import { configureDatabaseTests } from "../server/src/utils/testDatabaseSafety.js";
import { getPrisma } from "../server/src/prisma.js";

test("F-11 ADMIN manages accounts across reloads", async ({ page }) => {
  configureDatabaseTests();
  const db = getPrisma();
  const password = process.env.DEMO_USER_PASSWORD;
  if (!password) throw new Error("Set DEMO_USER_PASSWORD for the disposable database.");
  const key = randomUUID();
  const email = key + "@example.com";
  const admin = "admin-" + email;
  const demo = await db.user.findUniqueOrThrow({ where: { email: "customer1@example.com" } });
  await db.user.create({ data: { email: admin, name: "Account manager", role: "ADMIN", passwordHash: demo.passwordHash } });
  try {
    await page.goto("/login");
    await page.getByLabel("Email").fill(admin);
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: "Sign In", exact: true }).click();
    await page.getByRole("link", { name: "Accounts" }).click();
    await page.getByRole("button", { name: "Create account" }).click();
    await page.getByLabel("Name", { exact: true }).fill("Browser test");
    await page.getByLabel("Email").fill(email);
    await page.getByRole("combobox").selectOption("OPERATOR");
    await page.getByLabel("Temporary password").fill("FirstPass123");
    await page.getByRole("button", { name: "Save" }).click();
    const row = page.getByRole("article").filter({ has: page.getByText(email, { exact: true }) });
    await expect(row).toContainText("OPERATOR");
    const filter = page.getByRole("combobox", { name: "Filter by role" });
    await filter.selectOption("ADMIN");
    await expect(row).toHaveCount(0);
    await expect(page.getByText(admin, { exact: true })).toBeVisible();
    await filter.selectOption("CUSTOMER");
    await expect(page.getByText(admin, { exact: true })).toHaveCount(0);
    await filter.selectOption("OPERATOR");
    await expect(row.locator(".account-role")).toHaveText("OPERATOR");
    const search = page.getByRole("searchbox");
    await search.fill(admin);
    await expect(page.getByText("No matching accounts.")).toBeVisible();
    await search.fill(email);
    await expect(row).toBeVisible();
    await filter.selectOption("");
    await search.clear();
    await row.getByText("Reset password").click();
    await page.getByLabel("Temporary password").fill("SecondPass123");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByRole("status")).toContainText("Password reset");
    page.once("dialog", dialog => dialog.accept());
    await row.getByText("Disable", { exact: true }).click();
    await expect(row).toContainText("Disabled");
    await page.reload();
    await row.getByText("Enable", { exact: true }).click();
    await expect(row).toContainText("Active");
  } finally {
    await db.user.deleteMany({ where: { email: { in: [email, admin] } } });
    await db.$disconnect();
  }
});
