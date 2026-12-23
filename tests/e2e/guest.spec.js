import { test, expect } from "@playwright/test";
test("guest takes a test without login and sees the result after signing up", async ({
  page,
}, info) => {
  await page.goto("/");
  await expect(
    page.getByRole("link", { name: "Join WhatsApp channel" }),
  ).toHaveAttribute(
    "href",
    "https://whatsapp.com/channel/0029VbEgt002kNFozQPduL47",
  );
  await page.getByRole("link", { name: "Start a free test" }).click();
  await page.getByRole("button", { name: "Show tests" }).click();
  await page
    .locator(".test-card")
    .filter({ hasText: "Mathematics · sample practice" })
    .getByRole("button", { name: "View tests", exact: true })
    .click();
  await page
    .locator(".test-card")
    .filter({ hasText: "Getting started · sample practice" })
    .getByRole("button", { name: "Start test" })
    .click();
  await page.getByRole("radio").nth(1).check();
  await expect(page.getByText("All answers saved")).toBeVisible();
  // The guest session survives a refresh.
  await page.reload();
  await expect(page.getByRole("radio").nth(1)).toBeChecked();
  await page.getByRole("button", { name: "Submit test" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Submit test" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Test submitted!" }),
  ).toBeVisible();
  await expect(page.locator(".result-score")).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({ path: info.outputPath("locked.png"), fullPage: true });
  const url = page.url();
  await page
    .getByRole("link", { name: "Create account and see result" })
    .click();
  await page.getByLabel("Full name").fill("Guest Student");
  await page
    .getByLabel("Email address")
    .fill(`guest-${info.project.name}@example.com`);
  await page
    .getByLabel("Password", { exact: true })
    .fill("Secure-student-password-123");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.locator(".result-score")).toBeVisible();
  expect(page.url()).toBe(url);
  await expect(
    page.getByRole("link", { name: "Subscribe on YouTube" }),
  ).toBeVisible();
  await page.screenshot({ path: info.outputPath("result.png"), fullPage: true });
});
