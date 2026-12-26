import type { LabSceneBuilder } from './sceneTypes';
import { buildChamber3m } from './buildChamber3m';
import { buildEsdBench } from './buildEsdBench';
import { buildCePowerBench } from './buildCePowerBench';
import { buildConductedImmunityBench } from './buildConductedImmunityBench';
import { buildMagneticLab } from './buildMagneticLab';

/**
 * Extensible 3D Lab Scene Registry (v1.5 — 100% test-item coverage).
 * To add a new lab:
 * 1. Add data/labs/<scene-id>.json
 * 2. Implement build<SceneName>.ts returning LabSceneController
 * 3. Register it in SCENE_BUILDERS below.
 */
export const SCENE_BUILDERS: Record<string, LabSceneBuilder> = {
  'chamber-3m': buildChamber3m,
  'esd-bench': buildEsdBench,
  'ce-power-bench': buildCePowerBench,
  'conducted-immunity-bench': buildConductedImmunityBench,
  'magnetic-lab': buildMagneticLab,
};
