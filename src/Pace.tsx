import { useEffect, useRef, useState } from "react";
import type { Session } from "./Academy";
import { Mic, Pause, Play, Shirt, Settings2 } from "lucide-react";
const colors = [
  "#ff8a26",
  "#45acfb",
  "#e3598c",
  "#9c67e9",
  "#35c692",
  "#f4c738",
];
const fields = ["云端", "草原", "海岸", "黄昏", "星夜"];
const skins = ["橘子", "海盐", "莓果", "葡萄", "青柠", "柠檬"];
function draw(
  canvas: HTMLCanvasElement,
  metres: number,
  elapsed: number,
  count: number,
  difficulty: number,
  coat: number,
  phase: number,
) {
  const ctx = canvas.getContext("2d")!;
  const w = canvas.width,
    h = canvas.height,
    horizon = 92;
  ctx.clearRect(0, 0, w, h);
  const lanes = count + 1,
    self = Math.floor(lanes / 2);
  const width = (z: number) => (w * 12) / (z + 12);
  function point(x: number, z: number) {
    return [w / 2 + x * width(z), horizon + (258 * 12) / (12 + z)];
  }
  function quad(a: number, b: number, z: number, z2: number, c: string) {
    ctx.fillStyle = c;
    ctx.beginPath();
    for (const [x, y] of [point(a, z), point(b, z), point(b, z2), point(a, z2)])
      ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
  }
  quad(
    -0.5,
    0.5,
    -5,
    150,
    ["#7265bc", "#448676", "#217ea0", "#8e5573", "#342c77"][phase],
  );
  for (let i = 0; i <= lanes; i++)
    quad(
      -0.5 + (i * 1.0) / lanes - 0.003,
      -0.5 + (i * 1.0) / lanes + 0.003,
      -5,
      150,
      "#fff8",
    );
  for (let i = 24; i >= 0; i--) {
    const z = i * 6 - (metres % 6);
    quad(-0.49, 0.49, z, z + 0.09, "#ffffff45");
    for (const side of [-1, 1]) {
      quad(0.485 * side, 0.535 * side, z, z + 3, "#fce677");
      quad(0.485 * side, 0.535 * side, z + 3, z + 6, "#fff");
      const [x, y] = point(0.6 * side, z);
      ctx.fillStyle = "#fff";
      ctx.fillRect(x, y - width(z) * 0.09, 4, width(z) * 0.09);
      ctx.fillStyle = "#ff7950";
      ctx.beginPath();
      ctx.arc(x, y - width(z) * 0.09, width(z) * 0.012, 0, 7);
      ctx.fill();
    }
  }
  const racers = Array.from({ length: lanes }, (_, i) => ({
    i,
    d:
      i === self
        ? metres
        : elapsed * (3.1 + difficulty * 1.8 + i * 0.29) +
          Math.sin(elapsed * 0.9 + i) * 0.65,
  })).sort((a, b) => b.d - a.d);
  for (const { i, d } of racers) {
    const z = d - metres;
    if (z < -2.3 || z > 145) continue;
    const [x, y] = point(-0.5 + ((i + 0.5) * 1.0) / lanes, z),
      s = 12 / (z + 12);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    function oval(x: number, y: number, rx: number, ry: number, fill: string) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, 7);
      ctx.fill();
    }
    const c = colors[i === self ? coat : (i + 2) % 6],
      run = Math.sin(d * 3);
    oval(0, 0, 40, 9, "#170b4155");
    ctx.translate(0, -Math.abs(run) * 6);
    for (const k of [-1, 1]) {
      oval(k * 13, -12 - k * run * 9, 10, 14, "#46273a");
      oval(k * 26, -39 + k * run * 9, 8, 15, c);
    }
    oval(0, -39, 26, 26, c);
    for (const k of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(k * 36, -73);
      ctx.lineTo(k * 32, -118);
      ctx.lineTo(k * 5, -88);
      ctx.fillStyle = c;
      ctx.fill();
      oval(k * 23, -91, 6, 10, "#ffcab5");
    }
    oval(0, -73, 39, 34, c);
    oval(0, -47, 28, 7, i === self ? "#00ded2" : "#ffe988");
    oval(run * 14, -30, 12, 21, "#fff2d9");
    ctx.fillStyle = "white";
    ctx.font = "bold 19px sans-serif";
    ctx.textAlign = "center";
    if (i === self) {
      oval(0, -141, 27, 15, "#3a267f");
      ctx.fillStyle = "white";
      ctx.fillText("我", 0, -134);
    }
    ctx.restore();
  }
  return racers.findIndex((x) => x.i === self) + 1;
}
export function Pace({ end, tools, game }: Session) {
  const quiet = game.id === 29;
  const [label, rename] = useState("向日葵班"),
    [length, duration] = useState(quiet ? 300 : 180),
    [count, opponents] = useState(5),
    [difficulty, hard] = useState(1);
  const [coat, wear] = useState(
    Math.max(0, skins.indexOf(tools.p.wardrobe || "")),
  );
  const [limit, threshold] = useState(quiet ? 22 : 42),
    [tab, open] = useState(""),
    [tip, message] = useState(""),
    [pending, wait] = useState(false);
  const [audio, on] = useState(false),
    [volume, V] = useState(0),
    [started, begin] = useState(false),
    [paused, pause] = useState(false);
  const [seconds, time] = useState(0),
    [distance, D] = useState(0),
    [rank, R] = useState(1);
  const canvas = useRef<HTMLCanvasElement>(null),
    held = useRef(false),
    sample = useRef(0),
    alive = useRef(true),
    stop = useRef(() => {});
  const stats = useRef({ t: 0, d: 0, speed: 0 });
  useEffect(
    () => () => {
      alive.current = false;
      stop.current();
    },
    [],
  );
  async function mic() {
    if (audio) return true;
    wait(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const release = () => stream.getTracks().forEach((t) => t.stop());
      if (!alive.current) {
        release();
        return false;
      }
      stop.current = release;
      const ctx = new AudioContext(),
        node = ctx.createAnalyser(),
        buf = new Float32Array(1024);
      node.fftSize = 1024;
      ctx.createMediaStreamSource(stream).connect(node);
      const timer = setInterval(() => {
        node.getFloatTimeDomainData(buf);
        const rms = Math.sqrt(buf.reduce((n, v) => n + v * v, 0) / buf.length);
        sample.current = Math.min(100, Math.round(Math.sqrt(rms) * 230));
        V(sample.current);
      }, 60);
      stop.current = () => {
        stop.current = () => {};
        clearInterval(timer);
        release();
        if (ctx.state !== "closed") void ctx.close();
      };
      on(true);
      message("麦克风已连接，音量只在当前页面分析。");
      return true;
    } catch {
      stop.current();
      message(
        quiet
          ? "麦克风不可用，可切换到普通计时。"
          : "麦克风不可用，请按住空格或屏幕按钮加速。",
      );
      return false;
    } finally {
      wait(false);
    }
  }
  async function start(useMic: boolean) {
    if (useMic) await mic();
    else if (audio) {
      stop.current();
      sample.current = 0;
      on(false);
      message("");
    }
    begin(true);
    open("");
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.code === "Space" && started && !quiet) {
        e.preventDefault();
        held.current = e.type === "keydown";
      }
    }
    const blur = () => {
      held.current = false;
    };
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", key);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", key);
      window.removeEventListener("blur", blur);
    };
  }, [started]);
  useEffect(() => {
    if (!started || paused) return;
    let before = performance.now(),
      frame = 0,
      last = 0;
    const state = stats.current;
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - before) / 1000);
      before = now;
      state.t = Math.min(length, state.t + dt);
      const target = quiet
        ? sample.current < limit
          ? 1
          : 0
        : held.current
          ? 9
          : sample.current >= limit
            ? 7 + sample.current / 20
            : sample.current / 20;
      state.speed += (target - state.speed) * Math.min(dt * 6, 1);
      state.d += dt * (quiet ? target : state.speed);
      const phase = Math.min(4, Math.floor((state.t / length) * 5));
      const position = canvas.current
        ? draw(canvas.current, state.d, state.t, count, difficulty, coat, phase)
        : 1;
      if (now - last > 80) {
        time(state.t);
        D(state.d);
        R(position);
        last = now;
      }
      if (state.t >= length) {
        stop.current();
        if (quiet)
          end(
            Math.round(state.d),
            length,
            [],
            [],
            audio ? "安静时长（秒）" : "专注计时完成",
          );
        else
          end(
            Math.round(state.d),
            length * 12,
            [],
            [],
            label +
              " · 第 " +
              position +
              " 名 · " +
              Math.floor(state.d / 15) +
              " 枚星币",
          );
      } else frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [started, paused]);
  const phase = Math.min(4, Math.floor((seconds / length) * 5));
  const meter = (
    <>
      <div className="spread">
        <small>音量 {volume}%</small>
        <small>
          {quiet ? "安静线" : "加速线"} {limit}%
        </small>
      </div>
      <div className="meter">
        <b style={{ width: volume + "%" }} />
        <i style={{ left: limit + "%" }} />
      </div>
    </>
  );
  if (started)
    return (
      <>
        <div className="spread">
          <b>{quiet ? "专注计时" : label + " · " + fields[phase] + "赛道"}</b>
          <b>剩余 {Math.ceil(length - seconds)} 秒</b>
        </div>
        {quiet ? (
          <div className="tree">
            <span style={{ fontSize: 45 + (distance / length) * 130 }}>
              {distance < length * 0.3 ? "🌱" : "🌳"}
            </span>
          </div>
        ) : (
          <canvas
            ref={canvas}
            className={"runway sky" + phase}
            width="920"
            height="410"
          />
        )}
        <div className="spread">
          <b>
            {quiet
              ? "专注 " + Math.floor(distance) + " 秒"
              : Math.round(distance) +
                " 米 · 第 " +
                rank +
                " 名 · " +
                Math.floor(distance / 15) +
                " 枚星币"}
          </b>
          <button className="soft" onClick={() => pause(!paused)}>
            {paused ? <Play /> : <Pause />}
            {paused ? "继续" : "暂停"}
          </button>
        </div>
        {audio && meter}
        {!quiet && (
          <button
            className="sun hold"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              held.current = true;
            }}
            onPointerCancel={() => (held.current = false)}
            onLostPointerCapture={() => (held.current = false)}
            onPointerUp={() => (held.current = false)}
          >
            按住加速 · 空格键
          </button>
        )}
        <p>
          {tip ||
            (!quiet
              ? "朗读或按住空格，让小狐狸加速。"
              : "安静坐一会儿，看树苗慢慢长大。")}
        </p>
      </>
    );
  return (
    <>
      <div className={"paceStart " + (quiet ? "tree" : "")}>
        <h2>{game.title}</h2>
        <div
          className="mascot"
          style={{ background: quiet ? "transparent" : colors[coat] }}
        >
          {quiet ? "🌳" : "🦊"}
        </div>
        <button className="sun" disabled={pending} onClick={() => start(true)}>
          <Mic />
          {quiet ? "开始自习" : "开始朗读赛"}
        </button>
        <button
          className="milk"
          disabled={pending}
          onClick={() => start(false)}
        >
          {quiet ? "普通计时" : "按键试跑"}
        </button>
      </div>
      <div className="actions">
        {!quiet && (
          <button className="soft" onClick={() => open("衣柜")}>
            <Shirt />
            衣柜
          </button>
        )}
        <button className="soft" onClick={() => open("设置")}>
          <Settings2 />
          设置
        </button>
        <button
          className="soft"
          disabled={pending}
          onClick={() => {
            open("校准");
            mic();
          }}
        >
          麦克风测试与校准
        </button>
      </div>
      {tab === "设置" && (
        <>
          <div className="actions">
            {!quiet && (
              <input
                aria-label="班级"
                maxLength={12}
                value={label}
                onChange={(e) => rename(e.target.value)}
              />
            )}
            <select
              aria-label="时长"
              value={length}
              onChange={(e) => duration(+e.target.value)}
            >
              {[15, 30, 60, 180, 300, 900, 1500].map((n) => (
                <option key={n} value={n}>
                  {n >= 60 ? n / 60 + " 分钟" : n + " 秒"}
                </option>
              ))}
            </select>
            {!quiet && (
              <>
                <select
                  aria-label="对手"
                  value={count}
                  onChange={(e) => opponents(+e.target.value)}
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option value={n} key={n}>
                      {n} 位对手
                    </option>
                  ))}
                </select>
                <select
                  aria-label="难度"
                  value={difficulty}
                  onChange={(e) => hard(+e.target.value)}
                >
                  {["轻松", "普通", "困难"].map((n, j) => (
                    <option key={n} value={j}>
                      {n}
                    </option>
                  ))}
                </select>
              </>
            )}
          </div>
        </>
      )}
      {tab === "衣柜" && (
        <div className="actions">
          {skins.map((s, i) => (
            <button
              style={{ borderBottom: "5px solid " + colors[i] }}
              key={s}
              onClick={() => {
                wear(i);
                tools.patch({ wardrobe: s });
              }}
            >
              {s}
              {i === coat ? " ✓" : ""}
            </button>
          ))}
        </div>
      )}
      {tab === "校准" && (
        <>
          {meter}
          <label className="slider">
            灵敏度
            <input
              type="range"
              value={limit}
              min="5"
              max="95"
              onChange={(e) => threshold(+e.target.value)}
            />
            {limit}%
          </label>
          <button
            className="soft"
            disabled={!audio}
            onClick={() => threshold(Math.max(8, Math.min(92, volume + 12)))}
          >
            按环境音校准
          </button>
        </>
      )}
      <p>
        {!quiet && label + " · " + count + " 位对手 · "}
        {length} 秒 · {game.desc}
      </p>
      <p>{tip || "音量仅在本机测量，不保存录音。"}</p>
    </>
  );
}
