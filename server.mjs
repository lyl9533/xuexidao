import { createServer } from "node:http";
import { readFileSync, mkdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { randomBytes, randomInt, createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import nodemailer from "nodemailer";
const day = 86400000;
const token = () => randomBytes(24).toString("hex");
const hash = (s) => createHash("sha256").update(s).digest("hex");
const mime = {
  html: "text/html; charset=utf-8",
  js: "text/javascript",
  css: "text/css",
  webp: "image/webp",
  svg: "image/svg+xml",
};
export function createApp({
  file = ":memory:",
  send,
  origin = "http://127.0.0.1:3000",
} = {}) {
  const db = new DatabaseSync(file);
  const run = (sql, ...args) => db.prepare(sql).run(...args);
  const one = (sql, ...args) => db.prepare(sql).get(...args);
  db.exec(`
 CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT UNIQUE, invited TEXT, expiry INTEGER DEFAULT 0);
 CREATE TABLE IF NOT EXISTS sessions (digest TEXT PRIMARY KEY, user TEXT, expiry INTEGER);
 CREATE TABLE IF NOT EXISTS passes (code TEXT PRIMARY KEY, days INTEGER, redeemed TEXT);
 CREATE TABLE IF NOT EXISTS checkins (user TEXT, day TEXT, PRIMARY KEY(user,day));`);
  const pending = new Map(),
    rate = new Map();
  const throttle = (id, limit, window) => {
    const now = Date.now();
    const r = rate.get(id);
    if (!r || r.expiry < now) rate.set(id, { n: 1, expiry: now + window });
    else if (++r.n > limit) throw Error("请求过于频繁，请稍后重试");
  };
  const count = (id) =>
    one("SELECT count(*) AS n FROM users WHERE invited=?", id).n;
  const credit = (id, n) =>
    run(
      "UPDATE users SET expiry=max(expiry,?)+? WHERE id=?",
      Date.now(),
      n * day,
      id,
    );
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, "http://localhost").pathname;
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "no-store");
    const json = (o, status = 200) => {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(o));
    };
    if (!path.startsWith("/api/")) {
      const name = path === "/" ? "index.html" : path.slice(1);
      const type = mime[name.split(".").pop()];
      if (
        typeof type !== "string" ||
        !/^([a-z0-9_-]+\/)*[a-z0-9_-]+\.[a-z]+$/i.test(name)
      )
        return json({}, 404);
      try {
        let data = readFileSync(new URL("./dist/" + name, import.meta.url));
        if (send && name === "index.html")
          data = data
            .toString()
            .replace("<head>", '<head><meta name="island-api" content="1">');
        res.writeHead(200, { "Content-Type": type });
        res.end(data);
      } catch {
        json({}, 404);
      }
      return;
    }
    if (!send) return json({}, 404);
    if (
      req.method !== "POST" ||
      req.headers.origin !== origin ||
      req.headers["content-type"] !== "application/json"
    )
      return json({}, 403);
    try {
      let raw = "";
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 2048) return json({}, 413);
      }
      const body = JSON.parse(raw);
      const email = String(body.email || "")
          .trim()
          .toLowerCase(),
        now = Date.now();
      const digest = hash(
        /(?:^|; )island=([a-f0-9]+)/.exec(req.headers.cookie || "")?.[1] || "",
      );
      const session = one(
        "SELECT user FROM sessions WHERE digest=? AND expiry>?",
        digest,
        now,
      );
      let id = session?.user;
      const show = () => {
        if (!id) return json({ user: null });
        const { expiry } = one("SELECT expiry FROM users WHERE id=?", id);
        json({
          user: {
            id,
            expiry,
            invites: count(id),
            days: one("SELECT count(*) AS n FROM checkins WHERE user=?", id).n,
          },
        });
      };
      if (path === "/api/me") return show();
      if (path === "/api/logout") {
        run("DELETE FROM sessions WHERE digest=?", digest);
        res.setHeader(
          "Set-Cookie",
          "island=; Max-Age=0; HttpOnly; Path=/; SameSite=Strict",
        );
        return json({ user: null });
      }
      if (path === "/api/send" || path === "/api/verify") {
        if (
          !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email) ||
          email.length > 254
        )
          return json({ error: "请填写有效邮箱" }, 400);
        if (path === "/api/send") {
          for (const [k, v] of rate) if (v.expiry < now) rate.delete(k);
          for (const [k, v] of pending) if (v.expiry < now) pending.delete(k);
          throttle(req.socket.remoteAddress, 30, 3600000);
          throttle(email, 1, 60000);
          throttle("daily:" + email, 10, day);
          const code = String(randomInt(100000, 1000000));
          pending.set(email, {
            digest: hash(code),
            expiry: now + 600000,
            tries: 0,
          });
          await send(email, code);
          return json({ sent: true });
        }
        const check = pending.get(email);
        if (
          !check ||
          check.expiry < now ||
          ++check.tries > 5 ||
          hash(String(body.code)) !== check.digest
        )
          return json({ error: "验证码不正确或已过期" }, 400);
        pending.delete(email);
        const prior = one("SELECT id FROM users WHERE email=?", email);
        id = prior?.id || token();
        if (!prior) {
          const from = one(
            "SELECT id FROM users WHERE id=?",
            String(body.invite || ""),
          )?.id;
          run(
            "INSERT INTO users (id,email,invited) VALUES (?,?,?)",
            id,
            email,
            from || null,
          );
          if (from && count(from) % 3 === 0) credit(from, 7);
        }
        const sid = token();
        run("DELETE FROM sessions WHERE digest=? OR expiry<?", digest, now);
        run(
          "INSERT INTO sessions VALUES (?,?,?)",
          hash(sid),
          id,
          now + 30 * day,
        );
        res.setHeader(
          "Set-Cookie",
          "island=" +
            sid +
            "; Max-Age=2592000; HttpOnly; Path=/; SameSite=Strict" +
            (origin.startsWith("https:") ? "; Secure" : ""),
        );
        return show();
      }
      if (!id) return json({ error: "请重新登录" }, 401);
      if (path === "/api/redeem") {
        throttle("redeem:" + id, 10, 60000);
        const code = String(body.code).trim().toUpperCase();
        const pass = one(
          "SELECT days FROM passes WHERE code=? AND redeemed IS NULL",
          code,
        );
        if (!pass) return json({ error: "兑换码无效或已使用" }, 400);
        run("UPDATE passes SET redeemed=? WHERE code=?", id, code);
        credit(id, pass.days);
        return show();
      }
      if (path === "/api/checkin") {
        const date = new Date(now + 8 * 3600000).toISOString().slice(0, 10);
        if (
          run("INSERT OR IGNORE INTO checkins VALUES (?,?)", id, date).changes
        ) {
          const n = one(
            "SELECT count(*) AS n FROM checkins WHERE user=?",
            id,
          ).n;
          if (n === 3 || n === 15 || n === 30) credit(id, n === 30 ? 7 : 3);
        }
        return show();
      }
      json({}, 404);
    } catch (err) {
      json(
        {
          error:
            err.message === "请求过于频繁，请稍后重试"
              ? err.message
              : "请求未完成，请稍后再试",
        },
        400,
      );
    }
  });
  server.on("close", () => db.close());
  return {
    server,
    issue(days) {
      if (![7, 30, 365].includes(days)) throw Error("可选 7、30、365 天");
      const code = randomBytes(10).toString("hex").toUpperCase();
      run("INSERT INTO passes(code,days) VALUES (?,?)", code, days);
      return code;
    },
  };
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const {
    SMTP_URL,
    MAIL_FROM,
    PORT = "3000",
    APP_ORIGIN = "http://127.0.0.1:" + PORT,
    HOST = "127.0.0.1",
  } = process.env;
  mkdirSync("data", { recursive: true });
  const smtp =
    SMTP_URL && MAIL_FROM ? nodemailer.createTransport(SMTP_URL) : null;
  const { server, issue } = createApp({
    file: "data/island.sqlite",
    origin: APP_ORIGIN,
    send: smtp
      ? async (to, code) =>
          smtp.sendMail({
            to,
            from: MAIL_FROM,
            subject: "学习岛登录验证码",
            text:
              "验证码为 " + code + "，10 分钟内有效。如非本人操作，请忽略。",
          })
      : undefined,
  });
  if (process.argv[2] === "issue") console.log(issue(+process.argv[3]));
  else
    server.listen(+PORT, HOST, () =>
      console.log(APP_ORIGIN, smtp ? "邮箱验证已开启" : "本机档案模式"),
    );
}
