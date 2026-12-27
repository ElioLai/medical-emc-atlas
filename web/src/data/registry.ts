import { englishText } from '../i18n/locale';
import standardsData from '@data/standards.json';
import relationsData from '@data/relations.json';
import testItemsData from '@data/test-items.json';
import chamber3mData from '@data/labs/chamber-3m.json';
import esdBenchData from '@data/labs/esd-bench.json';
import cePowerData from '@data/labs/ce-power-bench.json';
import conductedImmunityData from '@data/labs/conducted-immunity-bench.json';
import magneticLabData from '@data/labs/magnetic-lab.json';
import type {
  LabSceneConfig,
  StandardEntry,
  StandardLayerDef,
  StandardRelation,
  TestItem,
} from '../types/emc';

export const STANDARDS: StandardEntry[] = standardsData.standards as StandardEntry[];
export const LAYERS: StandardLayerDef[] = relationsData.layers as StandardLayerDef[];
export const RELATIONS: StandardRelation[] = relationsData.relations as StandardRelation[];
export const TEST_ITEMS: TestItem[] = testItemsData.items as TestItem[];
export const LAB_SCENES: LabSceneConfig[] = [
  chamber3mData as LabSceneConfig,
  esdBenchData as LabSceneConfig,
  cePowerData as LabSceneConfig,
  conductedImmunityData as LabSceneConfig,
  magneticLabData as LabSceneConfig,
];

export const DATA_UPDATED_AT: string = testItemsData.updatedAt;

export const STANDARD_MAP = new Map<string, StandardEntry>(
  STANDARDS.map((s) => [s.id, s])
);

export const LAB_SCENE_MAP = new Map<string, LabSceneConfig>(
  LAB_SCENES.map((l) => [l.id, l])
);

export function searchTestItems(query: string): TestItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return TEST_ITEMS;
  const terms = q.split(/\s+/).filter(Boolean);
  return TEST_ITEMS.filter((item) => {
    const baseStd = STANDARD_MAP.get(item.baseStandardId);
    const haystack = [
      item.code,
      item.nameZh,
      item.nameEn,
      item.oneLiner,
      ...item.synonyms,
      item.yy9706.generalLevel,
      item.yy9706.lifeSupportLevel,
      item.yy9706.clause,
      item.iecEd41.level,
      item.iecEd41.clause,
      baseStd?.code ?? '',
      baseStd?.baseIec ?? '',
    ]
      .flatMap(value => [value, englishText(value)])
      .join(' ')
      .toLowerCase();
    return terms.every((t) => haystack.includes(t));
  });
}
