import type { EquipCategory, EquipEra, Equipment } from './equipmentTypes';
import { equipCategoryMeta, equipEraMeta } from './equipmentTypes';
import { equipmentImages, type EquipmentImage, type EquipmentImageKind } from './equipmentImages';
import { equipmentNewImages } from './equipmentNewImages';
import { variantImages, type VariantImage } from './equipmentVariantImages';
import { infantryEquipment } from './equipmentInfantry';
import { landEquipment } from './equipmentLand';
import { seaEquipment } from './equipmentSea';
import { airEquipment } from './equipmentAir';
import { missileEquipment } from './equipmentMissile';
import { strategicEquipment } from './equipmentStrategic';
import { extraVariantsA, deepDivesA } from './equipmentExtraA';
import { extraVariantsB, deepDivesB } from './equipmentExtraB';
import { newEquipmentA } from './equipmentNewA';
import { newEquipmentB } from './equipmentNewB';
import { newEquipmentC } from './equipmentNewC';

export interface EquipmentEntry extends Equipment {
  no: string;
  image: EquipmentImage;
  /** 与 variants 下标对齐的子型号真实图片；无图时为 null（界面回退到家族主图） */
  variantImages: (VariantImage | null)[];
}

export const equipCategoryOrder: EquipCategory[] = ['infantry', 'land', 'sea', 'air', 'missile', 'strategic'];
export const equipEraOrder: EquipEra[] = ['ancient', 'powder', 'industrial', 'wwii', 'cold', 'modern'];

const extraVariants = { ...extraVariantsA, ...extraVariantsB };
const deepDives = { ...deepDivesA, ...deepDivesB };

const baseRaw: Equipment[] = [
  ...infantryEquipment,
  ...landEquipment,
  ...seaEquipment,
  ...airEquipment,
  ...missileEquipment,
  ...strategicEquipment,
];

const mergedBase: Equipment[] = baseRaw.map((e) => {
  const add = extraVariants[e.id] ?? [];
  const dives = deepDives[e.id] ?? [];
  return {
    ...e,
    variants: add.length ? [...e.variants, ...add] : e.variants,
    deepDive: [...(e.deepDive ?? []), ...dives],
  };
});

const rawEquipment: Equipment[] = [...mergedBase, ...newEquipmentA, ...newEquipmentB, ...newEquipmentC];

const fallbackImage: EquipmentImage = {
  src: 'images/equipment/t34.webp',
  credit: '公开资料',
  sourceUrl: '',
};

export const equipment: EquipmentEntry[] = [...rawEquipment]
  .sort((a, b) => {
    const eraDiff = equipEraOrder.indexOf(a.era) - equipEraOrder.indexOf(b.era);
    if (eraDiff !== 0) return eraDiff;
    const catDiff = equipCategoryOrder.indexOf(a.category) - equipCategoryOrder.indexOf(b.category);
    if (catDiff !== 0) return catDiff;
    return rawEquipment.indexOf(a) - rawEquipment.indexOf(b);
  })
  .map((e, i) => ({
    ...e,
    no: `E-${String(i + 1).padStart(3, '0')}`,
    image: equipmentImages[e.id] ?? equipmentNewImages[e.id] ?? fallbackImage,
    variantImages: e.variants.map((_, idx) => variantImages[e.id]?.[idx] ?? null),
  }));

export const equipmentStats = {
  families: equipment.length,
  variants: equipment.reduce((sum, e) => sum + e.variants.length, 0),
  variantsWithImage: equipment.reduce(
    (sum, e) => sum + e.variantImages.filter((img) => Boolean(img)).length,
    0,
  ),
  categories: equipCategoryOrder.length,
  eras: equipEraOrder.length,
  countries: new Set(equipment.map((e) => e.countryCode)).size,
};

export { equipCategoryMeta, equipEraMeta };
export type { EquipCategory, EquipEra, Equipment, EquipmentImage, EquipmentImageKind };
