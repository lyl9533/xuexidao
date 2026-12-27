const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
(async () => {
  let base = process.argv[2],
    server;
  const b = await chromium.launch({
    channel: "chrome",
    args: [
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
    ],
  });
  try {
    if (!base) {
      const { createApp } = await import("../server.mjs");
      server = createApp().server;
      await new Promise((r) => server.listen(0, "127.0.0.1", r));
      base = "http://127.0.0.1:" + server.address().port + "/";
    }
    const p = await b.newPage({ viewport: { width: 1240, height: 870 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(process.argv[2] ? 45000 : 8000);
    await p.goto(base + "#trial", { waitUntil: "domcontentloaded" });
    const $ = (s) => p.locator(s);
    const click = (label) =>
      $(".stage").getByText(label, { exact: true }).click();
    const play = async (i) => {
      await $(".parkEnd button:last-child").nth(i).click();
      await $(".stage").waitFor();
    };
    const exit = async () => $(".playbar button[aria-label=关闭游戏]").click();
    await $(".parkCard").first().waitFor();
    assert.equal(await $(".parkCard").count(), 24);
    await play(0);
    assert.equal(await $(".topicGrid button").count(), 4);
    await click("编辑菜单");
    await $(".stage .line input").first().fill("大数练习");
    await click("保存名称");
    assert.match(await $(".topicGrid").innerText(), /大数练习/);
    await $(".topicGrid button").first().click();
    for (let i = 0; i < 5; i++) {
      await $(".opts button").first().click();
      await $(".quiz .primary").click();
    }
    await click("再玩一次");
    await click("排行榜");
    assert.match(await $(".stage .line").first().innerText(), /5/);
    await exit();
    console.log("Math levels, editing, results and ranking passed.");
    await play(1);
    await click("设置");
    await $(".stage select").first().selectOption("15");
    await click("麦克风测试与校准");
    await $(".stage .meter").waitFor();
    await click("按环境音校准");
    await click("开始朗读赛");
    await $(".runway").waitFor();
    await p.keyboard.down("Space");
    await p.waitForTimeout(1200);
    await p.keyboard.up("Space");
    assert.ok(parseInt(await $(".stage .spread").nth(1).innerText()) > 0);
    await click("暂停");
    await click("继续");
    await $(".result").waitFor({ timeout: 24000 });
    await exit();
    console.log(
      "Simulated microphone, calibration, space, timer and race completion passed.",
    );
    await play(2);
    assert.equal(await $(".topicGrid button").count(), 8);
    await click("追车模拟");
    await $(".chase input[type=number]").fill("12");
    await click("发车");
    await $(".chase")
      .getByText(/预测正确/)
      .waitFor({ timeout: 11000 });
    await $(".chase input[type=range]").nth(1).fill("5");
    assert.match(await $(".chase").innerText(), /无法追上/);
    await exit();
    console.log("Travel simulation and unreachable target passed.");
    await play(22);
    await $(".stage .actions button").first().click();
    await click("放入心情架");
    await click("再玩一次");
    assert.equal(await $(".stage .line").count(), 1);
    await exit();
    await play(9);
    for (const j of [4, 3, 2, 1])
      for (const k of [1, 2])
        await $(
          '.wood button[aria-label="第' + j + "层螺丝" + k + '"]',
        ).click();
    await click("完成实验");
    await exit();
    assert.deepEqual(errors, []);
    console.log("Journal and screw puzzle passed.");
  } finally {
    await b.close();
    server?.close();
  }
})();
