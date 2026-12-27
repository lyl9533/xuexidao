import { useState, useEffect } from "react";
import {
  rand,
  deck,
  question,
  shuffle,
  type Q,
  type Profile,
  type Game,
} from "./data.ts";
import {
  subjects,
  travel,
  school,
  road,
  generate,
  num,
  sceneQs,
} from "./courses.ts";
import { Pace } from "./Pace";
import { Lab } from "./Lab";
import {
  Palette,
  BookOpen,
  Settings2,
  Trophy,
  ChevronLeft,
} from "lucide-react";
export type End = (
  score: number,
  total: number,
  bad?: Q[],
  ok?: Q[],
  message?: string,
  level?: string,
) => void;
export type Tools = {
  p: Profile;
  profiles: Profile[];
  patch: (change: Partial<Profile>) => void;
  editor: () => void;
};
export type Session = { game: Game; grade: number; end: End; tools: Tools };

function Chase() {
  const [a, A] = useState(6),
    [b, B] = useState(10),
    [delay, D] = useState(8);
  const [t, T] = useState(0),
    [run, play] = useState(false),
    [guess, guessTime] = useState("");
  const meet = b > a ? (a * delay) / (b - a) : Infinity,
    limit = isFinite(meet) ? meet : 30;
  const length = Math.max(a * (delay + limit), b * limit);
  useEffect(() => {
    if (run) {
      const timer = setInterval(
        () => T((old) => Math.min(limit, old + limit / 150)),
        40,
      );
      return () => clearInterval(timer);
    }
  }, [run, limit]);
  useEffect(() => {
    if (t >= limit) play(false);
  }, [t, limit]);
  function reset() {
    play(false);
    T(0);
  }
  return (
    <div className="chase">
      <h3>先出发的蓝车，多久会被追上？</h3>
      <div className="track">
        {[a * (t + delay), b * t].map((x, i) => (
          <div key={i}>
            <span style={{ left: "calc(" + (x / length) * 90 + "% + 1%)" }}>
              {i ? "🏎️" : "🚙"}
            </span>
          </div>
        ))}
      </div>
      <div className="spread">
        <b>后车出发 {t.toFixed(1)} 秒</b>
        <b>距离差 {Math.abs(a * (delay + t) - b * t).toFixed(1)} 米</b>
      </div>
      {[a, b, delay].map((x, i) => (
        <label className="slider" key={i}>
          {["前车速度", "后车速度", "提前出发"][i]}
          <input
            type="range"
            min={1}
            max={20}
            value={x}
            onChange={(e) => {
              reset();
              [A, B, D][i](+e.target.value);
              guessTime("");
            }}
          />
          {x} {i === 2 ? "秒" : "米/秒"}
        </label>
      ))}
      <div className="actions">
        <input
          type="number"
          min="0"
          placeholder="预测追上用时（秒）"
          value={guess}
          onChange={(e) => guessTime(e.target.value)}
        />
        <button
          className="sun"
          onClick={() => {
            if (t === limit) T(0);
            play(!run);
          }}
        >
          {run ? "暂停" : t > 0 && t < limit ? "继续" : "发车"}
        </button>
        <button className="soft" onClick={reset}>
          重置
        </button>
      </div>
      <p>
        {b <= a
          ? "后车没有更快，无法追上前车。"
          : t >= meet
            ? (guess
                ? Math.abs(+guess - meet) < 0.06
                  ? "预测正确！"
                  : "再核对一下速度差。"
                : "") +
              "用时 " +
              a * delay +
              " ÷ (" +
              b +
              " − " +
              a +
              ") ≈ " +
              meet.toFixed(2) +
              " 秒，在 " +
              (b * meet).toFixed(1) +
              " 米处追上。"
            : "领先距离 = 前车速度 × 提前出发的时间。"}
      </p>
    </div>
  );
}
function Exam({
  qs,
  level,
  session,
  back,
}: {
  qs: Q[];
  level: string;
  session: Session;
  back: () => void;
}) {
  const { game, end } = session;
  const [i, I] = useState(0),
    [answer, pick] = useState(""),
    [good] = useState<Q[]>([]),
    [bad] = useState<Q[]>([]),
    [combo, C] = useState(0);
  const q = qs[i];
  const select = (v: string) => {
    if (answer) return;
    pick(v);
    const win = v === q.answer;
    (win ? good : bad).push(q);
    C(win ? combo + 1 : 0);
  };
  function next() {
    if (i + 1 < qs.length) {
      I(i + 1);
      pick("");
    } else
      end(
        good.length,
        qs.length,
        bad,
        good,
        good.length === qs.length ? "全对通关！" : level + " · 完成",
        level,
      );
  }
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (!answer && qs[i].choices[+e.key - 1])
        select(qs[i].choices[+e.key - 1]);
      else if (answer && e.key === " ") {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  });
  return (
    <div className="quiz">
      <div className="spread">
        <button onClick={back}>
          <ChevronLeft />
          {level}
        </button>
        <b>
          第 {i + 1} / {qs.length} 题 · ✓ {good.length}
        </b>
      </div>
      <div
        className={
          "progressPic " + (game.id === 24 && combo >= 3 ? "aurora" : "")
        }
        style={{ backgroundImage: "url(./" + game.id + ".webp)" }}
      >
        {game.id === 24 ? (
          <strong>
            {"⭐".repeat(good.length)}
            {combo >= 3 ? " 极光亮起！" : ""}
          </strong>
        ) : (
          <span style={{ left: (good.length / qs.length) * 87 + "%" }}>
            {game.id === 20 ? "🏎️" : "🦊"}
          </span>
        )}
      </div>
      <h2>{q.text}</h2>
      <div className="opts">
        {q.choices.map((v, j) => (
          <button
            key={j}
            disabled={!!answer}
            onClick={() => select(v)}
            className={
              answer
                ? q.answer === v
                  ? "right"
                  : v === answer
                    ? "incorrect"
                    : ""
                : ""
            }
          >
            <small>{j + 1}</small>
            {v}
          </button>
        ))}
      </div>
      {answer && (
        <>
          <p className={answer === q.answer ? "good" : "bad"}>
            {answer === q.answer ? "答对了！" : "正确答案是 " + q.answer + "。"}{" "}
            {q.note}
          </p>
          <button className="primary" onClick={next}>
            {i === qs.length - 1 ? "查看成绩" : "下一题"}
          </button>
        </>
      )}
    </div>
  );
}
function Menu({ session }: { session: Session }) {
  const { game, tools, grade } = session,
    { id } = game,
    { p, patch, editor } = tools;
  const [round, start] = useState<{ qs: Q[]; level: string } | null>(null),
    [tab, show] = useState(""),
    [labels, name] = useState(p.labels || subjects);
  const topics = id === 18 ? subjects : id === 20 ? travel : [game.tag!];
  function open(i: number) {
    const qs =
      id === 18
        ? generate(() => school(i))
        : id === 20
          ? generate(() => road(i))
          : id === 24
            ? deck(17, grade)
            : id === 37
              ? generate(() => {
                  const price = rand(120) + 10,
                    count = rand(5) + 1;
                  return num(
                    "一只风筝 " +
                      price / 10 +
                      " 元，买 " +
                      count +
                      " 只，付 100 元，找回多少元？",
                    (1000 - price * count) / 10,
                    "用 100 减去单价与数量的积。",
                  );
                })
              : sceneQs(id);
    start({ level: topics[i], qs });
  }
  if (round)
    return <Exam session={session} {...round} back={() => start(null)} />;
  const best = tools.profiles
    .flatMap((a) =>
      a.log.filter((r) => r.id === id).map((r) => ({ ...r, name: a.name })),
    )
    .sort((a, b) => b.score / b.total - a.score / a.total || b.score - a.score)
    .slice(0, 10);
  return (
    <>
      <div
        className={"arcMenu m" + id}
        style={{
          backgroundImage:
            "linear-gradient(#110e3840,#180f48aa),url(./" + id + ".webp)",
        }}
      >
        <h2>{game.title}</h2>
        <div className="topicGrid">
          {topics.map((t, i) => {
            const n = Math.max(
              0,
              ...p.log
                .filter((r) => r.id === id && r.level === t)
                .map((r) => r.score / r.total),
            );
            return (
              <button key={i} onClick={() => open(i)}>
                {topics.length === 1
                  ? "开始挑战"
                  : i + 1 + " · " + (id === 18 ? labels[i] : t)}
                {n > 0 && <small>{Math.round(n * 100)}%</small>}
              </button>
            );
          })}
        </div>
      </div>
      <div className="actions">
        {id === 20 && (
          <button
            className="primary"
            onClick={() => show(tab === "lab" ? "" : "lab")}
          >
            追车模拟
          </button>
        )}
        <button
          className="soft"
          onClick={() => show(tab === "rank" ? "" : "rank")}
        >
          <Trophy />
          排行榜
        </button>
        {id === 18 && (
          <button
            className="soft"
            onClick={() => show(tab === "edit" ? "" : "edit")}
          >
            <Settings2 />
            编辑菜单
          </button>
        )}
        {[18, 20, 24].includes(id) && (
          <button
            className="soft"
            onClick={() => show(tab === "packs" ? "" : "packs")}
          >
            <BookOpen />
            老师题库
          </button>
        )}
      </div>
      {tab === "rank" && (
        <div>
          <h3>本机成绩 · 按正确率排行</h3>
          {!best.length && <p>完成一次挑战后，就能在这里看到成绩。</p>}
          {best.map((r, i) => (
            <div className="line" key={i}>
              {i + 1}. {r.name} · {r.level}{" "}
              <b>
                {r.score}/{r.total}
              </b>
            </div>
          ))}
        </div>
      )}
      {tab === "edit" && (
        <div>
          {labels.map((n, i) => (
            <label className="line" key={i}>
              {subjects[i]}
              <input
                value={n}
                maxLength={14}
                onChange={(e) =>
                  name(labels.map((l, j) => (i === j ? e.target.value : l)))
                }
              />
            </label>
          ))}
          <div className="actions">
            <button
              className="primary"
              disabled={labels.some((n) => !n.trim())}
              onClick={() => {
                patch({ labels });
                show("");
              }}
            >
              保存名称
            </button>
            <button className="soft" onClick={() => name(subjects)}>
              恢复默认
            </button>
            <button
              className="soft"
              onClick={() => {
                if (confirm("只清除当前档案的数学嘉年华成绩？"))
                  patch({ log: p.log.filter((r) => r.id !== id) });
              }}
            >
              重置进度
            </button>
          </div>
        </div>
      )}
      {tab === "packs" && (
        <div>
          {p.packs.map((a, i) => (
            <button
              className="line"
              key={i}
              onClick={() => start({ qs: shuffle(a.qs), level: a.title })}
            >
              {a.title} · {a.qs.length} 题
            </button>
          ))}
          <button className="primary" onClick={editor}>
            打开题库编辑器
          </button>
        </div>
      )}
      {tab === "lab" && <Chase />}
      {!tab && (
        <p>
          {game.desc}
          {topics.length > 1 ? " 点击主题开始五题挑战。" : ""}
        </p>
      )}
    </>
  );
}
export function Academy(props: Session) {
  const id = props.game.id;
  if (id === 19 || id === 29) return <Pace {...props} />;
  if ([18, 20, 21, 23, 24, 26, 32, 33, 37].includes(id))
    return <Menu session={props} />;
  return <Lab {...props} />;
}
