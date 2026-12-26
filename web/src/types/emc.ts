export type ReviewStatus = 'verified' | 'draft';

export type StandardLayer =
  | 'general'
  | 'collateral'
  | 'environment'
  | 'basic-emission'
  | 'basic-immunity';

export interface StandardEntry {
  id: string;
  code: string;
  shortName: string;
  title: string;
  layer: StandardLayer;
  region: 'CN' | 'INTL';
  baseIec: string;
  status: 'active' | 'active_recommend_new' | 'deprecated' | 'pending';
  statusLabel: string;
  publishDate: string;
  effectiveDate: string;
  summary: string;
  keyNote: string;
  driveRef: string;
  reviewStatus: ReviewStatus;
}

export interface StandardLayerDef {
  id: StandardLayer;
  label: string;
  description: string;
}

export interface StandardRelation {
  from: string;
  to: string;
  type: 'supplements' | 'cross-track' | 'overrides' | 'cites';
  label: string;
}

export interface TestItem {
  id: string;
  code: string;
  nameZh: string;
  nameEn: string;
  category: 'emission' | 'immunity';
  baseStandardId: string;
  labSceneId: string | null;
  labModeId?: string;
  synonyms: string[];
  oneLiner: string;
  yy9706: {
    allOrSplit: 'all' | 'split';
    generalLevel: string;
    lifeSupportLevel: string;
    nonLifeSupportLevel: string;
    clause: string;
    sourceRef: string;
    reviewStatus: ReviewStatus;
  };
  iecEd41: {
    level: string;
    clause: string;
    sourceRef: string;
    reviewStatus: ReviewStatus;
  };
  conditions: string[];
  exceptions: string[];
  learn: {
    level1: string;
    level2: string;
    level3: string;
  };
}

export type DifficultyTier = 'l1' | 'l2' | 'l3';

export interface LabModeDef {
  id: string;
  label: string;
  badge: string;
  summary: string;
}

export interface LabDimensionDef {
  id: string;
  label: string;
  clause: string;
  detail: string;
}

export interface LabComponentDef {
  id: string;
  name: string;
  tag: string;
  clause: string;
  reviewStatus: ReviewStatus;
  levels: Record<DifficultyTier, string>;
}

export interface LabSceneConfig {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  relatedTestIds: string[];
  modes: LabModeDef[];
  dimensions: LabDimensionDef[];
  components: LabComponentDef[];
}
