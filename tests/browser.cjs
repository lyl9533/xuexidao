const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
let base = process.argv[2];
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  let server;
  if (!base) {
    const { createApp } = await import("../server.mjs");
    server = createApp().server;
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    base = "http://127.0.0.1:" + server.address().port + "/";
  }
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  p.on("pageerror", (err) => errors.push(String(err)));
  p.setDefaultTimeout(process.argv[2] ? 45000 : 10000);
  const el = (s) => p.locator(s),
    txt = (s) => p.getByText(s, { exact: true }).first(),
    click = (s) => txt(s).click();
  const read = () =>
    p.evaluate(() => {
      const s = JSON.parse(localStorage["xuexidao-v1"]);
      return s.profiles[s.current];
    });
  try {
    await p.goto(base, { waitUntil: "domcontentloaded" });
    await el("article").first().waitFor();
    assert.equal(await el("article").count(), 42);
    await el(".heart").first().click();
    await click("我的收藏");
    assert.equal(await el("article").count(), 1);
    await click("我的收藏");
    await el(".cats button").nth(1).click();
    assert.equal(await el("article").count(), 9);
    await el(".filters select").selectOption("9");
    assert.equal(await el("article").count(), 1);
    await click("免费试玩");
    await el("article").nth(3).waitFor();
    assert.equal(await el("article").count(), 24);
    await click("每日挑战");
    await el(".modal select").selectOption("1");
    await el(".modal").getByText("开始玩", { exact: true }).click();
    for (let i = 0; i < 10; i++) {
      const question = await el(".quiz h2").textContent();
      const [a, op, b] = question.split(" ");
      const n = op === "+" ? Number(a) + Number(b) : Number(a) - Number(b);
      const choices = await el(".opts button").allTextContents();
      const j = choices.findIndex((c) => +c.slice(1) === n);
      assert.ok(j >= 0);
      await el(".opts button")
        .nth(i === 0 ? (j + 1) % 4 : j)
        .click();
      await el(".quiz .primary").click();
    }
    await el(".result").waitFor();
    assert.equal((await read()).log[0].score, 9);
    assert.equal((await read()).wrong.length, 1);
    await p.reload({ waitUntil: "domcontentloaded" });
    await el("article").first().waitFor();
    await p.evaluate(() => (location.hash = "me"));
    await click("开始复习");
    await el(".modal").getByText("开始玩", { exact: true }).click();
    const q = (await read()).wrong[0];
    const idx = (await el(".opts button").allTextContents()).findIndex(
      (c) => c.slice(1) === q.answer,
    );
    await el(".opts button").nth(idx).click();
    await click("查看成绩");
    assert.equal((await read()).wrong.length, 0);
    await click("返回");
    await click("创建档案");
    await el('input[placeholder="你的昵称"]').fill("测试小岛");
    await click("创建并进入");
    await p.evaluate(() => (location.hash = "beta"));
    await el('input[placeholder="填写体验码"]').fill("ISLAND7");
    await click("立即兑换");
    await el(".panel").nth(1).getByText("自定义题库").click();
    await el('input[placeholder="题库名称"]').fill("测试题");
    await el("[name=t]").fill("3+2");
    await el("[name=a]").fill("5");
    await el("[name=b]").fill("6");
    await click("加入题目");
    await el(".modal .primary.wide").click();
    await el(".modal .line button").first().click();
    await click("双人抢答");
    await el(".modal").getByText("开始玩", { exact: true }).click();
    await el(".side1 button").first().click();
    await click("查看成绩");
    await txt("返回").click();
    console.log(
      "Passed favorites, filter, trial, daily, review, storage, profile, redemption, custom duel",
    );
    assert.equal(await el(".extGrid button").count(), 31);
    for (const button of await el(".extGrid button:enabled").all()) {
      await button.click();
      await el(".stage").waitFor();
      await el(".playbar button").last().click();
    }
    console.log("Available beta exercises launched.");
    await p.evaluate(() => (location.hash = "rides"));
    await p.setViewportSize({ width: 390, height: 844 });
    for (let i = 0; i < 42; i++) {
      await el(".cover").nth(i).click();
      await el(".modal").getByText("开始玩", { exact: true }).click();
      await el(".stage").waitFor();
      assert.ok(
        await el(".stage").evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
        "game " + i,
      );
      await el(".playbar button").last().click();
    }
    for (const id of ["me", "beta", "islands", "events", "rides", "trial"]) {
      await p.evaluate((id) => (location.hash = id), id);
      await p.waitForTimeout(150);
      assert.equal(await p.evaluate(() => document.body.scrollWidth), 390, id);
    }
    assert.deepEqual(errors, []);
    console.log("Passed 42 game launches, 6 mobile views. No JS errors.");
  } catch (e) {
    console.log(
      errors,
      await p
        .locator("body")
        .innerText({ timeout: 1500 })
        .catch(() => "(page unavailable)")
        .then((x) => x.slice(-550)),
    );
    throw e;
  } finally {
    await browser.close();
    server?.close();
  }
})();
