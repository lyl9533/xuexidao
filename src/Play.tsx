import { Academy, type Tools } from "./Academy";
import { useEffect, useRef, useState } from "react";
import {
  ChevronRight,
  Mic,
  RotateCcw,
  Volume2,
  VolumeX,
  RotateCw,
  Download,
  Trophy,
  Maximize,
  Minimize,
  X,
} from "lucide-react";
import {
  type Q,
  type Game,
  type Result,
  deck,
  words,
  shuffle,
  rand,
  poems,
  today,
} from "./data.ts";

type End = (
  score: number,
  total: number,
  bad?: Q[],
  ok?: Q[],
  message?: string,
  level?: string,
) => void;
type Setup = { game: Game; grade: number; duel: boolean; qs?: Q[] };
export type { Setup };
let audio: AudioContext | undefined;
let muted = false;
function tone(n: number, delay = 0) {
  if (muted) return;
  try {
    audio ??= new AudioContext();
    void audio.resume();
    const node = audio.createOscillator(),
      gain = audio.createGain(),
      t = audio.currentTime + delay;
    node.frequency.value = [262, 294, 330, 349, 392, 440, 494, 524][n];
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
    node.connect(gain).connect(audio.destination);
    node.start(t);
    node.stop(t + 0.38);
  } catch {}
}
export default function Play({
  setup,
  onClose,
  save,
  tools,
}: {
  setup: Setup;
  onClose: () => void;
  tools: Tools;
  save: (r: Result, bad: Q[], ok: Q[]) => void;
}) {
  const { game, grade, duel } = setup;
  const [result, set] = useState<{
    score: number;
    total: number;
    bad: Q[];
    message: string;
  } | null>(null);
  const [full, toggle] = useState(false);
  const [silent, mute] = useState(muted);
  const [wide, rotate] = useState(false);
  const box = useRef<HTMLDivElement>(null),
    done = useRef(false);
  const end: End = (score, total, bad = [], ok = [], message = "", level) => {
    if (done.current) return;
    done.current = true;
    set({ score, total, bad, message });
    save(
      {
        id: game.id,
        title: game.title,
        score,
        total,
        date: today(),
        grade,
        level,
      },
      bad,
      ok,
    );
    tone(2);
    tone(4, 0.15);
    tone(7, 0.3);
  };
  useEffect(() => {
    const sync = () => toggle(!!document.fullscreenElement);
    function shortcut(e: KeyboardEvent) {
      if (
        game.id === 19 &&
        e.key.toLowerCase() === "f" &&
        !e.ctrlKey &&
        !e.metaKey &&
        !(e.target instanceof HTMLInputElement)
      )
        box.current
          ?.querySelector<HTMLButtonElement>('button[title="切换全屏"]')
          ?.click();
    }
    window.addEventListener("keydown", shortcut);
    document.addEventListener("fullscreenchange", sync);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      window.removeEventListener("keydown", shortcut);
    };
  }, [game.id]);
  return (
    <div
      className={
        "play " +
        (game.mode === "experience" ? "academy " : "") +
        (full ? "full" : "") +
        (wide ? " widePlay" : "")
      }
      ref={box}
    >
      <div className="playbar">
        <b>{game.title}</b>
        <span className="grow" />
        {game.mode === "experience" && (
          <>
            <button
              title="游戏音效"
              aria-pressed={!silent}
              onClick={() => {
                muted = !silent;
                mute(muted);
                if (!muted) tone(5);
              }}
            >
              {silent ? <VolumeX /> : <Volume2 />}
            </button>
            {game.id !== 39 && (
              <button
                className="rotatePlay"
                title="切换横屏"
                aria-pressed={wide}
                onClick={() => rotate(!wide)}
              >
                <RotateCw />
              </button>
            )}
          </>
        )}
        <button
          title="切换全屏"
          onClick={async () => {
            if (document.fullscreenElement) await document.exitFullscreen();
            else if (full) toggle(false);
            else
              try {
                await box.current!.requestFullscreen();
              } catch {
                toggle(true);
              }
          }}
        >
          {full ? <Minimize /> : <Maximize />}
        </button>
        <button aria-label="关闭游戏" onClick={onClose}>
          <X />
        </button>
      </div>
      <div className="stage">
        {result ? (
          <div className="result">
            <Trophy size={66} color="#ff9c0a" fill="#ffe27c" />
            <h2>
              {result.message ||
                (game.id === -1 && result.score >= 8
                  ? "成功升旗！"
                  : "挑战完成！")}
            </h2>
            {game.mode !== "speed" && game.id !== 41 && (
              <h1>
                {result.score} <small>/ {result.total}</small>
              </h1>
            )}
            <p>
              今日已签到 · 成绩已保存
              {result.bad.length > 0 ? " · 已收录错题" : ""}
            </p>
            {result.bad.map((q, i) => (
              <p key={i} className="line">
                {q.text} <b>{q.answer}</b>
              </p>
            ))}
            <div className="actions">
              <button className="soft" onClick={onClose}>
                返回
              </button>
              <button
                className="primary"
                onClick={() => {
                  done.current = false;
                  set(null);
                }}
              >
                <RotateCcw />
                再玩一次
              </button>
            </div>
          </div>
        ) : game.mode === "experience" ? (
          <Academy game={game} grade={grade} end={end} tools={tools} />
        ) : game.mode === "memory" ? (
          <Memory end={end} />
        ) : game.mode === "music" ? (
          <Music end={end} />
        ) : game.mode === "speed" ? (
          <Speed end={end} />
        ) : game.mode === "read" ? (
          <Read end={end} />
        ) : game.mode === "draw" ? (
          <Draw end={end} />
        ) : (
          <Quiz setup={setup} end={end} />
        )}
      </div>
    </div>
  );
}
function Quiz({ setup, end }: { setup: Setup; end: End }) {
  const { game, grade, duel } = setup;
  const [qs] = useState(() => setup.qs || deck(game.id, grade));
  const [i, idx] = useState(0),
    [answer, choose] = useState(""),
    [who, player] = useState(0);
  const [scores] = useState([0, 0]),
    [bad] = useState<Q[]>([]),
    [ok] = useState<Q[]>([]);
  const [letters, spell] = useState<number[]>([]);
  const q = qs[i],
    isSpell = game.mode === "spell",
    story = game.mode === "story";
  const [arr, sort] = useState(() => shuffle([...qs[0].answer]));
  const pick = (a: string, side = 0) => {
    if (answer) return;
    choose(a);
    player(side);
    if (q.answer === a) {
      scores[side]++;
      ok.push(q);
      tone(4);
    } else {
      bad.push(q);
      tone(0);
    }
  };
  const next = () => {
    if (i + 1 === qs.length) {
      end(
        ok.length,
        qs.length,
        bad,
        ok,
        duel
          ? "蓝队 " +
              scores[0] +
              " ∶ " +
              scores[1] +
              " 橙队 · " +
              (scores[0] === scores[1]
                ? "平手！"
                : (scores[0] > scores[1] ? "蓝" : "橙") + "队获胜！")
          : story
            ? "信件已送达！"
            : "",
      );
      return;
    }
    idx(i + 1);
    choose("");
    spell([]);
    sort(shuffle([...qs[i + 1].answer]));
  };
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.key.toLowerCase();
      if (answer && k === " ") {
        e.preventDefault();
        next();
      } else if (!answer && !isSpell) {
        const j = (duel ? "asdfjkl;" : "1234").indexOf(k);
        if (j >= 0 && q.choices[j % 4]) pick(q.choices[j % 4], j > 3 ? 1 : 0);
      }
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  });
  function options(side: number) {
    return (
      <div className={"opts side" + side}>
        {q.choices.map((v, j) => (
          <button
            key={j}
            disabled={!!answer}
            className={
              answer
                ? v === q.answer
                  ? "right"
                  : v === answer && side === who
                    ? "incorrect"
                    : ""
                : ""
            }
            onClick={() => pick(v, side)}
          >
            <small>{(duel ? (side ? "JKL;" : "ASDF") : "1234")[j]}</small>
            {v}
          </button>
        ))}
      </div>
    );
  }
  const typed = letters.map((j) => arr[j]).join("");
  return (
    <div className="quiz">
      <div className="spread">
        <b>
          {story ? "故事 · 第 " + (i + 1) + " 幕" : i + 1 + " / " + qs.length}
        </b>
        <span>
          {duel
            ? "蓝队 " + scores[0] + " ∶ " + scores[1] + " 橙队"
            : "答对 " + ok.length + " 题"}
        </span>
      </div>
      <progress max={qs.length} value={i + 1} />
      {story && <img src="./8.webp" className="story" />}
      <h2>{q.text}</h2>
      {duel ? (
        <>
          <p>两队同时选答案，先按先答</p>
          <div className="teams">
            {options(0)}
            {options(1)}
          </div>
        </>
      ) : isSpell ? (
        <>
          <div className="actions">
            <button
              className="soft"
              onClick={() => {
                if ("speechSynthesis" in window) {
                  const u = new SpeechSynthesisUtterance(q.answer);
                  u.lang = "en-US";
                  speechSynthesis.speak(u);
                }
              }}
            >
              <Volume2 />
              听发音
            </button>
            <b>{typed.padEnd(arr.length, "_").split("").join(" ")}</b>
          </div>
          <div className="actions">
            {arr.map((c, j) => (
              <button
                key={j}
                disabled={letters.includes(j) || !!answer}
                className="soft"
                onClick={() => {
                  spell([...letters, j]);
                  if (typed.length + 1 === arr.length) pick(typed + c);
                }}
              >
                {c}
              </button>
            ))}
            <button
              className="soft"
              disabled={!!answer}
              onClick={() => spell(letters.slice(0, -1))}
            >
              撤销
            </button>
          </div>
        </>
      ) : (
        options(0)
      )}
      {answer && (
        <>
          <p className={answer === q.answer ? "good" : "bad"}>
            {duel ? (who ? "橙队" : "蓝队") : ""}
            {answer === q.answer ? "答对啦！" : "正确答案是 " + q.answer}{" "}
            {q.note}
          </p>
          <button className="primary" onClick={next}>
            {i === qs.length - 1 ? "查看成绩" : "下一题"}
            <ChevronRight />
          </button>
        </>
      )}
    </div>
  );
}
function Memory({ end }: { end: End }) {
  const [tiles] = useState(() =>
    shuffle(
      shuffle(words)
        .slice(0, 6)
        .flatMap((pair, n) => pair.map((word) => ({ word, n }))),
    ),
  );
  const [open, set] = useState<number[]>([]),
    [matches, match] = useState<number[]>([]),
    [tries, count] = useState(0);
  useEffect(() => {
    if (open.length !== 2) return;
    const [a, b] = open,
      hit = tiles[a].n === tiles[b].n;
    const timer = setTimeout(
      () => {
        count(tries + 1);
        set([]);
        if (hit) {
          tone(5);
          match([...matches, a, b]);
          if (matches.length === 10)
            end(
              6,
              tries + 1,
              [],
              [],
              "完成配对 · 共翻了 " + (tries + 1) + " 组",
            );
        }
      },
      hit ? 350 : 1100,
    );
    return () => clearTimeout(timer);
  }, [open]);
  return (
    <>
      <h2>找到 6 对中英文搭档</h2>
      <p>
        已配对 {matches.length / 2} 组 · 尝试 {tries} 次
      </p>
      <div className="memory">
        {tiles.map((t, j) => (
          <button
            key={j}
            className={
              matches.includes(j) ? "right" : open.includes(j) ? "flipped" : ""
            }
            disabled={
              matches.includes(j) || open.includes(j) || open.length === 2
            }
            onClick={() => set([...open, j])}
          >
            {open.includes(j) || matches.includes(j) ? t.word : "?"}
          </button>
        ))}
      </div>
    </>
  );
}
function Speed({ end }: { end: End }) {
  const [left, tick] = useState(30),
    [score, add] = useState(0),
    [streak, chain] = useState(0);
  const [items, fill] = useState(() =>
    shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]),
  );
  const start = useRef(Date.now()),
    round = left > 20 ? 0 : left > 10 ? 1 : 2;
  useEffect(() => {
    const t = setInterval(
      () =>
        tick(Math.max(0, 30 - Math.floor((Date.now() - start.current) / 1000))),
      200,
    );
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (!left) end(score, Math.max(1, score), [], [], score + " 分 · 计时结束");
  }, [left]);
  function pop(i: number) {
    const x = items[i],
      hit = round === 0 ? x % 2 === 1 : round === 1 ? x % 4 === 0 : x % 3 === 0;
    tone(hit ? 5 : 0);
    chain(hit ? streak + 1 : 0);
    add(Math.max(0, score + (hit ? 5 + Math.min(streak, 5) : -5)));
    const next = items.map((v, j) => (j === i ? rand(30) + 1 : v));
    if (
      !next.some((v) => (round === 0 ? v % 2 : v % (round === 1 ? 4 : 3) === 0))
    )
      next[i] = [7, 16, 18][round];
    fill(next);
  }
  useEffect(() => {
    fill(shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]));
  }, [round]);
  return (
    <>
      <div className="spread">
        <b>还剩 {left} 秒</b>
        <b>
          {score} 分 · {streak} 连击
        </b>
      </div>
      <h2>点中所有{["奇数", " 4 的倍数", " 3 的倍数"][round]}</h2>
      <p>每 10 秒换一次规则，点错扣 5 分</p>
      <div className="balloons">
        {items.map((v, i) => (
          <button key={i} onClick={() => pop(i)}>
            {v}
          </button>
        ))}
      </div>
    </>
  );
}
function Music({ end }: { end: End }) {
  const [seq, set] = useState([rand(5), rand(5)]),
    [pos, next] = useState(0),
    [flash, light] = useState(-1),
    [busy, lock] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  function play() {
    next(0);
    lock(true);
    seq.forEach((v, i) => {
      tone(v, i * 0.6);
      timers.current.push(
        window.setTimeout(() => light(v), i * 600),
        window.setTimeout(() => light(-1), i * 600 + 420),
      );
    });
    timers.current.push(window.setTimeout(() => lock(false), seq.length * 600));
  }
  return (
    <>
      <h2>第 {seq.length - 1} 关 · 听音模仿</h2>
      <p>
        先播放，再依次按下 {seq.length} 个琴键。已跟弹 {pos} 个
      </p>
      <button className="primary" onClick={play} disabled={busy}>
        <Volume2 />
        播放旋律
      </button>
      <div className="keys">
        {["Do", "Re", "Mi", "Fa", "Sol"].map((n, j) => (
          <button
            key={j}
            disabled={busy}
            className={flash === j ? "lit" : ""}
            onClick={() => {
              tone(j);
              if (seq[pos] !== j)
                end(seq.length - 2, 5, [], [], "再听一次，试着记住顺序");
              else if (pos + 1 === seq.length) {
                if (seq.length === 6) end(5, 5);
                else {
                  set([...seq, rand(5)]);
                  next(0);
                }
              } else next(pos + 1);
            }}
          >
            {n}
          </button>
        ))}
      </div>
    </>
  );
}
function Read({ end }: { end: End }) {
  const [lines] = useState(() => shuffle(poems).slice(0, 5));
  const [starting, wait] = useState(false),
    [active, listen] = useState(false),
    [notice, msg] = useState("只检测音量，不保存录音，也不评判发音。");
  const [step, set] = useState(0);
  const stopped = useRef(false),
    cleanup = useRef(() => {});
  useEffect(
    () => () => {
      stopped.current = true;
      cleanup.current();
    },
    [],
  );
  async function go() {
    wait(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const stop = () => stream.getTracks().forEach((t) => t.stop());
      cleanup.current = stop;
      if (stopped.current) {
        stop();
        return;
      }
      const ctx = new AudioContext(),
        meter = ctx.createAnalyser(),
        buf = new Uint8Array(1024);
      ctx.createMediaStreamSource(stream).connect(meter);
      listen(true);
      msg("大声朗读，持续发声约 3 秒就能点亮一颗星。");
      const timer = setInterval(() => {
        meter.getByteTimeDomainData(buf);
        if (buf.some((x) => Math.abs(x - 128) > 9)) set((x) => x + 1);
      }, 120);
      cleanup.current = () => {
        stop();
        clearInterval(timer);
        if (ctx.state !== "closed") void ctx.close();
      };
    } catch {
      wait(false);
      cleanup.current();
      msg("麦克风不可用，可以读完一句后手动打卡。");
    }
  }
  useEffect(() => {
    if (step >= 125) {
      cleanup.current();
      end(5, 5, [], [], "朗读完成！");
    }
  }, [step]);
  return (
    <>
      <h2>{lines[Math.min(4, Math.floor(step / 25))].join("，")}。</h2>
      <p>{notice}</p>
      <progress value={step} max="125" />
      <p>{Math.floor(step / 25)} / 5</p>
      <div className="actions">
        {!active && (
          <>
            <button className="primary" disabled={starting} onClick={go}>
              <Mic />
              开启麦克风
            </button>
            <button
              className="soft"
              disabled={starting}
              onClick={() => set(step + 25)}
            >
              已读完一句
            </button>
          </>
        )}
      </div>
    </>
  );
}
function Draw({ end }: { end: End }) {
  const board = useRef<HTMLCanvasElement>(null),
    [color, set] = useState("#ff6578"),
    [drawn, mark] = useState(false);
  const last = useRef<number[] | null>(null);
  function paint(e: React.PointerEvent<HTMLCanvasElement>) {
    const el = e.currentTarget,
      r = el.getBoundingClientRect(),
      c = el.getContext("2d")!;
    const x = ((e.clientX - r.left) * 800) / r.width - 400,
      y = ((e.clientY - r.top) * 800) / r.height - 400;
    const [a, b] = last.current || [x, y];
    last.current = [x, y];
    mark(true);
    c.save();
    c.translate(400, 400);
    c.strokeStyle = color;
    c.lineCap = "round";
    c.lineWidth = 9;
    for (let i = 0; i < 8; i++) {
      c.rotate(Math.PI / 4);
      c.beginPath();
      c.moveTo(a, b);
      c.lineTo(x, y);
      c.stroke();
    }
    c.restore();
  }
  return (
    <>
      <canvas
        ref={board}
        width="800"
        height="800"
        onPointerDown={(e) => {
          last.current = null;
          e.currentTarget.setPointerCapture(e.pointerId);
          paint(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) paint(e);
        }}
      />
      <div className="actions">
        <input
          aria-label="画笔颜色"
          type="color"
          value={color}
          onChange={(e) => set(e.target.value)}
        />
        <button
          className="soft"
          onClick={() => {
            board.current!.getContext("2d")!.clearRect(0, 0, 800, 800);
            mark(false);
          }}
        >
          清空
        </button>
        <button
          className="primary"
          disabled={!drawn}
          onClick={() => {
            const a = document.createElement("a");
            a.href = board.current!.toDataURL();
            a.download = "学习岛万花筒.png";
            a.click();
            end(1, 1, [], [], "作品已完成！");
          }}
        >
          <Download />
          保存作品
        </button>
      </div>
    </>
  );
}
