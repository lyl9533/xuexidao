import { useState } from "react";
import {
  deck,
  rand,
  question,
  shuffle,
  games,
  type Q,
  type Profile,
} from "./data.ts";
import type { Setup } from "./Play";
import { num, generate, sceneQs } from "./courses";
const topics: [string, string, number, number][] = [
  ["全科接力", "双人", 1, 6],
  ["糖果换算 · 小数除法", "数学", 5, 5],
  ["英汉闪电战", "双人", 1, 6],
  ["小数乘法训练", "数学", 5, 5],
  ["海上辨方向", "科学", 3, 6],
  ["火柴棒规律", "数学", 5, 5],
  ["旋律记忆", "音乐", 1, 6],
  ["综合知识热身", "复习", 4, 9],
  ["立体图形辨认", "数学", 2, 6],
  ["鸡兔同笼", "数学", 4, 6],
  ["对称图案创作", "美术", 3, 6],
  ["两位数除法", "数学", 4, 6],
  ["运算顺序", "数学", 4, 6],
  ["同分母加减", "数学", 5, 6],
  ["乘法分配律", "数学", 4, 6],
  ["口算对抗", "双人", 1, 6],
  ["古诗接句", "语文", 1, 6],
  ["写作小纸条", "语文", 3, 6],
  ["数学接力", "双人", 4, 6],
  ["语文英汉擂台", "双人", 3, 6],
  ["期末八题", "复习", 4, 6],
  ["默契拼读赛", "双人", 1, 6],
  ["错题重练", "复习", 1, 9],
  ["自编题抢答", "双人", 1, 9],
  ["乘法口诀", "数学", 2, 4],
  ["古诗朗读", "语文", 1, 6],
  ["晨读竞速", "语文", 1, 6],
  ["音符跟弹", "音乐", 1, 6],
  ["英语听拼", "英语", 3, 6],
  ["初中数学复习", "数学", 7, 9],
  ["环形跑道", "数学", 6, 6],
];
export function extensionQuestions(i: number, g: number, p: Profile): Q[] {
  if (i === 22) return shuffle(p.wrong).slice(0, 12);
  if (i === 23) return p.packs[0]?.qs || [];
  if (i === 19) return shuffle([...deck(2, g, 5), ...deck(15, g, 5)]);
  if (i === 4) return sceneQs(32);
  if ([0, 2, 7, 8, 15, 16, 18, 20, 21, 24, 29].includes(i)) {
    const ids: Record<number, number> = {
      0: 17,
      2: 2,
      7: 17,
      8: 9,
      15: 0,
      16: 1,
      18: 0,
      20: 17,
      21: 15,
      24: 0,
      29: 0,
    };
    return deck(ids[i], i === 24 ? 3 : g, i === 20 ? 8 : 10);
  }
  return generate(() => {
    const a = rand(8) + 2,
      b = rand(7) + 2,
      n = rand(20) + 12;
    switch (i) {
      case 1:
        return num(
          (a * b) / 100 + " ÷ " + a / 10 + " = ?",
          b / 10,
          "把被除数和除数同时扩大 10 倍。",
        );
      case 3:
        return num(
          n / 10 + " × " + a / 10 + " = ?",
          (n * a) / 100,
          "先按整数计算，再数小数位数。",
        );
      case 5:
        return num(
          "排成一行的 " + n + " 个小正方形共用相邻边，一共需要多少根小棒？",
          n * 3 + 1,
          "第一个用 4 根，此后每个增加 3 根。",
        );
      case 9:
        return num(
          "鸡和兔共 " +
            (a + b) +
            " 只，脚共 " +
            (a * 2 + b * 4) +
            " 只，兔有几只？",
          b,
          "假设全是鸡，每只兔比鸡多两只脚。",
        );
      case 11:
        return num(n * a + " ÷ " + n + " = ?", a, "用乘法检查答案。");
      case 12:
        return num(
          n + " − " + a + " + " + b + " × " + a + " = ?",
          n - a + b * a,
          "先乘除后加减。",
        );
      case 13:
        return question(
          a + "/" + n + " + " + b + "/" + n + " = ?",
          a + b + "/" + n,
          [a + b + 1 + "/" + n, a * b + 10 + "/" + n, a + b + "/" + 2 * n],
          "分母不变，分子相加。",
        );
      case 14:
        return num(
          a + " × " + n + " + " + a + " × " + (100 - n) + " = ?",
          100 * a,
          "把相同的因数提出来。",
        );
      default:
        return num(
          "相邻两条圆形跑道的半径相差 " +
            a +
            " 米，一圈相差多少米？取 π 为 3.14。",
          (628 * a) / 100,
          "周长差 = 2 × π × 半径差。",
        );
    }
  }, 8);
}
export function Extensions({
  p,
  open,
  editor,
}: {
  p: Profile;
  open: (s: Setup) => void;
  editor: () => void;
}) {
  const [genre, choose] = useState("全部");
  function start(i: number) {
    const [title, subject, min, max] = topics[i],
      grade = Math.min(max, Math.max(min, p.grade));
    const reuse: Record<number, number> = {
      6: 4,
      10: 7,
      17: 38,
      25: 16,
      26: 19,
      27: 4,
      28: 10,
    };
    if (i in reuse)
      return open({ game: { ...games[reuse[i]], title }, grade, duel: false });
    if (i === 23 && !p.packs.length) return editor();
    const qs = extensionQuestions(i, grade, p);
    if (qs.length)
      open({
        game: {
          id: -100 - i,
          title,
          subject,
          min,
          max,
          desc: title,
          mode: "quiz",
        },
        grade,
        duel: subject === "双人",
        qs,
      });
  }
  return (
    <section className="panel">
      <h2>主题练习 · {topics.length}</h2>
      <p>
        根据学习主题设计的练习。双人题目可用同屏按键抢答，错题会进入当前档案。
      </p>
      <div className="actions">
        {["全部", ...new Set(topics.map((t) => t[1]))].map((t) => (
          <button
            key={t}
            className={genre === t ? "primary" : "soft"}
            onClick={() => choose(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="extGrid">
        {topics.map(
          ([title, s, min, max], i) =>
            (genre === "全部" || genre === s) && (
              <button
                key={i}
                className="soft"
                disabled={i === 22 && !p.wrong.length}
                onClick={() => start(i)}
              >
                <b>{title}</b>
                <small>
                  {i === 22 && !p.wrong.length
                    ? "还没有错题"
                    : i === 23
                      ? p.packs[0]?.title || "创建题库"
                      : s +
                        " · " +
                        min +
                        (max === min ? "" : "–" + max) +
                        " 年级"}
                </small>
              </button>
            ),
        )}
      </div>
    </section>
  );
}
export function Leap() {
  const [year, set] = useState(2024);
  const leap = year % 400 === 0 || (year % 4 === 0 && year % 100 !== 0);
  return (
    <section className="panel">
      <h2>活动 · 闰年观测站</h2>
      <p>
        一般的年份能被 4 整除就是闰年，整百年份还要能被 400 整除。比较 1900 和
        2000 年，看看二月有什么不同。
      </p>
      <div className="actions">
        {[1900, 2000, 2024, 2100].map((n) => (
          <button
            className={year === n ? "primary" : "soft"}
            key={n}
            onClick={() => set(n)}
          >
            {n}
          </button>
        ))}
      </div>
      <label className="slider">
        年份
        <input
          type="range"
          min="1600"
          max="2400"
          value={year}
          onChange={(e) => set(+e.target.value)}
        />
        {year} 年
      </label>
      <h3>
        {year} 年是
        {leap
          ? "闰年，二月有 29 天，全年 366 天"
          : "平年，二月有 28 天，全年 365 天"}
        。
      </h3>
    </section>
  );
}
