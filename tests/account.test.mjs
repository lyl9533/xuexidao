import { createApp } from "../server.mjs";
import assert from "node:assert/strict";
import test from "node:test";
test("email sign-in, referrals, single-use passes, daily check-in and logout", async (t) => {
  const origin = "https://example.test";
  let otp;
  const { server, issue } = createApp({
    origin,
    send: async (to, code) => {
      otp = code;
    },
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  async function post(path, data = {}, cookie = "", from = origin) {
    const res = await fetch(
      "http://127.0.0.1:" + server.address().port + "/api/" + path,
      {
        method: "POST",
        headers: { origin: from, cookie, "content-type": "application/json" },
        body: JSON.stringify(data),
      },
    );
    return {
      ...(await res.json()),
      status: res.status,
      cookie: res.headers.get("set-cookie")?.split(";")[0],
    };
  }
  assert.equal((await post("me", {}, "", "https://other.test")).status, 403);
  const email = "user@example.test";
  await post("send", { email });
  assert.equal((await post("verify", { email, code: "wrong" })).status, 400);
  const { user, cookie } = await post("verify", { email, code: otp });
  assert.ok(cookie);
  assert.equal((await post("verify", { email, code: otp })).status, 400);
  assert.equal((await post("checkin", {}, cookie)).user.days, 1);
  assert.equal((await post("checkin", {}, cookie)).user.days, 1);
  for (let i = 0; i < 3; i++) {
    const email = "friend" + i + "@example.test";
    await post("send", { email });
    await post("verify", { email, code: otp, invite: user.id });
  }
  const reward = (await post("me", {}, cookie)).user;
  assert.equal(reward.invites, 3);
  assert.ok(reward.expiry > Date.now() + 6 * 86400000);
  const code = issue(30);
  assert.equal(
    (await post("redeem", { code }, cookie)).user.expiry,
    reward.expiry + 30 * 86400000,
  );
  assert.equal((await post("redeem", { code }, cookie)).status, 400);
  await post("logout", {}, cookie);
  assert.equal((await post("me", {}, cookie)).user, null);
});
