import { question, rand, shuffle, type Q } from "./data.ts";
export const subjects = ["大数与数位", "乘法快车", "角度与周长", "立体方块"];
export const travel = [
  "速度与路程",
  "相向而行",
  "同向追及",
  "环形跑道",
  "列车过桥",
  "顺流逆流",
  "平均速度",
  "往返相遇",
];
export function num(text: string, value: number, note: string): Q {
  const step = Number.isInteger(value) ? 1 : 0.1;
  return question(
    text,
    String(value),
    [1, 2, 3, -1, -2, 10, -10]
      .map((n) => +(value + n * step).toFixed(3))
      .filter((v) => v >= 0)
      .map(String),
    note,
  );
}
export function school(topic: number): Q {
  const a = rand(8) + 2,
    b = rand(8) + 2,
    c = rand(8) + 2,
    d = rand(90) + 10;
  switch (topic) {
    case 0:
      return rand(2)
        ? num(
            a + " 个万、" + d + " 个百和 " + b + " 个一组成的数是？",
            a * 10000 + d * 100 + b,
            "先对齐数位，空位用 0 补齐。",
          )
        : num(
            "把 " + (a * 10000 + d * 100) + " 四舍五入到万位，约为几万？",
            a + (d >= 50 ? 1 : 0),
            "看千位上的数字，满五就进一。",
          );
    case 1:
      return num(
        a * 100 + d + " × " + (b * 10 + c) + " = ?",
        (a * 100 + d) * (b * 10 + c),
        "先分别乘个位和十位，再把两部分相加。",
      );
    case 2:
      return rand(2)
        ? num(
            "三角形两个内角分别是 " +
              d +
              "° 和 " +
              b * 5 +
              "°，第三个角是多少度？",
            180 - d - b * 5,
            "三角形的三个内角和为 180°。",
          )
        : num(
            "长方形操场长 " + d + " 米，宽 " + a + " 米，绕一圈多少米？",
            2 * (a + d),
            "周长 =（长 + 宽）× 2。",
          );
    default:
      return num(
        "一层方块排成 " +
          a +
          " 行，每行 " +
          b +
          " 块，共堆 " +
          c +
          " 层，需要几块？",
        a * b * c,
        "每层的块数乘以层数。",
      );
  }
}
export function road(topic: number): Q {
  const a = rand(6) + 3,
    d = rand(8) + 1,
    b = a + d,
    t = rand(18) + 4,
    l = 10 * (rand(9) + 2);
  switch (topic) {
    case 0:
      return num(
        "以每秒 " + b + " 米跑 " + t + " 秒，共跑多少米？",
        b * t,
        "路程 = 速度 × 时间。",
      );
    case 1:
      return num(
        "两车相距 " +
          (a + b) * t +
          " 米，以每秒 " +
          a +
          " 米和 " +
          b +
          " 米相向行驶，几秒后相遇？",
        t,
        "相遇时间 = 距离 ÷ 速度和。",
      );
    case 2:
      return num(
        "前车每秒走 " +
          a +
          " 米，领先 " +
          d * t +
          " 米。后车每秒走 " +
          b +
          " 米，几秒追上？",
        t,
        "追及时间 = 领先距离 ÷ 速度差。",
      );
    case 3:
      return num(
        "一圈 " +
          d * t * 10 +
          " 米，同时同地同向起跑，速度分别为每秒 " +
          a +
          " 米和 " +
          b +
          " 米。几秒首次套圈？",
        10 * t,
        "快者多跑一圈，用一圈的长度除以速度差。",
      );
    case 4:
      return num(
        "列车长 " +
          l +
          " 米，桥长 " +
          (b * (t + 50) - l) +
          " 米。车速每秒 " +
          b +
          " 米，从车头上桥到车尾下桥用几秒？",
        t + 50,
        "总路程包括桥长和车长。",
      );
    case 5:
      return num(
        "船在静水中每秒行 " +
          b +
          " 米，水流每秒 " +
          d +
          " 米，逆流行 " +
          t +
          " 秒走了多少米？",
        a * t,
        "逆水速度等于静水船速减水速。",
      );
    case 6:
      return num(
        "先用 " +
          t +
          " 秒走 " +
          a * t +
          " 米，再用 " +
          t +
          " 秒走 " +
          b * t +
          " 米，平均每秒走几米？",
        (a + b) / 2,
        "平均速度 = 总路程 ÷ 总时间。",
      );
    default:
      return num(
        "两人从相距 " +
          (a + b) * t +
          " 米的两端同时相向出发，分别每秒走 " +
          a +
          " 米和 " +
          b +
          " 米，到端点折返。第 2 次迎面相遇是出发后几秒？",
        t * 3,
        "第二次迎面相遇时，两人合计走了三个全程。",
      );
  }
}
export function generate(make: () => Q, n = 5) {
  const byText = new Map<string, Q>();
  for (let i = 0; i < 200 && byText.size < n; i++) {
    const q = make();
    byText.set(q.text, q);
  }
  return [...byText.values()];
}
export const scenes: Record<number, string[]> = {
  21: [
    "天地还没有分开，四周是什么样子？ 一片混沌 青山绿水 繁星满天",
    "盘古拿什么劈开天地？ 斧头 鱼竿 弓箭",
    "清而轻的东西往上升，变成了什么？ 天 海洋 土地",
    "盘古怎样让天地不再合拢？ 头顶天脚踏地 搬来石块 用绳子拉",
    "按神话的说法，盘古的双眼化成了什么？ 太阳和月亮 山峰和森林 江河和湖泊",
    "奔流的江河由什么化成？ 血液 牙齿 头发",
  ],
  23: [
    "雪地里出现竹叶形的脚印，是谁来了？ 小鸡 小马 小狗",
    "一朵朵梅花是谁留下的？ 小狗 小鸡 小鸭",
    "弯弯的月牙像谁的脚印？ 小马 小鸡 小狗",
    "枫叶形的脚印属于谁？ 小鸭 小马 小鸡",
    "青蛙没来，是因为它在做什么？ 冬眠 游泳 画画",
  ],
  26: [
    "绿灯刚变红，同伴喊你快过来，怎么办？ 站在路边等绿灯 立刻冲过去 跟着别人闯红灯",
    "人行道旁的球滚进车道，应当怎么做？ 请大人帮忙捡 马上追出去 跑到车后找",
    "过街信号变绿，接下来怎么做？ 确认车辆停稳再走 闭眼跑过去 一边玩手机一边走",
    "走到小区门口，有陌生人问你要住址，怎么做？ 不透露并告知家长 写给对方 带他去家里",
  ],
  32: [
    "指南针标有N的一端大致指向哪里？ 北 南 东 西",
    "你面朝北方，此时右手指向哪边？ 东 西 南 北",
    "古代司南的勺柄通常指向哪里？ 南 北 西 东",
    "北斗导航系统主要依靠什么定位？ 卫星 风向 洋流 月光",
    "灯塔在船的西边，你面向南方，应向哪里转？ 右 左 后",
  ],
  33: [
    "火山内部熔融的岩石叫作什么？ 岩浆 海水 砂砾",
    "岩浆流出地表，通常称作什么？ 熔岩 煤炭 冰川",
    "喷发时冲入空中的细小岩屑称为什么？ 火山灰 水蒸气 雪花",
    "熔岩冷却后会变成什么？ 岩石 空气 水",
    "按时间记录火山的变化，首先应该标明什么？ 观察时间 个人喜好 图片价格",
  ],
};
export const sceneQs = (id: number) =>
  scenes[id].map((line) => {
    const [text, ans, ...other] = line.split(" ");
    return question(text, ans, other);
  });
export function project(a: number[]) {
  return [0, 1, 2]
    .map((i) => Math.max(a[i], a[i + 3], a[i + 6]))
    .concat(
      [0, 1, 2].map((i) => Math.max(...a.slice(i * 3, i * 3 + 3))),
      a.map((n) => +!!n),
    );
}
export function orderStory() {
  const story = [
    "老牛与牛郎相伴",
    "湖边遇见织女",
    "两人结为夫妻",
    "织女被带回天上",
    "牛郎追到天河边",
    "喜鹊搭桥来相会",
  ];
  const choices = shuffle(story);
  return { story, choices };
}
