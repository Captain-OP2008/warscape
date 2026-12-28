export interface EraImage {
  src: string;
  tag: string;
  caption: string;
  alt: string;
  note: string;
  credit: string;
  sourceUrl: string;
}

export const eraImages: Record<string, EraImage> = {
  blade: {
    src: 'images/eras/blade.webp',
    tag: '冷兵器时代 · 实物遗迹',
    caption: '秦始皇陵兵马俑一号坑（实拍）',
    alt: '秦始皇陵兵马俑一号坑实拍：成排陶俑与陶马排列在遗址坑中',
    note: '兵马俑是秦始皇陵的陪葬军阵，并非实战场景；但成排的步兵、战车与陶马，直观呈现了冷兵器时代“组织、标准化与纪律”如何构成军队战斗力的核心。',
    credit: '百度资讯',
    sourceUrl: 'http://mbd.baidu.com/newspage/data/dtlandingsuper?nid=dt_4986797717127295970',
  },
  powder: {
    src: 'images/eras/powder.webp',
    tag: '火药时代 · 实物陈列',
    caption: '明代红夷大炮（博物馆陈列实拍）',
    alt: '博物馆中陈列的明代红夷大炮实物，大型青铜炮身架在炮车上',
    note: '红夷大炮是明末引进并仿制的长身管前装滑膛炮。火药把化学能转化为远距离破坏力，使城堡、舰队与步兵阵形的攻防逻辑被重新改写。',
    credit: '百度百科',
    sourceUrl: 'http://baike.baidu.com/item/%E7%BA%A2%E8%A1%A3%E5%B0%86%E5%86%9B%E7%82%AE/23111010',
  },
  machine: {
    src: 'images/eras/machine.webp',
    tag: '机械化战争 · 历史照片',
    caption: '1943 年，斯大林格勒前线推进的 T-34 坦克',
    alt: '1943 年黑白历史照片：一辆 T-34 坦克在积雪与硝烟中推进',
    note: 'T-34 把履带机动、倾斜装甲与相对简单的量产工艺结合起来，是工业化总体战的代表：胜负不仅在前线，也在工厂、铁路与石油之中。',
    credit: '百度资讯',
    sourceUrl: 'https://mbd.baidu.com/newspage/data/dtlandingsuper?nid=dt_4982926748858720475',
  },
  info: {
    src: 'images/eras/info.webp',
    tag: '信息化战争 · 装备实拍',
    caption: '空警-500 预警机飞行资料图',
    alt: '空警-500 预警机在蓝天中飞行：机背上方架设圆盘形雷达罩，采用四台涡桨发动机，机身可见中国空军军徽与编号 30472',
    note: '空警-500 以运-9 涡桨飞机为平台，机背圆盘雷达罩内装有多面有源相控阵雷达。预警机把雷达探测、指挥控制与数据链搬上空中——平台只是节点，真正被争夺的是“谁先看见、谁先决策”，这正是信息化战争的核心变量。',
    credit: '百家号',
    sourceUrl: 'http://baijiahao.baidu.com/s?id=1832180195344741736&wfr=spider&for=pc',
  },
  smart: {
    src: 'images/eras/smart.webp',
    tag: '智能化战争 · 无人系统实拍',
    caption: '常州公安警用四足机器人（实拍资料图）',
    alt: '一台背部搭载传感器与设备的四足机器人在道路上行走，机身印有“常州公安”字样',
    note: '四足机器人已在警用巡逻、安防与巡检场景落地，也被多国军队试验用于侦察、运输与武装载荷。它只是无人系统的一角：无人机、巡飞弹与自主算法正把平台从“遥控工具”推向“协同节点”，但智能化战争仍是进行中的转型。',
    credit: '百度资讯',
    sourceUrl: 'https://mbd.baidu.com/newspage/data/dtlandingsuper?nid=dt_4385281405080805289',
  },
};
