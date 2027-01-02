import { expect, test } from "@playwright/test";

test("pattern gallery renders all 8 families, switches table/list/overlay variants live with zero errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });

  await page.goto("/#patterns");
  await expect(page.getByRole("heading", { name: "全品类风格画廊" })).toBeVisible({
    timeout: 15000,
  });

  // 1. Collection family: switch UiDataTable variants & UiList variants
  for (const v of ["surface", "ghost", "floating", "spreadsheet"]) {
    await page.getByRole("button", { name: v, exact: true }).click();
    if (v !== "surface") {
      await expect(page.locator(`.ui-data-table[data-variant="${v}"]`)).toBeVisible();
    }
  }
  for (const v of ["stacked", "inset-grouped", "linear", "card-grid", "feed"]) {
    await page.getByRole("button", { name: v, exact: true }).click();
    await expect(page.locator(`.ui-list[data-variant="${v}"]`)).toBeVisible();
  }

  // 2. Forms family
  await page.getByRole("tab", { name: /表单与输入/ }).click();
  await expect(page.locator('.ui-input[data-variant="filled"]')).toBeVisible();
  await expect(page.locator('.ui-settings-section[data-variant="inset-grouped"]')).toBeVisible();
  await expect(page.locator('.ui-settings-section[data-variant="cards"]')).toBeVisible();

  // 3. Overlays family: open floating drawer
  await page.getByRole("tab", { name: /浮层与抽屉/ }).click();
  await page.getByRole("button", { name: /floating · md 悬浮圆角抽屉/ }).click();
  await expect(page.locator('.ui-dialog[data-placement="right"][data-variant="floating"]')).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator('.ui-dialog[data-placement="right"][data-variant="floating"]')).toHaveCount(0);

  // 4. Feedback, Navigation, Cards, Charts, AI & Auth
  await page.getByRole("tab", { name: /反馈与状态/ }).click();
  await expect(page.locator('.ui-alert[data-variant="accent-bar"]')).toBeVisible();
  await expect(page.locator('.ui-progress[data-variant="striped"]')).toBeVisible();

  await page.getByRole("tab", { name: /框架与导航/ }).click();
  await expect(page.locator('.ui-topbar[data-variant="floating-pill"]')).toBeVisible();
  await expect(page.locator('.ui-breadcrumbs[data-variant="pill-back"]')).toBeVisible();

  await page.getByRole("tab", { name: /卡片与指标/ }).click();
  await expect(page.locator('.ui-stat-card[data-variant="hero"]')).toBeVisible();
  await expect(page.locator('.ui-metadata-list[data-variant="inline"]')).toBeVisible();

  await page.getByRole("tab", { name: /图表与微件/ }).click();
  await expect(page.locator('.ui-chart-card[data-size="sm"]')).toBeVisible();

  await page.getByRole("tab", { name: /AI 与登录/ }).click();
  await expect(page.locator('.ui-chat-message[data-variant="document"]')).toBeVisible();
  await expect(page.locator('.ui-auth-layout[data-variant="glass-stage"]')).toBeVisible();

  expect(errors, `Unexpected console/page errors: ${errors.join("; ")}`).toEqual([]);
});
