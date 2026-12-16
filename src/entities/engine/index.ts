import engineJson from '@/data/engine.json';
import type { EnginePartInfo, EngineStep } from './types';

export const engineSteps = engineJson.steps as EngineStep[];
export const engineFacts = engineJson.facts as { k: string; v: string }[];
export const enginePartInfo = engineJson.parts as Record<string, EnginePartInfo>;

export * from './types';
export { ASSEMBLY, STEP_COUNT, stepAt, poseAt, windowsFor, type PartPlan } from './assembly';
