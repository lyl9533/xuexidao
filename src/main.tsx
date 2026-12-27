import { Extensions, Leap } from "./Extensions";
import { api, Login, enabled, type Account } from "./api";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Gamepad2,
  Map,
  Gift,
  Ticket,
  House,
  Play as Triangle,
  CalendarCheck,
  UserRound,
  Search,
  Heart,
  ChevronDown,
  ChevronRight,
  X,
  Grid2X2,
  Calculator,
  BookOpen,
  Languages,
  FlaskConical,
  Music2,
  Palette,
  RotateCw,
  Ellipsis,
  Flag,
  Trophy,
  NotebookPen,
  Download,
  Upload,
  Trash2,
  Plus,
  LockKeyhole,
  UsersRound,
  ArrowRight,
  LogOut,
  Sparkles,
  Copy,
  ClipboardList,
} from "lucide-react";
import {
  daily,
  grades,
  games,
  fresh,
  trial,
  today,
  finish,
  shuffle,
  question,
  type Game,
  type Q,
  type Profile,
  type Pack,
  type Result,
} from "./data.ts";
import Play, { type Setup } from "./Play.tsx";
import "./style.css";
import "./park.css";

const routes = [
  ["rides", "游戏大厅", Gamepad2],
  ["trial", "体验区", Ticket],
  ["islands", "奇遇群岛", Map],
  ["events", "活动区", Gift],
  ["beta", "内测区", Sparkles],
] as const;
const cats = [
  ["全部", Grid2X2, "#2085f6"],
  ["数学", Calculator, "#3282f6"],
  ["语文", BookOpen, "#ff7851"],
  ["英语", Languages, "#17b790"],
  ["科学", FlaskConical, "#8a6df5"],
  ["音乐", Music2, "#fa69a5"],
  ["美术", Palette, "#f7a20c"],
  ["复习", RotateCw, "#27abc5"],
  ["更多", Ellipsis, "#59738e"],
] as const;
const route = () => location.hash.slice(1) || "rides";
const storage = "xuexidao-v1";
type Store = { current: string; profiles: Record<string, Profile> };
const init = (): Store => {
  try {
    const v = JSON.parse(localStorage.getItem(storage) || "null");
    if (v?.profiles[v.current]) return enabled ? { ...v, current: "guest" } : v;
  } catch {}
  return { current: "guest", profiles: { guest: fresh() } };
};
const key = () => crypto.randomUUID();
function Logo() {
  return (
    <a href="#rides" className="logo">
      <img src="./island.svg" alt="" />
      学习岛
    </a>
  );
}
function Modal({
  children,
  close,
}: {
  children: React.ReactNode;
  close: () => void;
}) {
  return (
    <div
      className="shade"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <section role="dialog" aria-modal="true" className="modal">
        <button aria-label="关闭" className="close" onClick={close}>
          <X />
        </button>
        {children}
      </section>
    </div>
  );
}
const emptyPack = { title: "", qs: [] };
function Workshop({
  add,
  close,
  packs,
  remove,
  play,
}: {
  add: (p: Pack) => void;
  close: () => void;
  packs: Pack[];
  remove: (i: number) => void;
  play: (p: Pack) => void;
}) {
  const [pack, set] = useState<Pack>(emptyPack),
    [err, error] = useState("");
  return (
    <Modal close={close}>
      <h2>自定义题库</h2>
      {packs.map((p, i) => (
        <div className="line" key={i}>
          <button onClick={() => play(p)}>
            <Triangle />
            {p.title} · {p.qs.length} 题
          </button>
          <button
            title="删除题库"
            onClick={() => {
              if (confirm("确定删除这个题库？")) remove(i);
            }}
          >
            <Trash2 />
          </button>
        </div>
      ))}
      <h3>制作新的练习</h3>
      <input
        placeholder="题库名称"
        maxLength={24}
        value={pack.title}
        onChange={(e) => set({ ...pack, title: e.target.value })}
      />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const d = new FormData(e.currentTarget);
          const [t, a, b, c, v] = ["t", "a", "b", "c", "v"].map((k) =>
            String(d.get(k)).trim(),
          );
          const others = [b, c, v].filter(Boolean);
          if (
            !t ||
            !a ||
            !b ||
            new Set([a, ...others]).size !== others.length + 1
          )
            return error("请填写完整，并确保各选项不重复。");
          set({ ...pack, qs: [...pack.qs, question(t, a, others)] });
          error("");
          e.currentTarget.reset();
        }}
      >
        <input name="t" placeholder="题目" required maxLength={160} />
        <input name="a" placeholder="正确答案" required maxLength={60} />
        {["b", "c", "v"].map((n, i) => (
          <input
            name={n}
            key={n}
            placeholder={"干扰项 " + (i + 1) + (i ? "（选填）" : "")}
            maxLength={60}
            required={!i}
          />
        ))}
        {err && <p className="bad">{err}</p>}
        <button className="soft" disabled={pack.qs.length >= 100}>
          <Plus />
          加入题目
        </button>
      </form>
      {pack.qs.map((q, i) => (
        <div key={i} className="line">
          {q.text} · {q.answer}
          <button
            onClick={() =>
              set({ ...pack, qs: pack.qs.filter((_, j) => i !== j) })
            }
          >
            <Trash2 />
          </button>
        </div>
      ))}
      <button
        className="primary wide"
        disabled={!pack.title.trim() || !pack.qs.length}
        onClick={() => {
          add(pack);
          set(emptyPack);
        }}
      >
        保存题库（{pack.qs.length} 题）
      </button>
    </Modal>
  );
}

function validQ(q: Q) {
  return (
    q &&
    typeof q.text === "string" &&
    typeof q.answer === "string" &&
    q.answer.length > 0 &&
    Array.isArray(q.choices) &&
    q.choices.length >= 2 &&
    q.choices.length <= 4 &&
    q.choices.every((v) => typeof v === "string") &&
    q.choices.includes(q.answer) &&
    (!q.note || typeof q.note === "string")
  );
}
function validProfile(p: Profile) {
  return (
    p &&
    typeof p.name === "string" &&
    Number.isInteger(p.grade) &&
    !!grades[p.grade - 1] &&
    Array.isArray(p.favs) &&
    p.favs.every((i) => Number.isInteger(i) && !!games[i]) &&
    Array.isArray(p.days) &&
    p.days.every((d) => typeof d === "string") &&
    Array.isArray(p.wrong) &&
    p.wrong.every(validQ) &&
    Array.isArray(p.packs) &&
    p.packs.every(
      (a) =>
        a &&
        typeof a.title === "string" &&
        Array.isArray(a.qs) &&
        a.qs.length &&
        a.qs.every(validQ),
    ) &&
    Array.isArray(p.log) &&
    p.log.every(
      (r) =>
        r &&
        typeof r.title === "string" &&
        typeof r.date === "string" &&
        [r.id, r.grade, r.score, r.total].every(Number.isFinite),
    ) &&
    Number.isFinite(p.until) &&
    Array.isArray(p.used) &&
    [p.labels, p.journal].every(
      (list) =>
        !list ||
        (Array.isArray(list) && list.every((x) => typeof x === "string")),
    ) &&
    (!p.labels || p.labels.length === 4)
  );
}
function Grade({
  value,
  change,
  min = 1,
  max = 9,
  all = false,
}: {
  value: number;
  change: (n: number) => void;
  min?: number;
  max?: number;
  all?: boolean;
}) {
  return (
    <label className="grade">
      <select
        aria-label="选择年级"
        value={value}
        onChange={(e) => change(+e.target.value)}
      >
        {all && <option value={0}>全部年级</option>}
        {grades.map(
          (g, i) =>
            i + 1 >= min &&
            i + 1 <= max && (
              <option key={i} value={i + 1}>
                {g}
              </option>
            ),
        )}
      </select>
      <ChevronDown size={17} />
    </label>
  );
}
function App() {
  const [user, auth] = useState<Account | null>(null);
  const [tab, go] = useState(route),
    [s, update] = useState(init),
    [pop, modal] = useState(""),
    [toast, tell] = useState("");
  const [subject, cat] = useState("全部"),
    [grade, level] = useState(0),
    [query, search] = useState(""),
    [only, fav] = useState(false),
    [more, expand] = useState(false);
  const [setup, configure] = useState<Setup | null>(null),
    [playing, launch] = useState<Setup | null>(null);
  const [nickname, nick] = useState(""),
    [code, enter] = useState(""),
    [selected, select] = useState(3);
  const p = s.profiles[s.current],
    guest = s.current === "guest",
    checked = p.days.includes(today()),
    active = (enabled ? user?.expiry || 0 : p.until) > Date.now();
  function logged(a: Account) {
    auth(a);
    update((old) => ({
      ...old,
      current: a.id,
      profiles: {
        ...old.profiles,
        [a.id]: old.profiles[a.id] || {
          ...fresh("小岛主"),
          ...old.profiles.guest,
          name: "小岛主",
        },
      },
    }));
    close();
  }
  useEffect(() => {
    if (enabled)
      api("me")
        .then((a) => {
          if (a) logged(a);
        })
        .catch(() => tell("暂时无法连接账号服务"));
  }, []);
  async function logout() {
    if (user)
      try {
        await api("logout");
        auth(null);
      } catch {
        return tell("退出失败，请重试");
      }
    account("guest");
  }
  const patch = (changes: Partial<Profile>) =>
    update((old) => ({
      ...old,
      profiles: {
        ...old.profiles,
        [old.current]: { ...old.profiles[old.current], ...changes },
      },
    }));
  const reset = () => {
    cat("全部");
    level(0);
    search("");
    fav(false);
    expand(false);
  };
  const close = () => {
    modal("");
    configure(null);
    expand(false);
  };
  useEffect(() => {
    function hash() {
      go(route());
      close();
      launch(null);
      reset();
      window.scrollTo(0, 0);
    }
    function esc(e: KeyboardEvent) {
      if (e.key === "Escape" && !document.fullscreenElement) {
        close();
        launch(null);
      }
    }
    window.addEventListener("hashchange", hash);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("hashchange", hash);
      window.removeEventListener("keydown", esc);
    };
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(storage, JSON.stringify(s));
    } catch {
      tell("浏览器存储空间不足，请导出进度。");
    }
  }, [s]);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => tell(""), 3000);
      return () => clearTimeout(t);
    }
  }, [toast]);
  useEffect(() => {
    document.body.style.overflow = pop || playing || setup ? "hidden" : "";
  }, [pop, playing, setup]);
  const detail = (game: Game, qs?: Q[]) => {
    modal("");
    configure({
      game,
      grade: Math.min(game.max, Math.max(game.min, grade || p.grade)),
      duel: game.mode === "duel",
      qs,
    });
  };
  const start = (game: Game) => {
    if (
      game.mode === "speed" ||
      game.mode === "read" ||
      game.mode === "draw" ||
      game.mode === "music" ||
      game.mode === "memory"
    )
      detail(game);
    else
      launch({
        game,
        duel: game.mode === "duel",
        grade: Math.min(game.max, Math.max(game.min, grade || p.grade)),
      });
  };
  const packPlay = (pack: Pack) =>
    detail(
      {
        ...daily,
        id: -3,
        title: pack.title,
        subject: "复习",
        desc: "使用自己的题库，单人练习或双人同屏抢答。",
      },
      shuffle(pack.qs),
    );
  const review = () =>
    detail(
      {
        ...daily,
        id: -2,
        title: "错题再练",
        desc: "答对后，这道题会从错题本中移除。",
      },
      shuffle(p.wrong).slice(0, 20),
    );
  const save = (r: Result, bad: Q[], ok: Q[]) => {
    update((old) => ({
      ...old,
      profiles: {
        ...old.profiles,
        [old.current]: finish(old.profiles[old.current], r, bad, ok),
      },
    }));
    if (user)
      api("checkin")
        .then(auth)
        .catch(() => tell("本机已保存，云端签到失败，请检查登录状态"));
  };
  const toggle = (id: number) => {
    const on = p.favs.includes(id);
    patch({ favs: on ? p.favs.filter((i) => i !== id) : [id, ...p.favs] });
    tell(on ? "已取消收藏" : "已加入我的收藏");
  };
  const account = (id: string) => {
    update({ ...s, current: id });
    close();
    location.hash = id === "guest" ? "rides" : "me";
  };
  const create = (profile: Profile) => {
    if (enabled) {
      patch({ ...profile, name: p.name });
      close();
      tell("档案已导入");
      return;
    }
    const id = key();
    update({ ...s, current: id, profiles: { ...s.profiles, [id]: profile } });
    nick("");
    close();
    tell("已进入 " + profile.name + " 的学习岛");
  };
  const local = Object.entries(s.profiles).filter(([id]) => id !== "guest");
  const trialPage = tab === "trial";
  const hall = !["events", "beta", "islands", "me"].includes(tab);
  const list = [...games.slice(18), ...games.slice(0, 18)].filter(
    (g) =>
      (!trialPage || trial.includes(g.id)) &&
      (subject === "全部" || g.subject === subject) &&
      (!grade || (grade >= g.min && grade <= g.max)) &&
      (!only || p.favs.includes(g.id)) &&
      (g.title + g.desc + g.subject + (g.tag || "")).includes(query.trim()),
  );
  function card(g: Game) {
    const color = cats.find((c) => c[0] === g.subject)?.[2] || "#7376db",
      liked = p.favs.includes(g.id);
    if (trialPage)
      return (
        <article key={g.id} className="parkCard">
          <button
            className={"poster art" + g.id}
            aria-label={"查看" + g.title + "详情"}
            onClick={() => detail(g)}
          >
            <img
              alt=""
              src={"./" + g.id + ".webp"}
              loading={g.id < 24 ? "eager" : "lazy"}
            />
            {g.id < 21 && <strong>{g.title}</strong>}
            {g.id === 19 && (
              <div className="littleTrack">
                <b>🦊</b>
              </div>
            )}
            {g.id === 20 && <div className="littleCars">🏎️　　　　🚙</div>}
            <small>{g.tag}</small>
            <b>免费</b>
          </button>
          <div className="parkMeta">
            <b className={"subject c" + g.subject}>●　{g.subject}</b>
            <span>
              适合{" "}
              {g.min === g.max
                ? grades[g.min - 1]
                : g.min + "–" + g.max + " 年级"}
            </span>
          </div>
          <h2>
            <button onClick={() => detail(g)}>{g.title}</button>
          </h2>
          <p>{g.desc}</p>
          <div className="parkEnd">
            <span>免费</span>
            <button onClick={() => detail(g)}>看详情</button>
            <button onClick={() => start(g)}>开始玩</button>
          </div>
        </article>
      );
    return (
      <article key={g.id} className="card">
        <button
          className="cover"
          aria-label={"查看" + g.title + "详情"}
          onClick={() => detail(g)}
        >
          <img
            src={"./" + g.id + ".webp"}
            alt={g.title}
            loading="lazy"
            decoding="async"
          />
          <span style={{ background: color }}>{g.subject}</span>
        </button>
        <button
          aria-label={(liked ? "取消收藏" : "收藏") + g.title}
          aria-pressed={liked}
          className={"heart " + (liked ? "liked" : "")}
          onClick={() => toggle(g.id)}
        >
          <Heart size={19} fill={liked ? "currentColor" : "none"} />
        </button>
        <div className="cardbody">
          <div>
            <button className="title" onClick={() => detail(g)}>
              {g.title}
            </button>
            <p>
              {g.min}–{g.max} 年级 <i />{" "}
              {
                (
                  {
                    memory: "翻牌配对",
                    quiz: "趣味答题",
                    spell: "单词拼写",
                    draw: "创意绘画",
                    story: "故事闯关",
                    duel: "双人对战",
                    speed: "限时挑战",
                    music: "听音挑战",
                    read: "声控朗读",
                    experience: g.tag || "体验",
                  } as Record<string, string>
                )[g.mode]
              }
            </p>
          </div>
          <button
            className="playnow"
            title={"开始玩" + g.title}
            onClick={() => start(g)}
          >
            <Triangle size={17} fill="currentColor" />
          </button>
        </div>
      </article>
    );
  }
  async function redeem() {
    if (enabled) {
      if (!user) return login();
      try {
        auth(await api("redeem", { code }));
        enter("");
        tell("兑换成功");
      } catch (e) {
        tell((e as Error).message);
      }
      return;
    }
    const value = code.trim().toUpperCase();
    if (value !== "ISLAND7") return tell("体验码无效，请检查输入");
    if (p.used.includes(value)) return tell("此档案已使用过该体验码");
    patch({
      until: Math.max(Date.now(), p.until) + 7 * 86400000,
      used: [...p.used, value],
    });
    enter("");
    tell("已领取 7 天内测体验");
  }
  function exportData() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(p)], { type: "application/json" }),
    );
    a.download = "学习岛-" + today() + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  async function importData(file?: File) {
    if (!file) return;
    try {
      if (file.size > 4000000) throw Error();
      const data = JSON.parse(await file.text());
      if (!validProfile(data)) throw Error();
      if (!enabled || confirm("导入将覆盖当前档案进度，是否继续？"))
        create({ ...data, name: data.name + "（导入）" });
    } catch {
      tell("无法导入，请选择学习岛导出的有效 JSON 文件");
    }
  }
  const login = () => {
    select(p.grade);
    modal("login");
  };
  const gift = () => {
    location.hash = "events";
  };
  const mine = (
    <button
      className="sign"
      onClick={() => (guest ? login() : (location.hash = "me"))}
    >
      <UserRound size={19} />
      {guest ? "登录 / 注册" : p.name}
    </button>
  );
  const shop = (
    <button className="soft" onClick={() => modal("packs")}>
      <NotebookPen />
      自定义题库
    </button>
  );
  const book = (
    <>
      <h2>
        <NotebookPen /> 错题本 · {p.wrong.length} 题
      </h2>
      {p.wrong.length ? (
        <>
          <button className="primary" onClick={review}>
            开始复习
          </button>
          {p.wrong.map((q, i) => (
            <details key={i}>
              <summary>{q.text}</summary>
              <b>{q.answer}</b> {q.note}
            </details>
          ))}
        </>
      ) : (
        <p>暂时没有错题。答错的练习题会自动出现在这里。</p>
      )}
    </>
  );
  return (
    <>
      <div className={trialPage ? "park" : "park theme"}>
        <header>
          <div className="wrap header">
            <Logo />
            <nav>
              {routes.map(([id, label, Icon]) => (
                <a
                  key={id}
                  href={"#" + id}
                  className={
                    id === tab || (id === "rides" && tab === "top")
                      ? "active"
                      : ""
                  }
                >
                  <Icon />
                  {label}
                </a>
              ))}
            </nav>
            <div className="account">
              <button onClick={gift} className="gift">
                <Gift size={21} />
                {checked ? "已签到" : "每日签到"}
              </button>
              {mine}
            </div>
          </div>
        </header>
        <main className="wrap">
          {trialPage ? (
            <section className="parkHome">
              <div className="parkNav">
                {[...routes.slice(1), ["me", "我的", UserRound] as const].map(
                  ([id, l]) => (
                    <a
                      className={tab === id ? "current" : ""}
                      href={"#" + id}
                      key={id}
                    >
                      {l}
                    </a>
                  ),
                )}
              </div>
              <div className="spread">
                <h1>体验区</h1>
                <button className="dailyLink" onClick={() => detail(daily)}>
                  <CalendarCheck />
                  每日挑战
                </button>
              </div>
              <p>内测到期后，这里的游戏仍然免费。</p>
              <div className="parkGrid">{list.map(card)}</div>
              <a className="primary center" href="#rides">
                全部游戏
                <ArrowRight />
              </a>
            </section>
          ) : hall ? (
            <>
              <section className="hero">
                <div className="intro">
                  <h1>
                    欢迎来到<span>学习岛</span>
                    <em>!</em>
                  </h1>
                  <p>在游戏中学习，在冒险中成长！</p>
                  <div className="actions">
                    <button
                      className="sun"
                      onClick={() => (location.hash = "trial")}
                    >
                      <Triangle fill="currentColor" />
                      免费试玩
                    </button>
                    <button className="milk" onClick={() => detail(daily)}>
                      <CalendarCheck />
                      每日挑战
                    </button>
                  </div>
                </div>
              </section>
              <section className="popular">
                <h2>人气游戏</h2>
                <div>
                  {[18, 19, 20, 41].map((i) => (
                    <button onClick={() => detail(games[i])} key={i}>
                      <img src={"./" + i + ".webp"} alt="" />
                      <span>
                        {games[i].title}
                        <small>{games[i].tag}</small>
                      </span>
                      <ChevronRight />
                    </button>
                  ))}
                </div>
              </section>
              <section className="lobby">
                <div className="spread lobbytitle">
                  <h2>
                    <Gamepad2 />
                    游戏大厅
                  </h2>
                  <div className="tools">
                    <label className="search">
                      <Search />
                      <input
                        aria-label="搜索游戏"
                        value={query}
                        onChange={(e) => search(e.target.value)}
                        placeholder="搜索游戏名称或知识点"
                      />
                      {query && (
                        <button
                          aria-label="清除搜索"
                          onClick={() => search("")}
                        >
                          <X />
                        </button>
                      )}
                    </label>
                    <button
                      className={"collect " + (only ? "selected" : "")}
                      onClick={() => fav(!only)}
                    >
                      <Heart fill={only ? "currentColor" : "none"} />
                      我的收藏
                    </button>
                  </div>
                </div>
                <div className="filters">
                  <div className="cats">
                    {cats.map(([name, Icon, color]) => {
                      const extra = name === "更多",
                        sel =
                          subject === name ||
                          (extra &&
                            ["心理", "物理", "安全", "通用"].includes(subject));
                      return (
                        <button
                          className={sel ? "selected" : ""}
                          key={name}
                          onClick={() => {
                            if (extra) expand(!more);
                            else {
                              cat(name);
                              expand(false);
                            }
                          }}
                        >
                          <Icon style={{ color: sel ? "white" : color }} />
                          {extra && sel ? subject : name}
                          {extra && <ChevronDown size={14} />}
                        </button>
                      );
                    })}
                  </div>
                  <Grade all value={grade} change={level} />
                  {more && (
                    <div className="more">
                      {["心理", "安全", "物理", "通用"].map((n) => (
                        <button
                          key={n}
                          onClick={() => {
                            cat(n);
                            expand(false);
                          }}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="grid">{list.map(card)}</div>
                {!list.length && (
                  <div className="panel empty">
                    <p>
                      {only
                        ? "没有符合条件的收藏，点击游戏右上角的爱心即可收藏。"
                        : "没有找到合适的游戏，试试其他学科或年级。"}
                    </p>
                    <button className="soft" onClick={reset}>
                      查看全部
                    </button>
                  </div>
                )}
              </section>
            </>
          ) : (
            <div className="inner">
              <div className="parkNav">
                {[...routes.slice(1), ["me", "我的", UserRound] as const].map(
                  ([id, l]) => (
                    <a
                      href={"#" + id}
                      className={tab === id ? "current" : ""}
                      key={id}
                    >
                      {l}
                    </a>
                  ),
                )}
              </div>
              {tab === "islands" && (
                <>
                  <div className="pageHead">
                    <h1>
                      <Map />
                      数学奇遇岛
                    </h1>
                    <p>
                      每天 10 道题，答对 8 道升起通关旗。选择一座岛开始挑战吧！
                    </p>
                  </div>
                  <div className="isles">
                    {grades.map((g, i) => {
                      const records = p.log.filter(
                        (r) => r.id === -1 && r.grade === i + 1,
                      );
                      const best = Math.max(0, ...records.map((r) => r.score));
                      return (
                        <button
                          key={g}
                          onClick={() =>
                            configure({
                              game: daily,
                              grade: i + 1,
                              duel: false,
                            })
                          }
                        >
                          <img
                            src={
                              "./" +
                              [0, 14, 9, 6, 10, 13, 17, 12, 3][i] +
                              ".webp"
                            }
                            alt=""
                          />
                          <span>
                            <b>
                              {g} ·{" "}
                              {
                                [
                                  "加减启航",
                                  "百以内加减",
                                  "乘除山谷",
                                  "混合运算",
                                  "小数港口",
                                  "百分数岛",
                                  "方程营地",
                                  "一次函数",
                                  "二次方程",
                                ][i]
                              }
                            </b>
                            <small>
                              {best >= 8 ? "已通关 · " : ""}
                              {records.length
                                ? "最高 " + best + " / 10"
                                : "开始探险"}
                            </small>
                          </span>
                          {best >= 8 ? (
                            <Flag color="orange" />
                          ) : (
                            <ChevronRight />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <section className="panel">{book}</section>
                </>
              )}
              {tab === "events" && (
                <>
                  <div className="pageHead">
                    <h1>
                      <Gift />
                      活动中心
                    </h1>
                    <p>完成一局游戏即可自动签到，每天计一次。</p>
                  </div>
                  <section className="panel">
                    <h2>
                      <CalendarCheck />
                      累计签到 {user ? user.days : p.days.length} 天
                    </h2>
                    {enabled && !user && (
                      <button className="soft" onClick={login}>
                        登录后累计内测资格
                      </button>
                    )}
                    <p>
                      {checked
                        ? "今天已签到，明天再来吧！"
                        : "今天还没签到，来一局轻松的挑战吧！"}
                    </p>
                    <div className="steps">
                      {[3, 15, 30].map((n, i) => (
                        <div key={n}>
                          <Gift />
                          <b>{n} 天</b>
                          <p>
                            {(user ? user.days : p.days.length) >= n
                              ? "已获得"
                              : "奖励"}{" "}
                            {i === 2 ? 7 : 3} 天内测
                          </p>
                          <progress
                            value={user ? user.days : p.days.length}
                            max={n}
                          />
                        </div>
                      ))}
                    </div>
                    <button className="primary" onClick={() => detail(daily)}>
                      每日挑战
                      <ArrowRight />
                    </button>
                  </section>
                  <div className="grid">
                    {[6, 5, 17, 4].map((id) => card(games[id]))}
                  </div>
                  <Leap />
                  {user && (
                    <section className="panel">
                      <h2>
                        <Gift />
                        邀请好友
                      </h2>
                      <p>
                        已邀请 {user.invites} 人完成邮箱验证。每 3
                        位首次注册的好友可获得 7 天内测。
                      </p>
                      <input
                        aria-label="邀请链接"
                        readOnly
                        value={
                          location.origin +
                          location.pathname +
                          "?invite=" +
                          user.id +
                          "#trial"
                        }
                        onFocus={(e) => e.target.select()}
                      />
                    </section>
                  )}
                  <section className="panel">
                    <h2>
                      <Trophy />
                      {enabled ? "个人最佳" : "本机排行榜"}
                    </h2>
                    <p>按各档案在热气球冲刺中的最高分排名</p>
                    {(enabled ? [p] : Object.values(s.profiles))
                      .map((a) => ({
                        name: a.name,
                        score: Math.max(
                          0,
                          ...a.log
                            .filter((x) => x.id === 6)
                            .map((x) => x.score),
                        ),
                      }))
                      .sort((a, b) => b.score - a.score)
                      .map((a, i) => (
                        <div className="line" key={i}>
                          <b>
                            {i + 1}. {a.name}
                          </b>
                          <span>{a.score} 分</span>
                        </div>
                      ))}
                  </section>
                </>
              )}
              {tab === "beta" && (
                <>
                  <div className="pageHead">
                    <h1>
                      <Sparkles />
                      内测区
                    </h1>
                    <p>体验新玩法，和家人一起出题、抢答。</p>
                  </div>
                  <section className="panel">
                    <h2>
                      <Ticket />
                      {active
                        ? "体验有效至 " +
                          new Date(user?.expiry || p.until).toLocaleDateString()
                        : "领取内测资格"}
                    </h2>
                    {enabled ? (
                      <p>
                        登录后可兑换 7 天、30 天或 365
                        天的内测码。累计签到也能获取资格。
                      </p>
                    ) : (
                      <p>
                        每个档案可用公开体验码 <b>ISLAND7</b> 领取 7
                        天，累计签到还能延长体验。
                      </p>
                    )}
                    <div className="actions">
                      <input
                        placeholder="填写体验码"
                        value={code}
                        onChange={(e) => enter(e.target.value)}
                      />
                      <button className="primary" onClick={redeem}>
                        立即兑换
                      </button>
                    </div>
                  </section>
                  <section className="panel">
                    <h2>
                      <UsersRound />
                      双人题库擂台
                    </h2>
                    <p>选择自建题库，或者用错题和家人同屏对战。</p>
                    {active ? (
                      <div className="actions">
                        {shop}
                        <button
                          className="primary"
                          disabled={!p.wrong.length}
                          onClick={() =>
                            configure({
                              game: {
                                ...daily,
                                id: -2,
                                title: "错题擂台",
                                desc: "两队同屏抢答。",
                                mode: "duel",
                              },
                              qs: shuffle(p.wrong).slice(0, 20),
                              grade: p.grade,
                              duel: true,
                            })
                          }
                        >
                          错题对战
                        </button>
                      </div>
                    ) : (
                      <p>
                        <LockKeyhole size={16} /> 兑换后解锁自定义双人对战
                      </p>
                    )}
                  </section>
                  {active && (
                    <Extensions
                      p={p}
                      open={launch}
                      editor={() => modal("packs")}
                    />
                  )}
                  <Request tell={tell} />
                </>
              )}
              {tab === "me" && (
                <>
                  <div className="pageHead">
                    <h1>
                      <UserRound />
                      {p.name} 的学习岛
                    </h1>
                    <p>本机档案只保存在当前浏览器，换设备前请先导出。</p>
                  </div>
                  <section className="panel">
                    <div className="actions">
                      <Grade
                        value={p.grade}
                        change={(grade) => patch({ grade })}
                      />
                      {!user && (
                        <button className="soft" onClick={login}>
                          {guest ? "创建档案" : "切换档案"}
                        </button>
                      )}
                      {!guest && (
                        <button className="soft" onClick={logout}>
                          <LogOut />
                          退出
                        </button>
                      )}
                      <button className="soft" onClick={exportData}>
                        <Download />
                        导出进度
                      </button>
                      <label className="soft">
                        <Upload />
                        导入进度
                        <input
                          type="file"
                          hidden
                          accept=".json"
                          onChange={(e) => {
                            importData(e.target.files?.[0]);
                            e.target.value = "";
                          }}
                        />
                      </label>
                      {shop}
                    </div>
                    <div className="steps">
                      {[
                        ["累计签到", p.days.length],
                        ["完成挑战", p.log.length],
                        ["我的收藏", p.favs.length],
                      ].map(([t, n]) => (
                        <div key={t}>
                          <h2>{n}</h2>
                          {t}
                        </div>
                      ))}
                    </div>
                  </section>
                  <section className="panel">{book}</section>
                  <section className="panel">
                    <h2>
                      <ClipboardList />
                      近期记录
                    </h2>
                    {!p.log.length && <p>开始一场游戏，就会在这里留下足迹。</p>}
                    {p.log.slice(0, 20).map((r, i) => (
                      <div className="line" key={i}>
                        {r.title}{" "}
                        <span>
                          {r.score} / {r.total} · {r.date}
                        </span>
                      </div>
                    ))}
                  </section>
                  <div className="grid">
                    {p.favs.map((i) => card(games[i]))}
                  </div>
                </>
              )}
            </div>
          )}
        </main>
        <footer className="wrap">
          <Logo />
          <a href="#beta">内测区</a>
          <a href="#me">我的学习档案</a>
          {shop}
        </footer>
        <div className="mobile">
          {[...routes.slice(0, 4), ["me", "我的", UserRound] as const].map(
            ([id, name, Icon]) => (
              <a
                className={tab === id ? "active" : ""}
                href={"#" + id}
                key={id}
              >
                <Icon />
                {name}
              </a>
            ),
          )}
        </div>
      </div>
      {pop === "login" && (
        <Modal close={close}>
          <h2>登录学习岛</h2>
          {enabled ? (
            <Login done={logged} />
          ) : (
            <>
              <p>
                本机档案无需密码，同一浏览器的使用者可切换。请用昵称，不要填写真实姓名。
              </p>
              {local.map(([id, a]) => (
                <button
                  key={id}
                  className="line wide"
                  onClick={() => account(id)}
                >
                  <UserRound />
                  {a.name} · {grades[a.grade - 1]}
                  <ChevronRight />
                </button>
              ))}
              <h3>注册本机档案</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!nickname.trim()) return;
                  create({
                    ...fresh(nickname.trim(), selected),
                    ...(guest && !local.length
                      ? { ...p, name: nickname.trim(), grade: selected }
                      : {}),
                  });
                }}
              >
                <input
                  placeholder="你的昵称"
                  required
                  value={nickname}
                  maxLength={12}
                  onChange={(e) => nick(e.target.value)}
                />
                <Grade value={selected} change={select} />
                <button className="primary wide" disabled={!nickname.trim()}>
                  创建并进入
                </button>
              </form>
              <a href="#me" className="link" onClick={close}>
                查看本机进度或导入档案
              </a>
            </>
          )}
        </Modal>
      )}
      {pop === "packs" && (
        <Workshop
          close={close}
          add={(a) => patch({ packs: [...p.packs, a] })}
          remove={(i) => patch({ packs: p.packs.filter((_, j) => i !== j) })}
          packs={p.packs}
          play={packPlay}
        />
      )}
      {setup && (
        <Modal close={close}>
          {setup.game.id >= 0 && (
            <img
              className="detailImg"
              src={"./" + setup.game.id + ".webp"}
              alt=""
            />
          )}
          <h2>{setup.game.title}</h2>
          <p>{setup.game.desc}</p>
          {setup.game.mode === "experience" && (
            <>
              <p>
                {setup.game.tag} · 适合{" "}
                {setup.game.min === setup.game.max
                  ? grades[setup.game.min - 1]
                  : setup.game.min + "–" + setup.game.max + " 年级"}{" "}
                · 免费
              </p>
              <div className="actions">
                <button className="soft" onClick={() => toggle(setup.game.id)}>
                  <Heart />
                  {p.favs.includes(setup.game.id) ? "取消收藏" : "加入收藏"}
                </button>
                {setup.game.min !== setup.game.max && (
                  <Grade
                    value={setup.grade}
                    min={setup.game.min}
                    max={setup.game.max}
                    change={(n) => configure({ ...setup, grade: n })}
                  />
                )}
              </div>
            </>
          )}
          {setup.game.id >= -1 && setup.game.mode !== "experience" && (
            <div className="line">
              挑战年级
              <Grade
                value={setup.grade}
                min={setup.game.min}
                max={setup.game.max}
                change={(n) => configure({ ...setup, grade: n })}
              />
            </div>
          )}
          {setup.game.mode === "quiz" && setup.game.id !== -1 && (
            <div className="actions">
              <button
                className={!setup.duel ? "primary" : "soft"}
                onClick={() => configure({ ...setup, duel: false })}
              >
                单人练习
              </button>
              <button
                className={setup.duel ? "primary" : "soft"}
                onClick={() => {
                  if (setup.game.id < 0 && !active) {
                    close();
                    location.hash = "beta";
                    return;
                  }
                  configure({ ...setup, duel: true });
                }}
              >
                <UsersRound />
                双人抢答{setup.game.id < 0 && !active ? " · 内测" : ""}
              </button>
            </div>
          )}
          {setup.duel && (
            <p>
              蓝队使用 A S D F，橙队使用 J K L 和分号键，也可以直接点选答案。
            </p>
          )}
          <button
            className="sun wide"
            onClick={() => {
              launch(setup);
              close();
            }}
          >
            <Triangle fill="currentColor" />
            开始玩
          </button>
        </Modal>
      )}
      {playing && (
        <div className="shade">
          <Play
            tools={{
              p,
              profiles: enabled ? [p] : Object.values(s.profiles),
              patch,
              editor: () => {
                launch(null);
                modal("packs");
              },
            }}
            setup={playing}
            save={save}
            onClose={() => launch(null)}
          />
        </div>
      )}
      {toast && (
        <div role="status" className="toast">
          {toast}
        </div>
      )}
    </>
  );
}
function Request({ tell }: { tell: (s: string) => void }) {
  const [text, set] = useState("");
  return (
    <section className="panel">
      <h2>
        <NotebookPen />
        定制学习游戏
      </h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          set(
            ["年级", "学科", "想练什么", "容易出错的地方", "希望的玩法"]
              .map((k) => k + "　" + (f.get(k) || "不限"))
              .join("\n"),
          );
        }}
      >
        <div className="actions">
          <select name="年级">
            {grades.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
          <select name="学科">
            {[...new Set(games.map((g) => g.subject))].map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </div>
        {["想练什么", "容易出错的地方", "希望的玩法"].map((k) => (
          <input
            key={k}
            name={k}
            placeholder={k}
            required={k !== "希望的玩法"}
            maxLength={200}
          />
        ))}
        <button className="soft">预览定制留言</button>
      </form>
      {text && (
        <>
          <pre>{text}</pre>
          <button
            className="primary"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(text);
                tell("留言已复制");
              } catch {
                tell("请选中上方文字复制");
              }
            }}
          >
            <Copy />
            复制留言
          </button>
        </>
      )}
    </section>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
