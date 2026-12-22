export interface ArchivePhoto {
  id: string;
  no: string;
  tag: string;
  title: string;
  subtitle: string;
  year: string;
  credit: string;
  license: string;
  src: string;
  alt: string;
  short: string;
  body: string[];
  thought: string;
}

export const archivePhotos: ArchivePhoto[] = [
  {
    id: 'tank-fire',
    no: '01',
    tag: '陆战 · 火力',
    title: '开火的瞬间',
    subtitle: 'MAIN BATTLE TANK · LIVE FIRE',
    year: '2021',
    credit: 'Art Guzman / Pexels',
    license: 'Pexels License',
    src: '/images/archive/tank-fire.webp',
    alt: '一辆主战坦克在野外开火，炮口喷出巨大的火焰与烟尘',
    short: '钢铁的暴力，被压缩进零点几秒。',
    body: [
      '一辆主战坦克在野外进行实弹射击。炮口焰、冲击波与烟尘在瞬间占据了画面的大部分——这是陆战中最具象征性的画面之一，也是现代火炮与装甲技术结合的极致体现。',
      '但镜头没有拍到的是它背后的体系：侦察无人机提供的目标坐标、数据链传递的射击诸元、后勤车队运送的弹药与油料，以及掩护它免受无人机与攻顶弹药威胁的防空和电子战力量。坦克依然是陆战的核心突击平台，却越来越难以“单独”生存。',
    ],
    thought: '武器越强大，越需要被约束在规则与责任之中。',
  },
  {
    id: 'carrier-sunset',
    no: '02',
    tag: '海战 · 存在',
    title: '浮动的国土',
    subtitle: 'AIRCRAFT CARRIER AT DUSK',
    year: '2026',
    credit: 'Soly Moses / Pexels',
    license: 'Pexels License',
    src: '/images/archive/carrier-sunset.webp',
    alt: '日落时分停泊在圣迭戈湾的航空母舰，甲板与舰岛被夕阳染成金色',
    short: '一艘航母停泊在圣迭戈湾，日落把甲板染成金色。',
    body: [
      '画面中是一艘停泊在圣迭戈湾的航空母舰。夕阳、舰岛与飞行甲板构成了一幅近乎宁静的画面——但航母存在的意义，恰恰在于把这种“宁静的甲板”变成远离本土的空中力量投送枢纽。',
      '航母从不单独行动。一个航母打击群通常包括航母、舰载机联队、驱逐舰、巡洋舰、攻击型核潜艇与补给舰；真正决定其战斗力的，是舰载机出动率、预警与电子战支援、反潜能力，以及能否在对手反舰弹道导弹与潜艇威胁之外安全活动。',
    ],
    thought: '一艘航母可以展示力量，也可以运送救援；同一件工具，取决于使用它的政治目的。',
  },
  {
    id: 'pilot-cockpit',
    no: '03',
    tag: '空战 · 人',
    title: '座舱里的那个人',
    subtitle: 'THE HUMAN IN THE LOOP',
    year: '2026',
    credit: 'Magda Ehlers / Pexels',
    license: 'Pexels License',
    src: '/images/archive/pilot-cockpit.webp',
    alt: '一名飞行员坐在战斗机座舱内，手中拿着飞行头盔，侧脸望向座舱仪表',
    short: '飞行员手持头盔，准备进入战斗机的驾驶舱。',
    body: [
      '一名飞行员坐在战斗机座舱内，手里拿着头盔。无论航电如何先进、传感器如何融合、人工智能如何辅助，按下发射按钮的仍然是人；承受过载、判断真伪、承担后果的，也仍然是人。',
      '这也是“人在回路（Human-in-the-Loop）”讨论的核心：当算法建议越来越快、越来越准，人类是否还有足够的时间与信息去质疑它？自主系统的伦理、问责与指挥控制，正在成为比技术本身更棘手的问题。',
    ],
    thought: '把决定权完全交给机器，不只是技术问题，更是政治与道德问题。',
  },
  {
    id: 'soldiers-light',
    no: '04',
    tag: '人 · 代价',
    title: '光与影之间',
    subtitle: 'THE HUMAN COST',
    year: '2021',
    credit: 'Vinay Verma / Pexels',
    license: 'Pexels License',
    src: '/images/archive/soldiers-light.webp',
    alt: '全副武装的士兵剪影站在强烈的金色光束中，画面左侧是钨丝灯般的暖色窗格',
    short: '士兵的剪影被金色光束切开黑暗。',
    body: [
      '士兵的剪影被强烈的光束照亮，步枪与头盔只剩下轮廓。在兵棋推演与数据图表里，他们往往被简化为一个个图标或数字；但在现实里，每一个图标背后都是一个具体的人，以及一个等待他回家的家庭。',
      '克劳塞维茨说，战争是政治以另一种手段的延续。但承担战争代价的，几乎从来不是制定战略的人，而是这些站在光与影之间的普通士兵与平民。',
    ],
    thought: '研究战争的第一步，是永远不要把伤亡数字只当作数字。',
  },
  {
    id: 'drones-tarmac',
    no: '05',
    tag: '无人系统 · 未来',
    title: '无人时代的地面',
    subtitle: 'UNMANNED SYSTEMS ON THE TARMAC',
    year: '2023',
    credit: 'Osman Özavcı / Pexels',
    license: 'Pexels License',
    src: '/images/archive/drones-tarmac.webp',
    alt: '土耳其伊斯坦布尔的一处机场停机坪上停放着多架军用无人机，一名地勤人员从旁走过',
    short: '伊斯坦布尔停机坪上的军用无人机与地勤人员。',
    body: [
      '土耳其伊斯坦布尔的一处停机坪上，多种军用无人机并排停放，一名地勤人员从旁走过。无人机把空中力量从“少数精英飞行员的领域”变成了可规模化生产、可消耗、可出口的工业产品。',
      '从察打一体无人机到巡飞弹、FPV 穿越机与“忠诚僚机”，成本与数量的逻辑正在改写空战。但无人机同样脆弱：通信链路可被干扰，卫星导航可被欺骗，自主识别可能出错。未来空中力量的竞争，不只是平台性能，更是产能、算法与抗干扰能力的竞争。',
    ],
    thought: '当一架无人机的价格低于一枚拦截弹，战争的成本公式就被永久改写了。',
  },
  {
    id: 'blue-marble',
    no: '06',
    tag: '太空 · 家园',
    title: '从约 29,000 公里外看',
    subtitle: 'THE BLUE MARBLE · APOLLO 17',
    year: '1972',
    credit: 'NASA / Apollo 17 宇航员',
    license: 'Public Domain（公共领域）',
    src: '/images/archive/blue-marble.webp',
    alt: '阿波罗 17 号拍摄的“蓝色弹珠”地球全景，非洲大陆与海洋、云层清晰可见',
    short: '阿波罗 17 号拍摄的“蓝色弹珠”，人类共同的家园。',
    body: [
      '1972 年 12 月 7 日，阿波罗 17 号飞船在前往月球的途中拍下了这张后来被称为“蓝色弹珠（The Blue Marble）”的照片。在黑色宇宙的衬托下，地球没有国界、没有军队，只有海洋、云层与一块完整的大陆。',
      '今天，卫星让军队看得更远、通信更快、打击更准；但同一批天基系统也让我们第一次如此清楚地看到：人类共享同一颗脆弱而有限的星球。太空既是新的作战域，也是提醒我们克制的一面镜子。',
    ],
    thought: '从足够远的地方看，所有战争都发生在一个小小的、蓝色的家里。',
  },
];

export const archiveNote =
  '影像说明：本栏目图片来自 Pexels（依据 Pexels License 免费使用）与 NASA（公共领域），仅用于科普与审美表达。部分照片拍摄于训练、航展、港口停泊或展示场景，不代表具体历史事件、冲突或任何政治立场。';
