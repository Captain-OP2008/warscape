export type EquipCategory = 'infantry' | 'land' | 'sea' | 'air' | 'missile' | 'strategic';
export type EquipEra = 'ancient' | 'powder' | 'industrial' | 'wwii' | 'cold' | 'modern';

export interface EquipmentVariant {
  name: string;
  note: string;
}

export interface EquipmentSpec {
  label: string;
  value: string;
}

export interface EquipmentDeepDive {
  title: string;
  en: string;
  paragraphs: string[];
}

export interface Equipment {
  id: string;
  name: string;
  en: string;
  category: EquipCategory;
  era: EquipEra;
  country: string;
  countryCode: string;
  years: string;
  status: string;
  summary: string;
  overview: string[];
  specs: EquipmentSpec[];
  variants: EquipmentVariant[];
  legacy: string;
  tags: string[];
  /** 深度解析：大幅扩充的装备介绍（研发、技术、实战、争议） */
  deepDive?: EquipmentDeepDive[];
  /** 用于检索真实照片的关键词 */
  imageQuery: string;
  imageAlt?: string;
}

export const equipCategoryMeta: Record<EquipCategory, { label: string; en: string; color: string }> = {
  infantry: { label: '单兵武器', en: 'INFANTRY', color: '#c9ef67' },
  land: { label: '陆战装备', en: 'LAND', color: '#ff8a4c' },
  sea: { label: '海战装备', en: 'SEA', color: '#78b7a4' },
  air: { label: '空战装备', en: 'AIR', color: '#f0a05a' },
  missile: { label: '导弹与防空', en: 'MISSILE & AD', color: '#ff5b2e' },
  strategic: { label: '天基与战略', en: 'SPACE & STRATEGIC', color: '#b9a6ff' },
};

export const equipEraMeta: Record<EquipEra, { label: string; en: string; short: string }> = {
  ancient: { label: '古代与中世纪', en: 'ANCIENT & MEDIEVAL', short: '前3000—15世纪' },
  powder: { label: '火药时代', en: 'BLACK POWDER', short: '15—19世纪' },
  industrial: { label: '工业化战争', en: 'INDUSTRIAL WAR', short: '19世纪—1918' },
  wwii: { label: '两次世界大战', en: 'WORLD WARS', short: '1919—1945' },
  cold: { label: '冷战', en: 'COLD WAR', short: '1946—1991' },
  modern: { label: '当代', en: 'CONTEMPORARY', short: '1991—至今' },
};
