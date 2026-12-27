import { useState } from "react";
export const enabled = !!document.querySelector("meta[name=island-api]");
export type Account = {
  id: string;
  expiry: number;
  invites: number;
  days: number;
};
export async function api(path: string, body: Record<string, string> = {}) {
  const r = await fetch("./api/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await r.json();
  if (!r.ok) throw Error(data.error || "服务暂不可用");
  return data.user as Account | null;
}
export function Login({ done }: { done: (a: Account) => void }) {
  const [email, set] = useState(""),
    [otp, code] = useState(""),
    [msg, tell] = useState(""),
    [busy, lock] = useState(false);
  async function submit(send: boolean) {
    lock(true);
    try {
      const user = await api(send ? "send" : "verify", {
        email,
        code: otp,
        invite: new URLSearchParams(location.search).get("invite") || "",
      });
      if (user) done(user);
      else tell("请查看邮箱，验证码在 10 分钟内有效。");
    } catch (e) {
      tell((e as Error).message);
    } finally {
      lock(false);
    }
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit(false);
      }}
    >
      <p>
        首次验证后自动注册。请在家长陪同下使用家长邮箱。学习进度保存在本机。
      </p>
      <input
        placeholder="家长邮箱"
        type="email"
        required
        value={email}
        onChange={(e) => set(e.target.value)}
      />
      <button
        type="button"
        className="soft"
        disabled={busy || !email}
        onClick={() => submit(true)}
      >
        发送验证码
      </button>
      <input
        required
        inputMode="numeric"
        maxLength={6}
        placeholder="六位验证码"
        value={otp}
        onChange={(e) => code(e.target.value)}
      />
      <p>{msg}</p>
      <button disabled={busy} className="primary wide">
        验证并登录
      </button>
    </form>
  );
}
