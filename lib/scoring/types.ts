export type DimensionKey =
  | "ratings"
  | "completeness"
  | "photos"
  | "amenities"
  | "host"
  | "flexibility"
  | "pricing"
  | "sentiment";

export interface DimensionScore {
  key: DimensionKey;
  label: string;
  score: number; // 0-100
  weight: number; // decimal, e.g. 0.25
  issues: string[];
  wins: string[];
  icon: string; // lucide icon name
}

export interface ScoreResult {
  overallScore: number;
  dimensions: Record<DimensionKey, DimensionScore>;
}

export interface RecommendationItem {
  headline: string;
  why: string;
  how: string;
  impact: "High" | "Medium" | "Low";
}

export interface RecommendationSheet {
  criticalIssues: RecommendationItem[];
  quickWins: RecommendationItem[];
  longTermImprovements: RecommendationItem[];
}
