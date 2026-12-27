import { useRef, useState, useEffect } from "react";
import type { Session, End } from "./Academy";
import { rand, shuffle, deck, today, type Q } from "./data.ts";
import { orderStory, project } from "./courses";
import { Download, Undo2, Trash2 } from "lucide-react";
const done = (end: End) => (
  <button className="primary" onClick={() => end(1, 1)}>
    完成实验
  </button>
);
function slider(
  text: string,
  n: number,
  set: (n: number) => void,
  max: number,
  unit: string,
  min = 1,
) {
  return (
    <label className="slider">
      {text}
      <input
        type="range"
        min={min}
        max={max}
        value={n}
        onChange={(e) => set(+e.target.value)}
      />
      {n}
      {unit}
    </label>
  );
}
function Gravity({ end }: Session) {
  const [mass, M] = useState(3),
    [height, H] = useState(6),
    [fraction, F] = useState(0),
    [fall, drop] = useState(false);
  useEffect(() => {
    if (!fall) return;
    const start = performance.now();
    const t = setInterval(() => {
      const distance = 4.9 * ((performance.now() - start) / 1000) ** 2;
      F(Math.min(1, distance / height));
      if (distance >= height) drop(false);
    }, 16);
    return () => clearInterval(t);
  }, [fall]);
  const total = mass * 9.8 * height;
  return (
    <>
      <div className="well">
        <span
          style={{
            bottom: (1 - fraction) * height * 6 + "%",
            fontSize: 29 + mass * 2,
          }}
        >
          🏀
        </span>
        <b>势能 {(total * (1 - fraction)).toFixed(1)} J</b>
        <b>动能 {(total * fraction).toFixed(1)} J</b>
        <progress value={1 - fraction} max="1" />
      </div>
      <p>忽略空气阻力，机械能保持 {total.toFixed(1)} 焦耳。取 g = 9.8 m/s²。</p>
      {slider(
        "质量",
        mass,
        (n) => {
          M(n);
          F(0);
          drop(false);
        },
        10,
        " kg",
      )}
      {slider(
        "高度",
        height,
        (n) => {
          H(n);
          F(0);
          drop(false);
        },
        12,
        " m",
      )}
      <div className="actions">
        <button
          disabled={fall}
          className="sun"
          onClick={() => {
            F(0);
            drop(true);
          }}
        >
          释放小球
        </button>
        {fraction === 1 && done(end)}
      </div>
    </>
  );
}
function Share({ end }: Session) {
  const [each] = useState(() => 2 + rand(4)),
    [piles, P] = useState(() => Array(3 + rand(2)).fill(0) as number[]);
  const total = piles.length * each,
    remain = total - piles.reduce((a, b) => a + b, 0);
  function add(i: number, k: number) {
    P(piles.map((x, j) => (i === j ? x + k : x)));
  }
  return (
    <>
      <h2>
        把 {total} 个苹果平均分给 {piles.length} 位朋友
      </h2>
      <p>还剩 {remain} 个。点小动物分苹果，点减号拿回。</p>
      <div className="actions">
        {piles.map((n, i) => (
          <div key={i}>
            <button
              disabled={!remain}
              className="animal"
              onClick={() => add(i, 1)}
            >
              {["🐰", "🐹", "🐼", "🐻"][i]}
              <b>{n}</b>
            </button>
            <button disabled={!n} className="soft" onClick={() => add(i, -1)}>
              −
            </button>
          </div>
        ))}
      </div>
      {remain === 0 &&
        (piles.every((n) => n === each) ? (
          <>
            <h3>
              {total} ÷ {piles.length} = {each}
            </h3>
            {done(end)}
          </>
        ) : (
          <p>还有朋友拿得多，试着重新分配。</p>
        ))}
    </>
  );
}
function Screws({ end }: Session) {
  const [bolts, set] = useState([3, 3, 3, 3]),
    [tip, tell] = useState("");
  const coords = [
    [12, 105, 6],
    [19, 160, -14],
    [8, 80, 17],
    [16, 128, -4],
  ];
  function take(i: number, j: number) {
    if (
      (i === 0 && (bolts[1] || bolts[2])) ||
      (i === 1 && j === 2 && bolts[3]) ||
      (i === 2 && j === 1 && bolts[3])
    ) {
      tell("下面的螺丝被压住了，先试试上层的木板。");
      return;
    }
    tell("");
    set(bolts.map((b, k) => (k === i ? b - j : b)));
  }
  return (
    <>
      <p>从上往下拆解，木板会从剩下的固定点垂下。</p>
      <div className="wood">
        {bolts.map((v, i) => (
          <div
            key={i}
            style={{
              left: coords[i][0] + "%",
              top: coords[i][1],
              background: ["#659bea", "#e99042", "#2bada0", "#db5067"][i],
              transformOrigin: v === 2 ? "right" : "left",
              transform: !v
                ? "translateY(400px)"
                : v === 3
                  ? "rotate(" + coords[i][2] + "deg)"
                  : "rotate(" + (v === 1 ? 51 : -51) + "deg)",
            }}
          >
            {[1, 2].map((j) => (
              <button
                key={j}
                aria-label={"第" + (i + 1) + "层螺丝" + j}
                style={{ visibility: v & j ? "visible" : "hidden" }}
                onClick={() => take(i, j)}
              >
                ✚
              </button>
            ))}
          </div>
        ))}
      </div>
      <p>{tip}</p>
      <div className="actions">
        <button
          className="soft"
          onClick={() => {
            set([3, 3, 3, 3]);
            tell("");
          }}
        >
          重新搭建
        </button>
        {bolts.every((x) => !x) && done(end)}
      </div>
    </>
  );
}
function Pairs({ tools, end, grade }: Session) {
  const [qs, set] = useState<Q[]>(() => deck(0, grade, 5)),
    [sel, S] = useState(-1),
    [hits, H] = useState<number[]>([]),
    [tip, T] = useState("");
  const [order, O] = useState(() => shuffle([0, 1, 2, 3, 4]));
  function reset(q: Q[]) {
    const a = q.slice(0, 6);
    set(a);
    H([]);
    S(-1);
    T("");
    O(shuffle(a.map((_, i) => i)));
  }
  return (
    <>
      <p>先点左侧题目，再点右侧正确答案。</p>
      <div className="pairs">
        {[qs.map((_, i) => i), order].map((list, j) => (
          <div key={j}>
            {list.map((i) => (
              <button
                key={i}
                className={
                  hits.includes(i)
                    ? "right"
                    : sel === i && !j
                      ? "primary"
                      : "soft"
                }
                disabled={hits.includes(i)}
                onClick={() => {
                  if (!j) {
                    S(i);
                    T("");
                    return;
                  }
                  if (sel === -1) return T("请先选题目");
                  if (qs[sel].answer !== qs[i].answer) return T("再试一次");
                  H([...hits, sel]);
                  S(-1);
                  T("配对成功！");
                }}
              >
                {j ? qs[i].answer : qs[i].text}
              </button>
            ))}
          </div>
        ))}
      </div>
      <p>{tip}</p>
      <div className="actions">
        <button className="soft" onClick={() => reset(deck(0, grade, 5))}>
          换题
        </button>
        {tools.p.packs.map((a, i) => (
          <button className="soft" key={i} onClick={() => reset(a.qs)}>
            {a.title}
          </button>
        ))}
        <button className="soft" onClick={tools.editor}>
          自建题库
        </button>
        {hits.length === qs.length && (
          <button
            className="sun"
            onClick={() => end(qs.length, qs.length, [], qs)}
          >
            查看成绩
          </button>
        )}
      </div>
    </>
  );
}
function Shape({ end }: Session) {
  const [angle, set] = useState(90),
    [base, B] = useState(8);
  const x = 100 * Math.cos((angle * Math.PI) / 180),
    h = 100 * Math.sin((angle * Math.PI) / 180);
  return (
    <>
      <svg className="geometry" viewBox="0 0 420 210">
        <path
          d={
            "M110 165h" +
            20 * base +
            "l" +
            x +
            " " +
            -h +
            "h-" +
            20 * base +
            "Z"
          }
          fill="#54cafa88"
          stroke="#167de7"
          strokeWidth="3"
        />
        <path
          d={"M" + (110 + x) + " 165v-" + h}
          stroke="#df5b52"
          strokeDasharray="5,4"
          strokeWidth="2"
        />
        <text x="110" y="190">
          底 {base} cm
        </text>
        <text x="15" y="30">
          高 {(h / 20).toFixed(2)} cm
        </text>
      </svg>
      {slider("内角", angle, set, 150, "°", 30)}
      {slider("底边", base, B, 10, " cm", 3)}
      <p>
        侧边始终为 5 cm，周长始终为 {2 * (base + 5)} cm。当前面积约为{" "}
        {((base * h) / 20).toFixed(2)} cm²。
      </p>
      {angle !== 90 && done(end)}
    </>
  );
}
function Blocks({ end }: Session) {
  const [target, goal] = useState([1, 2, 0, 0, 3, 1, 2, 0, 1]),
    [a, set] = useState(Array(9).fill(0) as number[]),
    [turn, rotate] = useState(0);
  const view = project(target),
    win = project(a).join() === view.join();
  const order = Array.from({ length: 9 }, (_, i) => i);
  for (let j = 0; j < turn; j++)
    order.splice(0, 9, ...[6, 3, 0, 7, 4, 1, 8, 5, 2].map((i) => order[i]));
  return (
    <>
      <p>
        点格子叠一块，叠到 3
        块再点清空。按正面从左到右、左面从后到前的最高层数还原。
      </p>
      <div className="actions">
        <b>正面 {view.slice(0, 3).join(" · ")}</b>
        <b>左面 {view.slice(3, 6).join(" · ")}</b>
        <b>俯视</b>
        <div className="miniGrid">
          {view.slice(6).map((v, i) => (
            <i key={i} style={{ background: v ? "#326cdc" : "#ccc" }} />
          ))}
        </div>
      </div>
      <svg viewBox="0 0 320 200" style={{ maxHeight: 180, width: "100%" }}>
        {order.map((k, i) => {
          const x = 160 + ((i % 3) - Math.floor(i / 3)) * 40,
            y = 85 + ((i % 3) + Math.floor(i / 3)) * 20;
          return (
            <g key={i} transform={"translate(" + x + " " + y + ")"}>
              <path d="M0 -20L40 0L0 20L-40 0Z" fill="#d1e3ed" stroke="white" />
              {Array.from({ length: a[k] }, (_, n) => (
                <g
                  key={n}
                  transform={"translate(0 " + -25 * n + ")"}
                  stroke="white"
                >
                  <path d="M-40 0L0 20V-5L-40 -25Z" fill="#2477df" />
                  <path d="M40 0L0 20V-5L40 -25Z" fill="#2ab4ec" />
                  <path d="M0 -45L40 -25L0 -5L-40 -25Z" fill="#8be6ff" />
                </g>
              ))}
            </g>
          );
        })}
      </svg>
      <div className="buildGrid">
        {a.map((v, i) => (
          <button
            className="soft"
            key={i}
            onClick={() => set(a.map((n, j) => (j === i ? (n + 1) % 4 : n)))}
          >
            {v}
          </button>
        ))}
      </div>
      <div className="actions">
        <button className="soft" onClick={() => rotate((turn + 1) % 4)}>
          旋转模型
        </button>
        <button className="soft" onClick={() => set(Array(9).fill(0))}>
          清空
        </button>
        <button
          className="soft"
          disabled={!a.some(Boolean)}
          onClick={() => {
            goal(a);
            set(Array(9).fill(0));
          }}
        >
          用当前造型出题
        </button>
        {win && done(end)}
      </div>
    </>
  );
}
function Weigh({ end }: Session) {
  const [mass] = useState(() => 1200 + rand(12) * 100),
    [step, next] = useState(0),
    [stones, put] = useState<number[]>([]);
  const weight = stones.reduce((s, n) => s + n, 0);
  return (
    <>
      <h3>
        {
          [
            "大象上船，观察船身下沉",
            "把水面的位置标在船上",
            "装石头，直到标记和水面重合",
          ][step]
        }
      </h3>
      <div className="river">
        <div
          style={{
            bottom: 97 - Math.min(95, (step === 1 ? mass : weight) / 32),
          }}
        >
          <strong>
            {step === 1
              ? "🐘"
              : step === 2
                ? "🪨".repeat(Math.min(6, stones.length))
                : ""}
          </strong>
          <div className="boat">
            {step === 2 && <i style={{ top: mass / 32 }} />}
          </div>
        </div>
      </div>
      {step < 2 ? (
        <button className="primary" onClick={() => next(step + 1)}>
          {step ? "画线并牵象下船" : "牵大象上船"}
        </button>
      ) : (
        <>
          <p>
            石头共 {weight} 千克 ·{" "}
            {weight < mass
              ? "继续装石头"
              : weight > mass
                ? "装多了，取下一块"
                : "水位正好，大象与石头一样重！"}
          </p>
          <div className="actions">
            {[100, 300, 500].map((n) => (
              <button
                key={n}
                disabled={weight >= mass}
                className="soft"
                onClick={() => put([...stones, n])}
              >
                +{n} kg
              </button>
            ))}
            <button className="soft" onClick={() => put(stones.slice(0, -1))}>
              撤销
            </button>
            {weight === mass && done(end)}
          </div>
        </>
      )}
    </>
  );
}
function Poem({ end }: Session) {
  const lines = ["春眠不觉晓", "处处闻啼鸟", "夜来风雨声", "花落知多少"];
  const [seen, S] = useState<number[]>([]),
    [hide, H] = useState(false);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  return (
    <>
      <div className="yard">
        {["🌅", "🐦", "🌧️", "🌸"].map((n, i) => (
          <button
            key={n}
            style={{
              left: [7, 64, 34, 75][i] + "%",
              top: [32, 12, 52, 68][i] + "%",
            }}
            className={seen.includes(i) ? "found" : ""}
            onClick={() => {
              if (!seen.includes(i)) S([...seen, i]);
            }}
          >
            {n}
          </button>
        ))}
      </div>
      <p>
        {lines
          .map((l, i) => (seen.includes(i) && !hide ? l : "□□□□□"))
          .join("，")}
      </p>
      <div className="actions">
        <button className="soft" onClick={() => H(!hide)}>
          {hide ? "显示诗句" : "看图背诗"}
        </button>
        {"speechSynthesis" in window && (
          <button
            className="soft"
            onClick={() => {
              const u = new SpeechSynthesisUtterance(lines.join("，"));
              u.lang = "zh-CN";
              u.rate = 0.8;
              speechSynthesis.cancel();
              speechSynthesis.speak(u);
            }}
          >
            听朗读
          </button>
        )}
        {seen.length === 4 && done(end)}
      </div>
    </>
  );
}
function Bridge({ end }: Session) {
  const [{ story, choices }] = useState(orderStory),
    [n, N] = useState(0),
    [hint, H] = useState("");
  return (
    <>
      <div className="bridge">{"🐦".repeat(n)}</div>
      <p>按故事发展顺序，点选下一幕。{n} / 6</p>
      <div className="opts">
        {choices.map((c) => (
          <button
            className={story.indexOf(c) < n ? "right" : ""}
            key={c}
            disabled={story.indexOf(c) < n}
            onClick={() => {
              if (story[n] === c) {
                N(n + 1);
                H("");
              } else H("想想这一幕之前还发生过什么？");
            }}
          >
            {c}
          </button>
        ))}
      </div>
      <p>{hint}</p>
      <p>{story.slice(0, n).join(" → ")}</p>
      {n === 6 ? (
        done(end)
      ) : (
        <button className="soft" onClick={() => H("提示　" + story[n])}>
          提示
        </button>
      )}
    </>
  );
}
function Write({ end }: Session) {
  const [parts, set] = useState(["", "", ""]),
    [review, show] = useState(false),
    [checks, check] = useState([false, false, false]);
  return (
    <>
      <h3>什么让生活更美好？</h3>
      {[
        "这件事发生在哪里？",
        "你做了什么？听到了什么？",
        "这件事如何改变了你的心情？",
      ].map((txt, i) => (
        <textarea
          key={i}
          placeholder={txt}
          value={parts[i]}
          maxLength={1200}
          onChange={(e) => {
            set(parts.map((v, k) => (i === k ? e.target.value : v)));
            show(false);
          }}
        />
      ))}
      <div className="actions">
        <button
          className="primary"
          disabled={parts.some((x) => !x.trim())}
          onClick={() => show(true)}
        >
          预览与修改
        </button>
      </div>
      {review && (
        <>
          <pre>{parts.join("\n")}</pre>
          {["时间地点清楚", "细节具体", "写出了感受"].map((s, i) => (
            <label key={i}>
              <input
                type="checkbox"
                checked={checks[i]}
                onChange={() => check(checks.map((x, j) => (i === j ? !x : x)))}
              />
              {s}
            </label>
          ))}
          <div className="actions">
            <a
              className="soft"
              download="生活里的小确幸.txt"
              href={
                "data:text/plain;charset=utf-8," +
                encodeURIComponent(parts.join("\n"))
              }
            >
              下载作文
            </a>
            {checks.every(Boolean) && (
              <button className="primary" onClick={() => end(3, 3)}>
                完成修改
              </button>
            )}
          </div>
        </>
      )}
    </>
  );
}
function Sand({ end, tools, game }: Session) {
  const weather = game.id === 40;
  const [sky, set] = useState(0),
    [item, pick] = useState(0),
    [marks, M] = useState<number[][]>([]),
    [top, T] = useState(false);
  const can = useRef<HTMLCanvasElement>(null),
    [note, N] = useState("");
  const objects = weather
    ? ["☀️", "🌈", "🌧️", "🌫️", "🌩️", "❄️"]
    : ["🌲", "🌊", "🏔️", "🏠", "🐇", "🌼", "🦆", "🏰", "🌴", "🪨"];
  const records = tools.p.journal || [];
  useEffect(() => {
    const c = can.current!.getContext("2d")!;
    c.fillStyle = ["#a8e7ff", "#ffbc91", "#25245e"][sky];
    c.fillRect(0, 0, 760, 410);
    c.textAlign = "center";
    if (weather) {
      c.fillStyle = "#ffffffaa";
      c.beginPath();
      c.roundRect(270, 65, 220, 240, 64);
      c.fill();
      c.fillStyle = "#a26d41";
      c.fillRect(318, 40, 124, 27);
      c.font = '112px "Segoe UI Emoji",sans-serif';
      c.fillText(objects[item], 380, 225);
      c.fillStyle = sky === 2 ? "white" : "#25334c";
      c.font = "24px sans-serif";
      c.fillText(note || "今天的心情", 380, 356, 710);
    } else {
      c.fillStyle = sky === 2 ? "#98839c" : "#ffda90";
      c.fillRect(0, top ? 0 : 90, 760, 410);
      for (const [x, y, i] of marks) {
        c.font = (top ? 54 : 32 + y / 6) + 'px "Segoe UI Emoji",sans-serif';
        c.fillText(objects[i], x, y + 22);
      }
    }
  }, [marks, sky, item, note, top]);
  return (
    <>
      <p>
        {weather
          ? "选一个天气符号，记录今天的感受。记录保存在本机档案中。"
          : "选择一个物件，再点画布放置。"}
      </p>
      <canvas
        className="sand"
        ref={can}
        width={760}
        height={410}
        onPointerDown={(e) => {
          if (weather) return;
          const r = e.currentTarget.getBoundingClientRect();
          M([
            ...marks,
            [
              ((e.clientX - r.left) * 760) / r.width,
              ((e.clientY - r.top) * 410) / r.height,
              item,
            ],
          ]);
        }}
      />
      <div className="actions">
        {objects.map((v, i) => (
          <button
            key={i}
            onClick={() => pick(i)}
            className={i === item ? "primary" : "soft"}
          >
            {v}
          </button>
        ))}
      </div>
      {weather && (
        <input
          value={note}
          onChange={(e) => N(e.target.value)}
          placeholder="给今天留一句话（选填）"
          maxLength={38}
        />
      )}
      <div className="actions">
        <button className="soft" onClick={() => set((sky + 1) % 3)}>
          {["午后", "黄昏", "夜晚"][sky]} · 切换
        </button>
        {!weather && (
          <>
            <button className="soft" onClick={() => T(!top)}>
              {top ? "切回远景" : "俯视"}
            </button>
            <button className="soft" onClick={() => M(marks.slice(0, -1))}>
              <Undo2 />
              撤销
            </button>
          </>
        )}
        <button
          className="primary"
          disabled={!weather && !marks.length}
          onClick={() => {
            const a = document.createElement("a");
            a.download = game.title + ".png";
            a.href = can.current!.toDataURL();
            a.click();
            if (!weather) end(1, 1);
          }}
        >
          <Download />
          保存图片
        </button>
        {weather && (
          <button
            className="sun"
            onClick={() => {
              tools.patch({
                journal: [
                  today() + " " + objects[item] + " " + note,
                  ...records,
                ].slice(0, 90),
              });
              end(1, 1, [], [], "心情已保存");
            }}
          >
            放入心情架
          </button>
        )}
      </div>
      {weather &&
        records.map((v, i) => (
          <div key={i} className="line">
            {v}
            <button
              aria-label="删除心情"
              onClick={() =>
                tools.patch({ journal: records.filter((_, j) => i !== j) })
              }
            >
              <Trash2 />
            </button>
          </div>
        ))}
    </>
  );
}
function Balloons({ end }: Session) {
  const [left, L] = useState(30),
    [running, start] = useState(false),
    [score, S] = useState(0),
    [chain, C] = useState(0),
    [set, newSet] = useState(0),
    [removed, pop] = useState<number[]>([]);
  const round = left > 20 ? 0 : left > 10 ? 1 : 2;
  const [items, fill] = useState<string[]>([]);
  useEffect(() => {
    pop([]);
    fill(
      round === 1
        ? shuffle([
            "an",
            "ang",
            "in",
            "ing",
            "en",
            "eng",
            "ong",
            "un",
            "ang",
            "ong",
            "en",
            "in",
          ])
        : shuffle(
            Array.from({ length: 12 }, (_, i) => String(i + set * 12 + 1)),
          ),
    );
  }, [round, set]);
  useEffect(() => {
    if (running) {
      const at = Date.now();
      const timer = setInterval(
        () => L(Math.max(0, 30 - Math.floor((Date.now() - at) / 1000))),
        100,
      );
      return () => clearInterval(timer);
    }
  }, [running]);
  useEffect(() => {
    if (!left) end(score, Math.max(1, score), [], [], score + " 分 · 挑战完成");
  }, [left]);
  const hit = (v: string) =>
    round === 1 ? v.endsWith("ng") : +v % (round === 0 ? 2 : 3) === 0;
  return running ? (
    <>
      <div className="spread">
        <b>{left} 秒</b>
        <b>
          {score} 分 · {chain} 连击
        </b>
      </div>
      <h2>找出{["偶数", "后鼻音韵母", " 3 的倍数"][round]}</h2>
      <div className="balloons">
        {items.map((v, j) => (
          <button
            key={j}
            style={{ visibility: removed.includes(j) ? "hidden" : "visible" }}
            onClick={() => {
              const yes = hit(v);
              C(yes ? chain + 1 : 0);
              S(Math.max(0, score + (yes ? 5 + Math.min(chain, 5) : -5)));
              const next = [...removed, j];
              pop(next);
              if (!items.some((x, i) => hit(x) && !next.includes(i)))
                newSet(set + 1);
            }}
          >
            {v}
          </button>
        ))}
      </div>
    </>
  ) : (
    <>
      <img className="story" src="./41.webp" />
      <h2>30 秒气球快闪</h2>
      <p>
        每 10 秒换目标，依次找偶数、后鼻音韵母和 3 的倍数。连对加分，点错扣 5
        分。
      </p>
      <button className="sun" onClick={() => start(true)}>
        开始计时
      </button>
    </>
  );
}
const labs: Record<number, React.ComponentType<Session>> = {
  22: Gravity,
  25: Share,
  27: Screws,
  28: Pairs,
  30: Shape,
  31: Blocks,
  34: Weigh,
  35: Poem,
  36: Bridge,
  38: Write,
  39: Sand,
  40: Sand,
  41: Balloons,
};
export function Lab(props: Session) {
  const Component = labs[props.game.id];
  return <Component {...props} />;
}
