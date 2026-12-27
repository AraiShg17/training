import { test, expect, type Page } from "@playwright/test";
async function add(page: Page, name: string) {
  await page.getByRole("button", { name: "種目を選択" }).click();
  await page.getByRole("searchbox").fill(name);
  await page.getByRole("button", { name: "追加", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
}
test("記録・上書き・表示・削除", async ({ page: p }) => {
  await p.goto("/");
  const click = (name: string) =>
    p.getByRole("button", { name, exact: true }).click();
  await click("Googleでログイン");
  await add(p, "スクワット");
  const weight = p.getByLabel("重量", { exact: true });
  await weight.fill("30");
  await click("重量を増やす");
  await expect(weight).toHaveValue("35");
  await click("重量を減らす");
  await click("記録");
  await p.getByLabel("スクワットの操作").click();
  await click("スクワットを編集");
  await weight.fill("32.5");
  const assist = p.getByRole("button", { name: "補助", exact: true });
  await expect(assist).toHaveText("補助なし");
  await expect(assist.locator("svg")).toHaveCount(0);
  const offWidth = await assist.evaluate((el) => el.clientWidth);
  await assist.click();
  await expect(assist).toHaveText("補助あり");
  await expect(assist.locator("svg")).toBeVisible();
  expect(await assist.evaluate((el) => el.clientWidth)).toBe(offWidth);
  await expect(assist).toHaveAttribute("aria-pressed", "true");
  await click("上書き記録");
  await expect(assist).toHaveAttribute("aria-pressed", "false");
  await p.getByText("グラフ", { exact: true }).click();
  await expect(p.locator(".recharts-line-dot")).toHaveCount(1, {
    timeout: 15000,
  });
  await p.getByText("履歴", { exact: true }).click();
  await expect(
    p.getByRole("heading", { name: "トレーニング履歴" }),
  ).toBeVisible();
  await expect(p.locator("article")).toHaveCount(1);
  await expect(p.locator("article")).toContainText("補助あり32.5 kg");
  await p.reload();
  await p.locator("summary").click();
  await expect(p.locator("article")).toBeHidden();
  await p.getByRole("link", { name: "記録", exact: true }).click();
  await click("種目を選択");
  await p.getByRole("radio", { name: "スクワット" }).click();
  await expect(p.getByRole("dialog")).toBeHidden();
  await expect(weight).toHaveValue("32.5");
  p.on("dialog", (d) => d.accept());
  await p.getByLabel("スクワットの操作").click();
  await click("スクワットを削除");
  await expect(p.locator("article")).toHaveCount(0);
  await expect(p.getByRole("navigation").getByRole("link")).toHaveText([
    "記録",
    "グラフ",
    "履歴",
  ]);
  await expect(p.getByRole("heading", { name: "今日の記録" })).toBeVisible();
  await expect(p.getByText("記録なし")).toBeVisible();
});
test("許可されないアカウントは履歴を表示できない", async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.login = "other";
  });
  await page.goto("/history");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByText(/利用権限/)).toBeVisible();
  await expect(page.locator("nav")).toHaveCount(0);
});

test("狭い画面と長い種目名でも重量を表示できる", async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.login = "1";
  });
  await page.goto("/");
  await add(page, "長い種目名".repeat(12));
  const weight = page.getByLabel("重量", { exact: true });
  await weight.fill("999.99");
  await page.getByRole("button", { name: "記録" }).click();
  await expect(page.locator("article")).toContainText("999.99 kg");
  for (const width of [320, 390, 430, 768]) {
    await page.setViewportSize({ width, height: 740 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    expect(
      await weight.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    ).toBeTruthy();
  }
});

test("種目欄の寸法を揃え、重量と補助を切り替える", async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.login = "1";
  });
  await page.goto("/");
  await add(page, "ダンベル");
  const search = page.getByRole("button", { name: "種目：ダンベル" });
  const size = (el: Element) => [
    el.getBoundingClientRect().width,
    el.getBoundingClientRect().height,
    getComputedStyle(el).fontSize,
  ];
  const before = await search.evaluate(size);
  const weight = page.getByLabel("重量", { exact: true });
  for (const kg of [2, 4, 6, 8, 10, 15]) {
    await page.getByRole("button", { name: "重量を増やす" }).click();
    await expect(weight).toHaveValue(String(kg));
  }
  await page.getByRole("button", { name: "重量を減らす" }).click();
  await expect(weight).toHaveValue("10");
  const assist = page.getByRole("button", { name: "補助", exact: true });
  await assist.click();
  await assist.click();
  await expect(assist).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "記録" }).click();
  await expect(page.locator("article")).toContainText("10 kg");
  await page.getByRole("link", { name: "グラフ" }).click();
  expect(
    await page.getByRole("button", { name: "種目：ダンベル" }).evaluate(size),
  ).toEqual(before);
});

test("種目ポップオーバーの配置・絞り込み・再選択", async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.login = "1";
    sessionStorage.records = JSON.stringify({
      names: ["ベンチプレス", "スクワット", "ダンベルプレス"],
      rows: [],
    });
  });
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "種目を選択" });
  await trigger.click();
  const panel = page.getByRole("dialog");
  const search = panel.getByRole("searchbox");
  await expect(search).toBeVisible();
  const rect = await trigger.boundingBox();
  await expect
    .poll(async () => Math.round((await panel.boundingBox())!.y))
    .toBe(Math.round(rect!.y + rect!.height + 8));
  expect((await panel.boundingBox())!.width).toBe(rect!.width);
  await search.fill("プレス");
  await expect(panel.getByRole("radio")).toHaveCount(2);
  await panel.getByText("ベンチプレス").click();
  await expect(panel).toBeHidden();
  await page.getByRole("button", { name: "種目：ベンチプレス" }).click();
  await expect(search).toHaveValue("");
  await expect(panel.getByRole("radio")).toHaveCount(3);
  await expect(
    panel.getByRole("radio", { name: "ベンチプレス" }),
  ).toBeChecked();
  await panel.getByText("ダンベルプレス").click();
  await expect(panel).toBeHidden();
  await page.getByRole("button", { name: "種目：ダンベルプレス" }).click();
  await search.fill("下書き");
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(
    page.getByRole("button", { name: "種目：ダンベルプレス" }),
  ).toBeVisible();
});

test("グラフの期間選択に背景が追従する", async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.login = "1";
  });
  await page.goto("/graph");
  const group = page.getByRole("radiogroup", { name: "期間" });
  const highlight = group.locator("span[aria-hidden]");
  const selected = group.locator("label:has(:checked)");
  const aligned = () =>
    expect
      .poll(async () => {
        const a = await highlight.boundingBox();
        const b = await selected.boundingBox();
        return (
          a && b && Math.abs(a.x - b.x) < 1 && Math.abs(a.width - b.width) < 1
        );
      })
      .toBe(true);
  await expect(group.getByRole("radio", { name: "3ヶ月" })).toBeChecked();
  await aligned();
  await group.getByRole("radio", { name: "全期間" }).click();
  await aligned();
  await page.keyboard.press("ArrowLeft");
  await expect(group.getByRole("radio", { name: "1年" })).toBeChecked();
  await aligned();
});

test("種目が100件でも検索欄を固定し、末尾を選択・再表示できる", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.addInitScript(() => {
    sessionStorage.login = "1";
    const names = Array.from({ length: 99 }, (_, i) => "種目" + (i + 1));
    names.push("インクラインダンベルベンチプレス（ニュートラルグリップ）");
    sessionStorage.records = JSON.stringify({ names, rows: [] });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "種目を選択" }).click();
  const search = page.getByRole("searchbox");
  const list = page.getByRole("radiogroup");
  const last = list.getByRole("radio").last();
  await expect(list.getByRole("radio")).toHaveCount(100);
  await expect(last).not.toBeInViewport();
  await page.getByRole("dialog").evaluate(async (el) => {
    await Promise.all(el.getAnimations().map((a) => a.finished));
  });
  const start = await search.boundingBox();
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport();
  expect(await search.boundingBox()).toEqual(start);
  expect(await list.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await last.click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.getByRole("button", { name: /種目：インクライン/ }).click();
  await expect(last).toBeInViewport();
  await search.fill("種目1");
  await expect(list.getByRole("radio")).toHaveCount(11);
  await expect(list.getByRole("radio").first()).toBeInViewport();
});

test("タッチ中だけ背景を移動し、スクロールでは確定しない", async ({
  browser,
}) => {
  const page = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  try {
    await page.addInitScript(() => {
      sessionStorage.login = "1";
      sessionStorage.records = JSON.stringify({
        names: Array.from({ length: 30 }, (_, i) => "種目" + (i + 1)),
        rows: [],
      });
    });
    await page.goto("/graph");
    const trigger = page.getByRole("button", {
      name: "種目：種目1",
      exact: true,
    });
    await trigger.tap();
    const list = page.getByRole("radiogroup", { name: "登録済みの種目" });
    const radio = list.getByRole("radio").nth(3);
    await radio.waitFor();
    await page.getByRole("dialog").evaluate(async (el) => {
      await Promise.all(el.getAnimations().map((a) => a.finished));
    });
    const cdp = await page.context().newCDPSession(page);
    const box = (await radio.boundingBox())!;
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", offset = 0) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints:
          type === "touchEnd"
            ? []
            : [{ x: box.x + 30, y: box.y + 15 + offset }],
      });
    const top = () =>
      list.evaluate((el) => parseFloat(getComputedStyle(el, "::after").top));
    const target = await radio.evaluate((el) => el.parentElement!.offsetTop);
    await expect.poll(top).toBe(0);
    await touch("touchStart");
    await expect.poll(top).toBe(target);
    await expect(radio).not.toBeChecked();
    await expect(trigger).toBeVisible();
    await touch("touchMove", -80);
    await touch("touchMove", -125);
    await expect
      .poll(() => list.evaluate((el) => el.scrollTop))
      .toBeGreaterThan(0);
    await expect(list.locator("[data-pressed]")).toHaveText("種目4");
    await expect.poll(top).toBe(target);
    await expect(radio).not.toBeChecked();
    await touch("touchEnd");
    await expect(list.locator("[data-pressed]")).toHaveCount(0);
    await expect.poll(top).toBe(0);
    await expect(trigger).toBeVisible();
    await expect(list).toBeVisible();
    await list.evaluate((el) => (el.scrollTop = 0));
    await radio.tap();
    await expect(list).toBeHidden();
    await expect(
      page.getByRole("button", { name: "種目：種目4", exact: true }),
    ).toBeVisible();
  } finally {
    await page.close();
  }
});

test("タップだけでタブを移動し、入力中の記録を保持する", async ({
  browser,
}) => {
  const page = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  try {
    await page.addInitScript(() => {
      sessionStorage.login = "1";
      sessionStorage.records = JSON.stringify({
        names: ["ベンチ"],
        rows: [{ name: "ベンチ", date: "2020-01-01", kg: 30, assisted: false }],
      });
    });
    const cdp = await page.context().newCDPSession(page);
    async function swipe(x: number, y: number, dx: number, dy = 0) {
      for (let i = 0; i <= 5; i++) {
        await cdp.send("Input.dispatchTouchEvent", {
          type: i ? "touchMove" : "touchStart",
          touchPoints: [{ x: x + (dx * i) / 5, y: y + (dy * i) / 5 }],
        });
      }
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
    }
    const current = page.locator('nav [aria-current="page"]');
    await page.goto("/");
    await add(page, "ダンベル");
    const weight = page.getByLabel("重量", { exact: true });
    await weight.fill("12.5");
    const assist = page.getByRole("button", { name: "補助", exact: true });
    await assist.tap();
    await swipe(280, 600, -190);
    await expect(current).toHaveText("記録");
    await page.getByRole("link", { name: "グラフ" }).tap();
    await expect(current).toHaveText("グラフ");
    await swipe(90, 600, 190);
    await expect(current).toHaveText("グラフ");
    await page.getByRole("link", { name: "履歴" }).tap();
    await expect(current).toHaveText("履歴");
    await page.getByRole("link", { name: "記録" }).tap();
    await expect(current).toHaveText("記録");
    await expect(weight).toHaveValue("12.5");
    await expect(assist).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.getByRole("button", { name: "種目：ダンベル" }),
    ).toBeVisible();
  } finally {
    await page.close();
  }
});
