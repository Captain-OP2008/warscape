export interface ChapterLink {
  id: string;
  no: string;
  label: string;
  en: string;
  desc: string;
}

export interface ChapterGroup {
  id: string;
  label: string;
  en: string;
  chapters: ChapterLink[];
}

export const chapterGroups: ChapterGroup[] = [
  {
    id: 'foundations',
    label: 'I · 认识战争',
    en: 'FOUNDATIONS',
    chapters: [
      { id: 'evolution', no: '01', label: '战争演进', en: 'EVOLUTION', desc: '五个时代，一条从血肉到算法的主线' },
      { id: 'domains', no: '02', label: '七域战场', en: 'DOMAINS', desc: '陆、海、空、天、电磁、网络、认知' },
      { id: 'arsenal', no: '03', label: '武器图谱', en: 'ARSENAL', desc: '12 份武器深度档案与真实照片' },
      { id: 'encyclopedia', no: '04', label: '装备百科', en: 'ENCYCLOPEDIA', desc: '100 个装备家族、889 个型号与改型' },
    ],
  },
  {
    id: 'understanding',
    label: 'II · 理解战争',
    en: 'UNDERSTANDING',
    chapters: [
      { id: 'battles', no: '05', label: '战史复盘', en: 'BATTLE STUDIES', desc: '17 场决定性战役的完整档案' },
      { id: 'commanders', no: '06', label: '将星录', en: 'COMMANDERS', desc: '20 位统帅的用兵之道与争议' },
      { id: 'thinkers', no: '07', label: '战略思想', en: 'STRATEGIC THOUGHT', desc: '12 位思想家与 8 个当代作战概念' },
      { id: 'killchain', no: '08', label: '杀伤链', en: 'KILL CHAIN', desc: '从 F2T2EA 到杀伤网的动态推演' },
    ],
  },
  {
    id: 'analysis',
    label: 'III · 衡量与推演',
    en: 'ANALYSIS & SIMULATION',
    chapters: [
      { id: 'balance', no: '09', label: '力量天平', en: 'BALANCE', desc: '军费、兵力、核弹头与负担的四组数据' },
      { id: 'wargame', no: '10', label: '战争实验室', en: 'WAR LAB', desc: '兰彻斯特方程、饱和攻击与后勤压力' },
      { id: 'geography', no: '11', label: '战略地理', en: 'GEOGRAPHY', desc: '12 条咽喉要道与它们的军事逻辑' },
      { id: 'industry', no: '12', label: '军工后勤', en: 'INDUSTRY & LOGISTICS', desc: '17 家军工旗舰与 6 条后勤法则' },
      { id: 'future', no: '13', label: '未来战场', en: 'FUTURE', desc: '7 项技术趋势与 2035 虚构情景' },
    ],
  },
  {
    id: 'reflection',
    label: 'IV · 人文与素养',
    en: 'HUMANITIES & LITERACY',
    chapters: [
      { id: 'archive', no: 'I', label: '影像档案', en: 'ARCHIVE', desc: '6 幅真实影像的视觉间奏' },
      { id: 'law', no: '14', label: '战争与法', en: 'LAWS OF WAR', desc: '10 项核心规则、12 个节点与 5 个情境' },
      { id: 'glossary', no: '15', label: '军事词库', en: 'GLOSSARY', desc: '96 个高频概念的即时检索手册' },
      { id: 'quiz', no: '16', label: '素养自测', en: 'SELF ASSESSMENT', desc: '16 道题检验你的军事素养' },
    ],
  },
];

export const chapters: ChapterLink[] = chapterGroups.flatMap((g) => g.chapters);

const primaryIds = ['evolution', 'encyclopedia', 'battles', 'commanders', 'thinkers', 'balance', 'wargame', 'future'];

export const primaryNav: ChapterLink[] = primaryIds
  .map((id) => chapters.find((c) => c.id === id))
  .filter((c): c is ChapterLink => Boolean(c));
