import {
  PlayerProfile,
  BowlerProfile,
  PitchCondition,
  WeatherCondition,
  ScenarioPreset,
  ProbabilityMetrics,
  BallOutcome,
  Fielder
} from "../types";

// Player Rosters
export const BATTERS: PlayerProfile[] = [
  {
    id: "virat-kohli",
    name: "Virat Kohli (IND)",
    handedness: "Right",
    style: "Technical Middle-Order Anchor",
    strengths: ["Cover Drive", "Wristy flick", "Pace bowler timing"],
    weaknesses: ["Outswing outside off-stump", "Early innings spinner spin"]
  },
  {
    id: "babar-azam",
    name: "Babar Azam (PAK)",
    handedness: "Right",
    style: "Elegant Stroke-Maker",
    strengths: ["On-side leg glance", "Crisp straight drives"],
    weaknesses: ["High spin googly", "Accurate express yorkers"]
  },
  {
    id: "heinrich-klaasen",
    name: "Heinrich Klaasen (SA)",
    handedness: "Right",
    style: "Spin-Crusher and Power-Hitter",
    strengths: ["Slog Sweep", "Lofted straight over spinners"],
    weaknesses: ["Moving express short balls", "Wide line yorkers"]
  },
  {
    id: "travis-head",
    name: "Travis Head (AUS)",
    handedness: "Left",
    style: "Ultra-Aggressive Pinch Hitter",
    strengths: ["Slash cut over point", "Pulling bouncers over square leg"],
    weaknesses: ["Moving outswing down corridors", "Left-arm spinners"]
  }
];

export const BOWLERS: BowlerProfile[] = [
  {
    id: "jasprit-bumrah",
    name: "Jasprit Bumrah (IND)",
    style: "Express Pace & Yorker Spearhead",
    arm: "Right",
    strengths: ["Toe-crushing yorker", "Disguised slower seamers", "Seam move"],
    weaknesses: ["Highly technical batting block", "Soft-hands strikes"]
  },
  {
    id: "shaheen-afridi",
    name: "Shaheen Afridi (PAK)",
    style: "Left-arm Inswing Fast",
    arm: "Left",
    strengths: ["Early swing", "Lethal full length targeting pads", "Wind assist"],
    weaknesses: ["Short-pitch cuts", "Spin friendly dry turners"]
  },
  {
    id: "rashid-khan",
    name: "Rashid Khan (AFG)",
    style: "Leg-spin & Googly Specialist",
    arm: "Right",
    strengths: ["Quick flatter googly", "Dusty pitch grip", "Searing sliders"],
    weaknesses: ["Heavy wet outfields", "High-power long-reach sweepers"]
  },
  {
    id: "mitchell-starc",
    name: "Mitchell Starc (AUS)",
    style: "Express Pace & Yorker Spearhead",
    arm: "Left",
    strengths: ["Express 145+ pace", "Scorching angle across", "Reverse swing"],
    weaknesses: ["Width-heavy cut shot targets", "Over-stretching lengths"]
  }
];

// Environments
export const PITCH_CONDITIONS: PitchCondition[] = [
  {
    id: "green",
    name: "Green Grass Pitch",
    description: "Slight grass cover. High lateral seam movement and swing assistance for quick pacers.",
    spinAssistance: 0.1,
    seamAssistance: 0.9,
    bounceFactor: 0.75
  },
  {
    id: "dusty",
    name: "Dusty Turning Pitch",
    description: "Dry, rough surface with crack lines. Extreme turn and variable bounce for spinners.",
    spinAssistance: 0.95,
    seamAssistance: 0.2,
    bounceFactor: 0.5
  },
  {
    id: "flat",
    name: "Flat Batting Highway",
    description: "Hard, flat surface with zero grass or cracks. Perfect bounce. Bowlers' nightmare.",
    spinAssistance: 0.2,
    seamAssistance: 0.25,
    bounceFactor: 0.85
  },
  {
    id: "wet",
    name: "Damp Pitch & Slow Outfield",
    description: "Moisture trapped in turf. Low bounce, sluggish outfield, ball gets heavy and slow.",
    spinAssistance: 0.4,
    seamAssistance: 0.5,
    bounceFactor: 0.45
  }
];

export const WEATHERS: WeatherCondition[] = [
  {
    id: "overcast",
    name: "Overcast & Heavy Clouds",
    description: "Heavy atmospheric pressure encouraging late swing. Lethal for pace attack.",
    swingModifier: 0.9,
    gripModifier: 0.1
  },
  {
    id: "sunny",
    name: "Sunny & Lightning Fast Outfield",
    description: "No swing, baking turf, ball speeds across grass quickly. Favores batters.",
    swingModifier: 0.1,
    gripModifier: 0.0
  },
  {
    id: "humid",
    name: "Humid & Sticky Muggy Atmosphere",
    description: "Assists lateral movement, but spinners struggle to grip a sweaty, slick ball.",
    swingModifier: 0.7,
    gripModifier: -0.4
  },
  {
    id: "windy",
    name: "Gale-force Wind Gusts",
    description: "Unpredictable wind moves ball in the air. Hitting boundaries against the wind is risky.",
    swingModifier: 0.6,
    gripModifier: 0.2
  }
];

// Scenario Presets
export const SCENARIOS: ScenarioPreset[] = [
  {
    id: "ind-vs-pak",
    name: "T20 Classic: India vs Pakistan",
    matchContext: {
      teamBatting: "Pakistan",
      teamBowling: "India",
      runsNeeded: 14,
      ballsRemaining: 6
    },
    batter: BATTERS[1], // Babar Azam
    bowler: BOWLERS[0], // Jasprit Bumrah
    pitch: PITCH_CONDITIONS[2], // Flat Highway
    weather: WEATHERS[1] // Sunny
  },
  {
    id: "ashes-spin-trap",
    name: "Ashes Clutch: Spin Trap Trap",
    matchContext: {
      teamBatting: "Australia",
      teamBowling: "England (Spin Guest Rashid Khan)",
      runsNeeded: 9,
      ballsRemaining: 12
    },
    batter: BATTERS[3], // Travis Head
    bowler: BOWLERS[2], // Rashid Khan
    pitch: PITCH_CONDITIONS[1], // Dusty Turning Pitch
    weather: WEATHERS[0] // Overcast
  },
  {
    id: "green-swing-frenzy",
    name: "Overcast Battle: South Africa vs Pak",
    matchContext: {
      teamBatting: "South Africa",
      teamBowling: "Pakistan",
      runsNeeded: 18,
      ballsRemaining: 12
    },
    batter: BATTERS[2], // Heinrich Klaasen
    bowler: BOWLERS[1], // Shaheen Afridi
    pitch: PITCH_CONDITIONS[0], // Green Grass
    weather: WEATHERS[0] // Overcast
  }
];

// Helper to determine sector corresponding to a targeted batting shot
export function getShotTargetSector(shot: string): { sectorName: string; alternativeSectors: string[] } {
  switch (shot) {
    case "Aggressive Cover Drive":
      return { sectorName: "Extra Cover", alternativeSectors: ["Covers / Extra Cover / Point", "Off Straight V (Long Off / Mid-Off)"] };
    case "Slog Sweep":
      return { sectorName: "Mid-Wicket / Cow Corner", alternativeSectors: ["Square Leg", "Leg Straight V (Long On / Mid-On)"] };
    case "Lofted Straight Drive":
      return { sectorName: "Off Straight V (Long Off / Mid-Off)", alternativeSectors: ["Leg Straight V (Long On / Mid-On)", "Extra Cover"] };
    case "Rotate Strike / Tap & Run":
      return { sectorName: "Extra Cover", alternativeSectors: ["Square Leg", "Point / Gully"] }; // placement strategy
    case "Upper Cut / Hook":
      return { sectorName: "Third Man / Slips", alternativeSectors: ["Fine Leg / Behind Wicket", "Point / Gully"] };
    case "Defensive Block":
    default:
      return { sectorName: "Third Man / Slips", alternativeSectors: ["Point / Gully", "Extra Cover"] };
  }
}

// Check if a deep fielder is guarding a specific sector (fuzzy matching)
function isSectorGuarded(fielders: Fielder[], targetSec: string, alternativeSectors: string[]): boolean {
  // Convert standard labels to shorthand comparisons
  const normalize = (sec: string) => sec.toLowerCase();

  const primaryGuarded = fielders.some(
    (f) => f.isDeep && (normalize(f.sectorName).includes(normalize(targetSec)) || normalize(targetSec).includes(normalize(f.sectorName)))
  );

  if (primaryGuarded) return true;

  // Partial compatibility check on alternate fallback positions
  const altGuarded = fielders.some((f) => {
    if (!f.isDeep) return false;
    return alternativeSectors.some(
      (alt) => normalize(f.sectorName).includes(normalize(alt)) || normalize(alt).includes(normalize(f.sectorName))
    );
  });

  return altGuarded;
}

// Tactical Logic Core - Probability metrics updating instantly
export function calculateLiveProbabilities(
  batter: PlayerProfile,
  bowler: BowlerProfile,
  pitch: PitchCondition,
  weather: WeatherCondition,
  fielders: Fielder[],
  selectedLine: string,
  selectedLength: string,
  selectedShot: string,
  runsNeeded: number,
  ballsRemaining: number
): ProbabilityMetrics {
  // 1. Core Wicket Probability
  let baseWicket = 12.0;

  // Bowler synergy with pitch/weather
  if (bowler.style.includes("spin") && pitch.spinAssistance > 0.6) {
    baseWicket += 12;
  }
  if (bowler.style.includes("Inswing") || bowler.style.includes("Swing")) {
    if (weather.swingModifier > 0.6) {
      baseWicket += 10;
    }
    if (pitch.seamAssistance > 0.6) {
      baseWicket += 8;
    }
  }

  // Delivery Line & Length match-up with shot style
  if (selectedLength === "Yorker") {
    if (selectedShot === "Slog Sweep" || selectedShot === "Upper Cut / Hook") {
      baseWicket += 22; // Extreme risk of bowled/LBW!
    } else if (selectedShot === "Aggressive Cover Drive") {
      baseWicket += 12; // Hard to drive yorkers
    } else {
      baseWicket += 8;
    }
  }

  if (selectedLength === "Short Pitch") {
    if (selectedShot === "Aggressive Cover Drive" || selectedShot === "Lofted Straight Drive") {
      baseWicket += 18; // Mismatch can lead to pop-up catches
    } else if (selectedShot === "Upper Cut / Hook") {
      // Good fit, but high risk in the deep
      baseWicket += 5;
    }
  }

  if (selectedLine === "Outside Off" && batter.weaknesses.some((w) => w.toLowerCase().includes("outside off"))) {
    baseWicket += 10; // Batter vulnerability exploited
  }

  // Fielders density penalization
  const deepCount = fielders.filter((f) => f.isDeep).length;
  // Rule of cricket: fielding penalty for too many in deep in limited overs
  if (deepCount > 5) {
    baseWicket -= 8; // Penalty reduces execution efficiency
  } else if (deepCount <= 2) {
    // Too aggressive, few deep protections
    baseWicket += 2; // Caught in deep chances are lower, but close catches are higher
  }

  // Check if target sector has deep boundary rider
  const shotSectors = getShotTargetSector(selectedShot);
  const guarded = isSectorGuarded(fielders, shotSectors.sectorName, shotSectors.alternativeSectors);
  if (guarded && selectedShot !== "Defensive Block" && selectedShot !== "Rotate Strike / Tap & Run") {
    baseWicket += 15; // High chance of getting caught in the deep!
  }

  // Clamp wicket probability
  const wicketProbability = Math.min(Math.max(baseWicket, 3), 95);

  // 2. Core Boundary Likelihood
  let baseBoundary = 28.0;

  // Environment modifiers
  if (pitch.name.includes("Flat")) {
    baseBoundary += 15;
  }
  if (weather.name.includes("Sunny")) {
    baseBoundary += 10;
  }
  if (pitch.name.includes("Damp")) {
    baseBoundary -= 12; // Slow field
  }

  // Target sector gaps!
  if (!guarded) {
    baseBoundary += 20; // Massive gap exploited
  } else {
    baseBoundary -= 18; // Guarded boundary rider limits boundaries
  }

  // Stroke vs Bowling Compatibility
  if (selectedLength === "Full Pitch" && selectedShot === "Aggressive Cover Drive") {
    baseBoundary += 18; // Half volley driven
  }
  if (selectedLine === "Leg-stump" && selectedShot === "Slog Sweep") {
    baseBoundary += 20; // Leg-side boundary hit
  }
  if (selectedLength === "Yorker" && selectedShot !== "Rotate Strike") {
    baseBoundary -= 15; // Yorker reduces boundary percentage
  }
  if (selectedShot === "Defensive Block") {
    baseBoundary = 0.5; // Almost impossible
  }

  // Clamp boundary probability
  const boundaryLikelihood = Math.min(Math.max(baseBoundary, 0.5), 90);

  // 3. Core Win Probability (Bowling side defending)
  // Let's compute based on required run rate
  const runsPerBall = runsNeeded / Math.max(ballsRemaining, 1);
  let baseWinChance = 50.0;

  if (runsPerBall > 4) {
    baseWinChance = 94.0; // Over stumps, long shots
  } else if (runsPerBall > 2) {
    baseWinChance = 72.0;
  } else if (runsPerBall > 1.2) {
    baseWinChance = 55.0;
  } else if (runsPerBall <= 0.2) {
    baseWinChance = 2.0; // Batting needs almost nothing
  } else {
    baseWinChance = 25.0; // Hard to defend singles
  }

  // Adjust by bowler tactic strength
  baseWinChance += (wicketProbability * 0.25);
  baseWinChance -= (boundaryLikelihood * 0.2);

  // Field rule compliance bonus
  if (deepCount > 5) {
    baseWinChance -= 10; // Fielding penalty
  }

  const winProbability = Math.min(Math.max(baseWinChance, 1), 99);

  return {
    winProbability,
    boundaryLikelihood,
    wicketProbability
  };
}

// Simulate full-ball play engine
export function runBallSimulation(
  preset: ScenarioPreset,
  fielders: Fielder[],
  bowlingLine: string,
  bowlingLength: string,
  battingShot: string
): BallOutcome {
  const metrics = calculateLiveProbabilities(
    preset.batter,
    preset.bowler,
    preset.pitch,
    preset.weather,
    fielders,
    bowlingLine,
    bowlingLength,
    battingShot,
    preset.matchContext.runsNeeded,
    preset.matchContext.ballsRemaining
  );

  const shotSecs = getShotTargetSector(battingShot);
  const targetSectorName = shotSecs.sectorName;
  const isGuarded = isSectorGuarded(fielders, targetSectorName, shotSecs.alternativeSectors);

  // Let's roll a statistical output
  const roll = Math.random() * 100;

  // 1. Check for wicket event
  if (roll < metrics.wicketProbability) {
    // Determine wicket detail based on delivery length & shot
    if (bowlingLength === "Yorker" && Math.random() > 0.4) {
      return {
        runs: 0,
        event: "Wicket (Clean Bowled)",
        shotSector: "Stumps",
        commentary: `SCORCHER! ${preset.bowler.name} fires a blistering, toe-crushing yorker on ${bowlingLine}. ${preset.batter.name} tries to swing with ${battingShot} but misses completely! The stumps are shattered! Real masterclass execution.`
      };
    }

    if (isGuarded && Math.random() > 0.3) {
      const gFielder = fielders.find((f) => f.isDeep && f.sectorName.includes(targetSectorName)) || fielders[0];
      return {
        runs: 0,
        event: "Wicket (Caught in Deep)",
        shotSector: targetSectorName,
        commentary: `CAUGHT! ${preset.batter.name} lofts a high, sweeping ${battingShot} out towards the ${targetSectorName} boundary. It looks like it has the legs, but ${gFielder.name} tracks it perfectly under the windy skies and grabs a brilliant catch inside the ropes!`
      };
    }

    // Edge to slip cordon
    if (bowlingLine === "Outside Off" && (bowlingLength === "Good Length" || bowlingLength === "Full Pitch") && Math.random() > 0.3) {
      return {
        runs: 0,
        event: "Wicket (Caught Slips)",
        shotSector: "Slip Cordon",
        commentary: `OUT! ${preset.bowler.name} gets the ball to swing outside off-stump from a beautiful good length. ${preset.batter.name} is lured into an ${battingShot}, gets a thick outside edge, and it flies straight into the waiting hands of the slip catcher!`
      };
    }

    // Play on LBW
    return {
      runs: 0,
      event: "Wicket (LBW)",
      shotSector: "Stumps",
      commentary: `PLUMB! Accurate delivery from ${preset.bowler.name} strikes the front pad right in front of the stumps. ${preset.batter.name} played across the line attempting the ${battingShot}. High-pitched appeal and the finger goes up immediately!`
    };
  }

  // 2. Check for boundary event
  const borderRoll = Math.random() * 100;
  if (borderRoll < metrics.boundaryLikelihood) {
    if (battingShot === "Defensive Block") {
      return {
        runs: 1,
        event: "Run",
        shotSector: "Infield",
        commentary: `${preset.batter.name} blocks defensively with soft hands. The ball trickles into the covers, and they steal a cheeky, high-risk single!`
      };
    }

    const runs = (battingShot === "Slog Sweep" || battingShot === "Lofted Straight Drive") && Math.random() > 0.5 ? 6 : 4;
    return {
      runs,
      event: runs === 6 ? "Boundary 6" : "Boundary 4",
      shotSector: targetSectorName,
      commentary: `BANG! Outstanding execution! ${preset.batter.name} reads the ${bowlingLength} length perfectly and hammers a spectacular ${battingShot} through the massive uncovered gap in the **${targetSectorName}** region for ${runs} runs!`
    };
  }

  // 3. Check for standard run placement
  if (battingShot === "Defensive Block") {
    return {
      runs: 0,
      event: "Dot ball",
      shotSector: "Infield",
      commentary: `${preset.batter.name} takes a stride forward and smothers the bounce of this ${bowlingLength} delivery. Solid, technical defensive block. Back to the bowler.`
    };
  }

  if (battingShot === "Rotate Strike / Tap & Run") {
    const runCount = Math.random() > 0.8 && !isGuarded ? 2 : 1;
    return {
      runs: runCount,
      event: "Run",
      shotSector: targetSectorName,
      commentary: `Smart batting! ${preset.batter.name} gently taps a ${bowlingLength} ball in between fielders on the ${targetSectorName} side. They scamper across instantly, stealing a comfortable ${runCount} run(s) to keep the scorecard ticking.`
    };
  }

  // Miscellaneous outcomes
  const standardRoll = Math.random();
  if (standardRoll > 0.7) {
    return {
      runs: 2,
      event: "Run",
      shotSector: targetSectorName,
      commentary: `Nicely timed! The shot goes straight to the boundary protector in the **${targetSectorName}** sector. They field on the slide, saving the boundary, but excellent running yields a tight double!`
    };
  } else if (standardRoll > 0.3) {
    return {
      runs: 1,
      event: "Run",
      shotSector: targetSectorName,
      commentary: `Pushed down the field! Played away into the deep cover or sweepers. Safely picked up inside the line for a single.`
    };
  } else {
    return {
      runs: 0,
      event: "Dot ball",
      shotSector: targetSectorName,
      commentary: `Excellent bowling! ${preset.bowler.name} beats the outside blade on a perfect ${bowlingLength} delivery. ${preset.batter.name} tries the ${battingShot} but misses. Dot ball!`
    };
  }
}
