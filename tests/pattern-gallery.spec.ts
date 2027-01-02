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
  await expect(page.getByRole("heading", { name: "全品类风格画廊", level: 2 })).toBeVisible({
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
  // Tactile UiNumberInput (capsule expands from 0 -> 1) & UiSlider (detent preset click)
  const capsuleNum = page.locator('.ui-number-input[data-variant="capsule"]');
  await expect(capsuleNum).toHaveAttribute("data-collapsed", "true");
  await capsuleNum.locator(".ui-number-inc").click();
  await expect(capsuleNum).not.toHaveAttribute("data-collapsed", "true");
  await expect(page.locator('.ui-slider-field[data-variant="lens"]')).toBeVisible();
  const detent2x = page.locator('.ui-slider-field[data-variant="detent"] .ui-slider-preset', { hasText: "2x" });
  await detent2x.click();
  await expect(detent2x).toHaveAttribute("aria-pressed", "true");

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
  await expect(page.locator('.ui-action-feedback[data-variant="hold"]')).toBeVisible();
  const fabSnap = page.locator('.ui-action-feedback[data-variant="fab-snap"]');
  await expect(fabSnap).toHaveAttribute("data-edge", "right");
  await fabSnap.click();
  await expect(fabSnap).toHaveAttribute("data-edge", "left");

  await page.getByRole("tab", { name: /框架与导航/ }).click();
  await expect(page.locator('.ui-topbar[data-variant="floating-pill"]')).toBeVisible();
  await expect(page.locator('.ui-breadcrumbs[data-variant="pill-back"]')).toBeVisible();
  // Real pointer drag scrubbing on UiBottomNav frosted-lens (slot 0 -> slot 3)
  const navTrack = page.locator('.ui-bottom-nav[data-variant="frosted-lens"] .ui-bottom-nav-track');
  await expect(navTrack).toBeVisible();
  const box = await navTrack.boundingBox();
  if (!box) throw new Error("Missing UiBottomNav track bounding box");
  await page.mouse.move(box.x + box.width * 0.1, box.y + box.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.72, box.y + box.height * 0.5, { steps: 8 });
  await page.mouse.up();
  await expect(
    page.locator('.ui-bottom-nav[data-variant="frosted-lens"] .ui-bottom-nav-item').nth(3),
  ).toHaveAttribute("aria-current", "page");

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
