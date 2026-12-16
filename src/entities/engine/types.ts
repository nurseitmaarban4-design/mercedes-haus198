export interface EngineStep {
  n: number;
  title: string;
  text: string;
  hotspots: string[];
}

export interface EnginePartInfo {
  name: string;
  meta: string;
  text: string;
}

export type ViewMode = 'scroll' | 'exploded' | 'assembled';
