export interface PlayerProfile {
  id: string;
  name: string;
  handedness: "Right" | "Left";
  style: string; // e.g. "Aggressive Opening Batsman", "Technical Middle-order Anchor", "Spin-crusher and Power-Hitter"
  strengths: string[];
  weaknesses: string[];
}

export interface BowlerProfile {
  id: string;
  name: string;
  style: "Fast-Medium Swing" | "Express Pace & Yorker Spearhead" | "Right-arm Off-spin" | "Left-arm Inswing Fast" | "Leg-spin & Googly Specialist";
  arm: "Right" | "Left";
  strengths: string[];
  weaknesses: string[];
}

export interface PitchCondition {
  id: string;
  name: string;
  description: string;
  spinAssistance: number;  // 0 to 1
  seamAssistance: number;  // 0 to 1
  bounceFactor: number;    // 0 to 1
}

export interface WeatherCondition {
  id: string;
  name: string;
  description: string;
  swingModifier: number;   // 0 to 1
  gripModifier: number;    // 0 to 1 (negative or positive)
}

export interface Fielder {
  id: string;
  name: string;
  x: number; // 0 to 100 relative to infield center
  y: number; // 0 to 100 relative to infield center
  isDeep: boolean;
  sectorName: string;
}

export interface MatchContext {
  teamBatting: string;
  teamBowling: string;
  runsNeeded: number;
  ballsRemaining: number;
}

export interface ScenarioPreset {
  id: string;
  name: string;
  matchContext: MatchContext;
  batter: PlayerProfile;
  bowler: BowlerProfile;
  pitch: PitchCondition;
  weather: WeatherCondition;
}

export interface ProbabilityMetrics {
  winProbability: number;      // percentage
  boundaryLikelihood: number;  // percentage
  wicketProbability: number;   // percentage
}

export interface BallOutcome {
  runs: number;
  event: string; // "Wicket (Caught)", "Wicket (Bowled)", "Run", "Boundary 4", "Boundary 6", "Dot ball"
  commentary: string;
  shotSector: string;
}
