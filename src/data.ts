export type Q = {
  text: string;
  choices: string[];
  answer: string;
  note?: string;
};
export type Game = {
  id: number;
  title: string;
  subject: string;
  min: number;
  max: number;
  desc: string;
  mode: string;
  tag?: string;
};
export const grades = [
  "一年级",
  "二年级",
  "三年级",
  "四年级",
  "五年级",
  "六年级",
  "七年级",
  "八年级",
  "九年级",
];
export const games: Game[] = (
  [
    ["恐龙口算岛", "数学", 1, 9, "帮小恐龙收集能量，挑战你的口算速度！"],
    ["月夜诗词会", "语文", 1, 9, "跟着月兔放花灯，接出古诗的下一句。"],
    [
      "海底单词寻宝",
      "英语",
      1,
      6,
      "翻开贝壳，找到单词和中文的搭档。",
      "memory",
    ],
    ["星际探索队", "科学", 3, 9, "驾驶火箭出发，解开太阳系的秘密。"],
    ["小鸡音乐会", "音乐", 1, 9, "听一听琴声，记住音符的顺序。", "music"],
    ["极速抢答赛", "复习", 1, 9, "两人同屏抢答，看谁的赛车先冲线。", "duel"],
    [
      "热气球冲刺",
      "复习",
      1,
      6,
      "30 秒内点中符合条件的气球，连对有奖励。",
      "speed",
    ],
    [
      "小熊万花筒",
      "美术",
      1,
      9,
      "用画笔绘出对称花纹，保存自己的作品。",
      "draw",
    ],
    [
      "森林故事屋",
      "语文",
      1,
      4,
      "帮小熊猫找回丢失的信，一边冒险一边识字。",
      "story",
    ],
    ["积木工程师", "数学", 2, 6, "从平面到立体，找出积木中的几何规律。"],
    ["鲸鱼拼读湾", "英语", 2, 7, "听单词、看释义，按顺序拼出英文。", "spell"],
    ["星星心情屋", "心理", 1, 6, "陪小星星认识情绪，学习表达和倾听。"],
    ["机器人物理课", "物理", 7, 9, "改变速度和时间，算出机器人的路程。"],
    ["灯塔守护者", "安全", 1, 6, "生活中的小考验，你会怎样选择？"],
    ["小兔水果铺", "数学", 2, 6, "称水果、收货款，帮小兔算好每一笔账。"],
    ["竹林拼音谷", "语文", 1, 6, "拼音找朋友，分清前后鼻音和平翘舌音。"],
    ["狐狸朗读台", "语文", 1, 9, "大声朗读诗句，用你的声音点亮舞台。", "read"],
    ["宝箱大挑战", "复习", 1, 9, "语数英和科学轮番上场，看看你能答对几题。"],
  ] as [string, string, number, number, string, string?][]
).map(([title, subject, min, max, desc, mode], id) => ({
  id,
  title,
  subject,
  min,
  max,
  desc,
  mode: mode || "quiz",
}));
// Keep stable IDs for the original library and saved profiles.
const experiences: [string, string, number, number, string, string][] = [
  [
    "数学嘉年华",
    "数学",
    4,
    4,
    "关卡挑战",
    "选一座训练营闯关，挑战本机排行榜，也能自己出题。",
  ],
  [
    "晨读云端赛",
    "语文",
    1,
    6,
    "声控跑酷",
    "读得响亮，小狐狸就跑得快。还可以按住空格试跑。",
  ],
  [
    "霓光追车实验室",
    "数学",
    4,
    6,
    "行程问题",
    "改变速度和出发时间，看两辆车在哪里相遇。",
  ],
  ["盘古开天地", "语文", 4, 4, "神话探险", "劈开混沌，找出山河日月的来历。"],
  [
    "小球的能量",
    "物理",
    8,
    9,
    "能量实验",
    "调整质量和高度，看势能如何变成动能。",
  ],
  [
    "雪地里的小画家",
    "语文",
    1,
    1,
    "脚印寻踪",
    "认一认雪地上的画，猜一猜小画家。",
  ],
  [
    "极光答题屋",
    "复习",
    1,
    6,
    "答题挑战",
    "连对三题点亮极光，还能换成自己的题目。",
  ],
  [
    "松鼠分果子",
    "数学",
    2,
    2,
    "平均分",
    "给小动物分苹果，让每只都拿到一样多。",
  ],
  [
    "放学回家路",
    "安全",
    1,
    2,
    "情景选择",
    "和同学一起过马路，做出安全的选择。",
  ],
  [
    "木板拆解站",
    "通用",
    1,
    6,
    "结构解谜",
    "找出露在外面的螺丝，让每一片木板落下。",
  ],
  [
    "知识连连看",
    "通用",
    4,
    6,
    "答题连线",
    "在两列卡片中找搭档，也能导入自建题库。",
  ],
  ["静心树林", "通用", 1, 6, "声音观察", "保持安静，让一粒种子长成小树。"],
  [
    "平行四边形实验",
    "数学",
    4,
    4,
    "图形实验",
    "推一推长方形，看角度和面积有什么变化。",
  ],
  [
    "三视图建筑师",
    "数学",
    4,
    5,
    "立体拼搭",
    "参考正面、左面和上面的图案，用方块还原造型。",
  ],
  [
    "指北针探险",
    "科学",
    3,
    6,
    "方向探索",
    "从司南到卫星导航，在海上找对航向。",
  ],
  [
    "火山观察日记",
    "科学",
    3,
    6,
    "自然观察",
    "辨认火山的结构，记录喷发前后的变化。",
  ],
  ["曹冲称象", "语文", 2, 2, "故事实验", "给船画上水位线，换石头来称大象。"],
  [
    "春晓小院",
    "语文",
    1,
    1,
    "古诗探景",
    "找一找诗里的声音和颜色，试着看景背诗。",
  ],
  ["牛郎织女", "语文", 5, 5, "故事重排", "从相识到鹊桥相会，排出故事顺序。"],
  [
    "春日风筝铺",
    "数学",
    5,
    5,
    "小数买卖",
    "核算风筝的价钱，算一算该找多少零钱。",
  ],
  [
    "生活里的小确幸",
    "语文",
    6,
    6,
    "写作工坊",
    "由一件小事写起，记录动作、声音和心情。",
  ],
  [
    "我的小小世界",
    "心理",
    3,
    6,
    "自由沙盘",
    "摆上树木和小屋，切换光照，保存风景。",
  ],
  [
    "心情晴雨表",
    "心理",
    3,
    6,
    "情绪记录",
    "挑一种天气记录心情，做成自己的收藏卡。",
  ],
  [
    "气球快闪赛",
    "复习",
    1,
    6,
    "限时挑战",
    "30 秒三轮挑战，找偶数、后鼻音和 3 的倍数。",
  ],
];
export const trial = experiences.map(
  ([title, subject, min, max, tag, desc], i) => {
    const id = i + 18;
    games.push({ title, subject, min, max, tag, desc, id, mode: "experience" });
    return id;
  },
);
export const words =
  "apple 苹果|blue 蓝色|book 书|bread 面包|bird 鸟|fish 鱼|water 水|star 星星|moon 月亮|tiger 老虎|green 绿色|flower 花|cloud 云|river 河流|pencil 铅笔|school 学校|orange 橙子|happy 开心的|family 家庭|island 岛屿|tree 树|ship 轮船|sun 太阳|bear 熊|whale 鲸鱼|rabbit 兔子|ocean 海洋|shell 贝壳|forest 森林|yellow 黄色"
    .split("|")
    .map((w) => w.split(" "));
export const poems =
  "床前明月光 疑是地上霜|举头望明月 低头思故乡|春眠不觉晓 处处闻啼鸟|夜来风雨声 花落知多少|白日依山尽 黄河入海流|欲穷千里目 更上一层楼|两个黄鹂鸣翠柳 一行白鹭上青天|窗含西岭千秋雪 门泊东吴万里船|飞流直下三千尺 疑是银河落九天|桃花潭水深千尺 不及汪伦送我情|野火烧不尽 春风吹又生|谁知盘中餐 粒粒皆辛苦|小荷才露尖尖角 早有蜻蜓立上头|竹外桃花三两枝 春江水暖鸭先知|遥知不是雪 为有暗香来|千山鸟飞绝 万径人踪灭|孤舟蓑笠翁 独钓寒江雪|明月松间照 清泉石上流|会当凌绝顶 一览众山小|海内存知己 天涯若比邻"
    .split("|")
    .map((w) => w.split(" "));
export const shuffle = <T>(arr: T[]) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const k = rand(i + 1);
    [a[k], a[i]] = [a[i], a[k]];
  }
  return a;
};
export const rand = (max: number) => Math.floor(Math.random() * max);
export const pick = <T>(a: T[]) => a[rand(a.length)];
export function question(
  text: string,
  answer: string,
  others: string[],
  note?: string,
): Q {
  return {
    text,
    answer,
    choices: shuffle([
      answer,
      ...shuffle([...new Set(others)].filter((x) => x !== answer)).slice(0, 3),
    ]),
    note,
  };
}
const sets: Record<number, string[]> = {
  3: [
    "离太阳最近的行星是？ 水星 地球 木星 海王星",
    "太阳属于哪类天体？ 恒星 行星 卫星 彗星",
    "哪颗行星常被叫作红色星球？ 火星 水星 天王星 地球",
    "地球的天然卫星是？ 月球 太阳 金星 火星",
    "太阳系中体积最大的行星是？ 木星 土星 海王星 地球",
    "哪颗行星拥有引人注目的明亮光环？ 土星 水星 金星 火星",
    "地球自转一周大约需要？ 一天 一周 一个月 一年",
    "地球绕太阳公转一周约为？ 一年 一个月 一天 一周",
    "月亮的光主要来自哪里？ 反射太阳光 自己发光 反射火星光 闪电",
    "太阳系有几颗行星？ 八颗 七颗 六颗 十颗",
    "太阳系位于哪个星系？ 银河系 仙女座星系 三角座星系 大麦哲伦星系",
    "从太阳向外数，地球排第几？ 第三 第二 第五 第一",
  ],
  9: [
    "正方体有几个面？ 6 4 8 12",
    "长方体有几条棱？ 12 6 8 4",
    "正方形有几条对称轴？ 4 1 2 8",
    "三角形的内角和是多少？ 180° 90° 360° 270°",
    "长方形长5宽3，面积是多少？ 15 16 8 30",
    "正方形边长4，周长是多少？ 16 8 12 20",
    "正方体有几个顶点？ 8 6 12 4",
    "正方体边长3，体积是多少？ 27 9 18 12",
    "哪种图形没有顶点？ 圆 三角形 正方形 五边形",
    "把正方体切成两个长方体，会新增几个面？ 2 1 4 6",
  ],
  11: [
    "朋友难过时，可以先做什么？ 听他说说 嘲笑他 逼他开心",
    "非常生气时可以怎么做？ 慢慢深呼吸 推倒桌子 骂同学",
    "不想把心爱的玩具借出去，怎么办？ 礼貌说明 装没听到 大声斥责",
    "比赛输了，怎样鼓励自己？ 找到能改进的地方 再也不试 责怪队友",
    "不小心弄坏朋友的笔，怎么办？ 道歉并想办法补偿 藏起来 假装不知道",
    "紧张时可以告诉谁？ 信任的大人 只能自己忍着 不能告诉任何人",
    "同桌和你意见不同，怎么办？ 各自说说理由 强迫他同意 拒绝再交流",
    "有人拿你开不喜欢的玩笑，怎么办？ 清楚说出不喜欢 必须忍耐 立刻报复",
  ],
  13: [
    "过马路时看到红灯，要怎么做？ 停下等绿灯 赶紧跑过 跟着车走",
    "陌生人索要家庭住址，怎么办？ 拒绝并告诉家长 写下来给他 发到网上",
    "发现路边有破损电线，应该？ 远离并告诉大人 拿起来看看 用树枝拨动",
    "同伴落水，自己不会游泳，怎么办？ 大声呼救请大人帮忙 直接跳下去 独自拉人",
    "有人问你要登录验证码，怎么办？ 不透露 发给对方 发到班级群",
    "骑车前应该戴好什么？ 头盔 耳机 围巾",
    "和家长在商场走散了，怎么办？ 找服务台求助 跟着陌生人跑 离开商场",
    "坐汽车要怎么做？ 系好安全带 把头伸出窗外 站在座位上",
  ],
  15: [
    "星 xīng xīn xìn xíng",
    "新 xīn xīng xíng xǐn",
    "山 shān sān shāng sāng",
    "三 sān shān sāng shāng",
    "船 chuán cuán chuáng chán",
    "春 chūn cūn chōng zhūn",
    "林 lín líng nín níng",
    "晴 qíng qín jīng qīng",
    "风 fēng fēn fěng fèn",
    "真 zhēn zēn zhēng zēng",
    "森 sēn shēn sēng shēng",
    "中 zhōng zōng zhēn zhēng",
    "城 chéng chén céng chēng",
    "灯 dēng dēn téng dèn",
    "草 cǎo chǎo cào cáo",
    "水 shuǐ suǐ shéi suí",
  ],
  8: [
    "小熊猫发现一封信。信封上的“信”怎么读？ xìn xīn xìng",
    "信里画着一条清清的小____。 河 何 荷",
    "他要过桥，“桥”的偏旁是什么？ 木字旁 提手旁 三点水",
    "桥头有个路牌，向“左”的反方向是？ 右 上 下",
    "前面有一片竹林，“林”由什么组成？ 两个木 两个日 两个人",
    "一只小鸟在树上____歌。 唱 常 长",
    "鸟儿说信是给小鹿的，哪种动物头上有角？ 鹿 猫 鸭",
    "小鹿收到信笑了，哪个词形容它的心情？ 高兴 沮丧 生气",
  ],
};
function numberQ(text: string, n: number, note?: string) {
  const step = Number.isInteger(n) ? 1 : 0.1;
  return question(
    text,
    String(n),
    [-1, 1, 2, 3, -2, 5]
      .map((i) => +(n + i * step).toFixed(2))
      .filter((a) => a >= 0 || n < 0)
      .map(String),
    note,
  );
}
export function math(g: number): Q {
  let a = 1 + rand(g === 1 ? 10 : g === 2 ? 50 : 99),
    b = 1 + rand(g === 1 ? 10 : g === 2 ? 50 : 9);
  if (g <= 2)
    return rand(2)
      ? numberQ(a + " + " + b + " = ?", a + b)
      : numberQ(
          Math.max(a, b) + " − " + Math.min(a, b) + " = ?",
          Math.abs(a - b),
        );
  if (g === 3) {
    a = (a % 9) + 1;
    return rand(2)
      ? numberQ(a + " × " + b + " = ?", a * b)
      : numberQ(a * b + " ÷ " + b + " = ?", a);
  }
  if (g === 4)
    return numberQ(
      a + " + " + b + " × " + (b + 1) + " = ?",
      a + b * (b + 1),
      "先算乘法，再算加法。",
    );
  if (g === 5) return numberQ(a / 10 + " × " + b + " = ?", (a * b) / 10);
  if (g === 6) return numberQ(a * 10 + " 的 " + b * 10 + "% 是多少？", a * b);
  if (g === 7) {
    const x = rand(16) - 5;
    return numberQ(b + "x + " + a + " = " + (a + b * x) + "，x = ?", x);
  }
  if (g === 8)
    return numberQ(
      "直线 y = " + b + "x − " + a + "，当 x = " + (b + 2) + " 时 y = ?",
      b * (b + 2) - a,
    );
  return numberQ(
    "x² − " + (a + b) + "x + " + a * b + " = 0，两根中较大的是？",
    Math.max(a, b),
    "将左边分解为 (x − " + a + ")(x − " + b + ")。",
  );
}
export function deck(id: number, g: number, count = 10): Q[] {
  if (id === 1 || id === 2 || id === 10) {
    const pairs = id === 1 ? poems : words;
    return shuffle(pairs)
      .slice(0, count)
      .map(([x, y]) =>
        id === 10
          ? question(
              y,
              x,
              words.map((w) => w[0]),
            )
          : question(
              id === 1 ? x + "，______。" : x,
              y,
              pairs.map((w) => w[1]),
            ),
      );
  }
  if (sets[id])
    return (id === 8 ? sets[id] : shuffle(sets[id]))
      .slice(0, count)
      .map((s) => {
        const [t, a, ...rest] = s.split(" ");
        return question(id === 15 ? "「" + t + "」的正确拼音是？" : t, a, rest);
      });
  if (id === 5 || id === 17)
    return shuffle(
      [0, 1, 2, 3, 15].flatMap((i) => deck(i, g, Math.ceil(count / 5))),
    ).slice(0, count);
  const list: Q[] = [];
  for (let i = 0; i < 200 && list.length < count; i++) {
    const a = rand(15) + 2,
      b = rand(8) + 2;
    const q =
      id === 12
        ? numberQ(
            "机器人以 " + a + " 米/秒匀速行驶 " + b + " 秒，走了多少米？",
            a * b,
            "路程 = 速度 × 时间",
          )
        : id === 14
          ? numberQ(
              "苹果每千克 " +
                a +
                " 元，买 " +
                (g < 5 ? b : b / 2) +
                " 千克要付多少元？",
              a * (g < 5 ? b : b / 2),
            )
          : math(g);
    if (!list.some((x) => x.text === q.text)) list.push(q);
  }
  return list;
}
export const today = () =>
  new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
export type Result = {
  title: string;
  score: number;
  total: number;
  date: string;
  level?: string;
  id: number;
  grade: number;
};
export type Pack = { title: string; qs: Q[] };
export type Profile = {
  name: string;
  grade: number;
  favs: number[];
  days: string[];
  log: Result[];
  wrong: Q[];
  packs: Pack[];
  until: number;
  used: string[];
  journal?: string[];
  wardrobe?: string;
  labels?: string[];
};
export const fresh = (name = "游客", grade = 3): Profile => ({
  name,
  grade,
  favs: [],
  days: [],
  log: [],
  wrong: [],
  packs: [],
  until: 0,
  used: [],
});
export const daily: Game = {
  id: -1,
  title: "每日数学挑战",
  subject: "数学",
  min: 1,
  max: 9,
  mode: "quiz",
  desc: "每天 10 道数学题，答对 8 道就能升起通关旗。",
};
export function finish(p: Profile, r: Result, bad: Q[], ok: Q[]): Profile {
  const days = p.days.includes(r.date) ? p.days : [...p.days, r.date];
  const gift =
    days.length === p.days.length
      ? 0
      : days.length === 30
        ? 7
        : [3, 15].includes(days.length)
          ? 3
          : 0;
  const wrong = p.wrong.filter(
    (q) =>
      ![...ok, ...bad].some((x) => x.text === q.text && x.answer === q.answer),
  );
  return {
    ...p,
    days,
    until: gift ? Math.max(Date.now(), p.until) + gift * 86400000 : p.until,
    log: [r, ...p.log].slice(0, 1000),
    wrong: [...bad, ...wrong].slice(0, 500),
  };
}
