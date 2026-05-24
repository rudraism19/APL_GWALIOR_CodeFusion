import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Battery,
  Cloud,
  Crosshair,
  HelpCircle,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  User,
  Users,
  Shield,
  Compass,
  FileText,
  Radio,
  Clock,
  ChevronLeft,
  ChevronRight,
  Target,
  BookOpen,
  Swords,
  Award,
  Zap
} from "lucide-react";
import {
  PlayerProfile,
  BowlerProfile,
  PitchCondition,
  WeatherCondition,
  ScenarioPreset,
  Fielder,
  ProbabilityMetrics,
  BallOutcome
} from "./types";
import {
  BATTERS,
  BOWLERS,
  PITCH_CONDITIONS,
  WEATHERS,
  SCENARIOS,
  calculateLiveProbabilities,
  runBallSimulation
} from "./utils/engine";
import CricketField from "./components/CricketField";
import PitchMap from "./components/PitchMap";
import ProbabilityGauges from "./components/ProbabilityGauges";
import { useAuth } from "./context/AuthContext";
import AuthModal from "./components/AuthModal";
import AccessLockGate from "./components/AccessLockGate";
import AddPlayerModal from "./components/AddPlayerModal";
import AddScenarioModal from "./components/AddScenarioModal";
import RosterDirectoryModal from "./components/RosterDirectoryModal";
import { Save, Database, UserPlus, Plus } from "lucide-react";

// Default starting balanced fielding positions (coordinates around 200, 200)
const DEFAULT_FIELDERS: Fielder[] = [
  { id: "f1", name: "Deep Long-On", x: 130, y: 310, isDeep: true, sectorName: "Deep Long-On" },
  { id: "f2", name: "Deep Long-Off", x: 270, y: 310, isDeep: true, sectorName: "Deep Long-Off" },
  { id: "f3", name: "Deep Mid-Wicket", x: 90, y: 250, isDeep: true, sectorName: "Deep Mid-Wicket" },
  { id: "f4", name: "Deep Cover", x: 310, y: 150, isDeep: true, sectorName: "Deep Point / Cover" },
  { id: "f5", name: "Deep Backward Square Leg", x: 100, y: 110, isDeep: true, sectorName: "Deep Square Leg" },
  { id: "f6", name: "Point Guard", x: 280, y: 215, isDeep: false, sectorName: "Silly Point / Gully" },
  { id: "f7", name: "Cover fielder", x: 250, y: 170, isDeep: false, sectorName: "Cover Point" },
  { id: "f8", name: "Mid-Wicket", x: 150, y: 230, isDeep: false, sectorName: "Silly Mid-Wicket" },
  { id: "f9", name: "Short Fine Leg", x: 160, y: 140, isDeep: false, sectorName: "Short Fine Leg" },
];

export default function App() {
  const { user } = useAuth();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isPlayerAddOpen, setIsPlayerAddOpen] = useState(false);
  const [isScenarioAddOpen, setIsScenarioAddOpen] = useState(false);
  const [isRosterOpen, setIsRosterOpen] = useState(false);

  // Inline custom scenario creator states
  const [inlineName, setInlineName] = useState("Custom T25 Super Over");
  const [inlineRuns, setInlineRuns] = useState(15);
  const [inlineBalls, setInlineBalls] = useState(6);
  const [inlineBatterId, setInlineBatterId] = useState("");
  const [inlineBowlerId, setInlineBowlerId] = useState("");

  // Custom added roster lists
  const [customBatters, setCustomBatters] = useState<PlayerProfile[]>(() => {
    const cached = localStorage.getItem("cricmind_custom_batters");
    return cached ? JSON.parse(cached) : [];
  });
  const [customBowlers, setCustomBowlers] = useState<BowlerProfile[]>(() => {
    const cached = localStorage.getItem("cricmind_custom_bowlers");
    return cached ? JSON.parse(cached) : [];
  });
  const [customScenarios, setCustomScenarios] = useState<ScenarioPreset[]>(() => {
    const cached = localStorage.getItem("cricmind_custom_scenarios");
    return cached ? JSON.parse(cached) : [];
  });

  const allBatters = [...BATTERS, ...customBatters];
  const allBowlers = [...BOWLERS, ...customBowlers];
  const allScenarios = [...SCENARIOS, ...customScenarios];

  const handleAddBatter = (newB: PlayerProfile) => {
    const updated = [...customBatters, newB];
    setCustomBatters(updated);
    localStorage.setItem("cricmind_custom_batters", JSON.stringify(updated));
    setActiveBatter(newB);
  };

  const handleAddBowler = (newB: BowlerProfile) => {
    const updated = [...customBowlers, newB];
    setCustomBowlers(updated);
    localStorage.setItem("cricmind_custom_bowlers", JSON.stringify(updated));
    setActiveBowler(newB);
  };

  const handleDeleteBatter = (id: string) => {
    const updated = customBatters.filter((cb) => cb.id !== id);
    setCustomBatters(updated);
    localStorage.setItem("cricmind_custom_batters", JSON.stringify(updated));
    if (activeBatter.id === id) {
      setActiveBatter(BATTERS[0]);
    }
  };

  const handleDeleteBowler = (id: string) => {
    const updated = customBowlers.filter((cb) => cb.id !== id);
    setCustomBowlers(updated);
    localStorage.setItem("cricmind_custom_bowlers", JSON.stringify(updated));
    if (activeBowler.id === id) {
      setActiveBowler(BOWLERS[0]);
    }
  };

  const handleAddScenario = (newSc: ScenarioPreset) => {
    const updated = [...customScenarios, newSc];
    setCustomScenarios(updated);
    localStorage.setItem("cricmind_custom_scenarios", JSON.stringify(updated));
    setSelectedScenario(newSc);
    setMatchContextState(newSc.matchContext);
  };

  // Navigation view state
  const [view, setView] = useState<"landing" | "arena">("landing");

  // Scenarios state
  const [selectedScenario, setSelectedScenario] = useState<ScenarioPreset>(SCENARIOS[0]);
  const [matchContextState, setMatchContextState] = useState(SCENARIOS[0].matchContext);

  // Custom environment modifications
  const [activeBatter, setActiveBatter] = useState<PlayerProfile>(SCENARIOS[0].batter);
  const [activeBowler, setActiveBowler] = useState<BowlerProfile>(SCENARIOS[0].bowler);
  const [activePitch, setActivePitch] = useState<PitchCondition>(SCENARIOS[0].pitch);
  const [activeWeather, setActiveWeather] = useState<WeatherCondition>(SCENARIOS[0].weather);

  // Fielder alignment
  const [fielders, setFielders] = useState<Fielder[]>(DEFAULT_FIELDERS);

  // Tactical Controls state
  const [selectedLine, setSelectedLine] = useState<string>("Outside Off");
  const [selectedLength, setSelectedLength] = useState<string>("Good Length");
  const [selectedShot, setSelectedShot] = useState<string>("Aggressive Cover Drive");

  // Output commentary state
  const [outcome, setOutcome] = useState<BallOutcome | null>(null);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);

  // AI coach recommendations state
  const [coachAdvice, setCoachAdvice] = useState<string>("");
  const [isCoachLoading, setIsCoachLoading] = useState<boolean>(false);

  // Auto sync on scenario preset shift
  useEffect(() => {
    setActiveBatter(selectedScenario.batter);
    setActiveBowler(selectedScenario.bowler);
    setActivePitch(selectedScenario.pitch);
    setActiveWeather(selectedScenario.weather);
    setMatchContextState(selectedScenario.matchContext);
    setOutcome(null);
    setCoachAdvice("");
  }, [selectedScenario]);

  // Compute live probabilities in real-time
  const liveProbabilities = calculateLiveProbabilities(
    activeBatter,
    activeBowler,
    activePitch,
    activeWeather,
    fielders,
    selectedLine,
    selectedLength,
    selectedShot,
    matchContextState.runsNeeded,
    matchContextState.ballsRemaining
  );

  // Handle Preset Field Alignments
  const applyFieldPreset = (presetName: string) => {
    let aligned: Fielder[] = [];
    switch (presetName) {
      case "All-Out Slip Attack (Test style)":
        aligned = [
          { id: "f1", name: "1st Slip", x: 215, y: 155, isDeep: false, sectorName: "Slip Cordon" },
          { id: "f2", name: "2nd Slip", x: 228, y: 150, isDeep: false, sectorName: "Slip Cordon" },
          { id: "f3", name: "3rd Slip", x: 242, y: 145, isDeep: false, sectorName: "Slip Cordon" },
          { id: "f4", name: "Gully Catcher", x: 260, y: 165, isDeep: false, sectorName: "Silly Point / Gully" },
          { id: "f5", name: "Silly Point", x: 240, y: 195, isDeep: false, sectorName: "Silly Point / Gully" },
          { id: "f6", name: "Silly Mid-On", x: 165, y: 180, isDeep: false, sectorName: "Silly Mid-Wicket" },
          { id: "f7", name: "Mid-Off guard", x: 240, y: 240, isDeep: false, sectorName: "Mid-Off" },
          { id: "f8", name: "Mid-On guard", x: 160, y: 240, isDeep: false, sectorName: "Mid-On" },
          { id: "f9", name: "Deep Fine Leg", x: 120, y: 90, isDeep: true, sectorName: "Deep Fine Leg" },
        ];
        break;
      case "T20 Death Overs (Spread field)":
        aligned = [
          { id: "f1", name: "Deep Long-On", x: 130, y: 310, isDeep: true, sectorName: "Deep Long-On" },
          { id: "f2", name: "Deep Long-Off", x: 270, y: 310, isDeep: true, sectorName: "Deep Long-Off" },
          { id: "f3", name: "Deep Mid-Wicket", x: 90, y: 270, isDeep: true, sectorName: "Deep Mid-Wicket" },
          { id: "f4", name: "Deep Cover", x: 310, y: 140, isDeep: true, sectorName: "Deep Point / Cover" },
          { id: "f5", name: "Deep Backward Square", x: 100, y: 100, isDeep: true, sectorName: "Deep Square Leg" },
          { id: "f6", name: "Point Saver", x: 280, y: 215, isDeep: false, sectorName: "Silly Point / Gully" },
          { id: "f7", name: "Extra Cover Ring", x: 250, y: 170, isDeep: false, sectorName: "Cover Point" },
          { id: "f8", name: "Mid-Wicket Saver", x: 155, y: 220, isDeep: false, sectorName: "Silly Mid-Wicket" },
          { id: "f9", name: "Short Fine Leg", x: 170, y: 135, isDeep: false, sectorName: "Short Fine Leg" },
        ];
        break;
      case "Spin Target Trap":
        aligned = [
          { id: "f1", name: "Silly Point", x: 230, y: 195, isDeep: false, sectorName: "Silly Point / Gully" },
          { id: "f2", name: "Short Leg Catcher", x: 170, y: 195, isDeep: false, sectorName: "Short Leg" },
          { id: "f3", name: "Deep Long-On", x: 140, y: 310, isDeep: true, sectorName: "Deep Long-On" },
          { id: "f4", name: "Deep Long-Off", x: 260, y: 310, isDeep: true, sectorName: "Deep Long-Off" },
          { id: "f5", name: "Deep Mid-Wicket", x: 100, y: 275, isDeep: true, sectorName: "Deep Mid-Wicket" },
          { id: "f6", name: "Backward Square", x: 140, y: 130, isDeep: false, sectorName: "Short Fine Leg" },
          { id: "f7", name: "Cover ring", x: 260, y: 170, isDeep: false, sectorName: "Cover Point" },
          { id: "f8", name: "Point Saver", x: 280, y: 210, isDeep: false, sectorName: "Silly Point / Gully" },
          { id: "f9", name: "Fine Leg boundaries", x: 110, y: 110, isDeep: true, sectorName: "Deep Fine Leg" },
        ];
        break;
      case "Balanced Rings":
      default:
        aligned = DEFAULT_FIELDERS;
        break;
    }
    setFielders(aligned);
  };

  // Run tactical simulation ball & Fetch AI Coaching analysis
  const handleSimulateBall = async () => {
    setIsSimulating(true);
    setCoachAdvice("");

    // Simulate outcome instantly so we can pass it down to initiate real-time animations!
    const scenarioDetails: ScenarioPreset = {
      ...selectedScenario,
      matchContext: matchContextState,
      batter: activeBatter,
      bowler: activeBowler,
      pitch: activePitch,
      weather: activeWeather,
    };

    const result = runBallSimulation(
      scenarioDetails,
      fielders,
      selectedLine,
      selectedLength,
      selectedShot
    );

    setOutcome(result);

    // Let the physical 2D real-time animation play out for 2.8 seconds!
    setTimeout(async () => {
      setIsSimulating(false);

      // Decrement match context counts to progress the simulated over
      setMatchContextState((prev) => {
        const nextBalls = Math.max(prev.ballsRemaining - 1, 0);
        const nextRuns = Math.max(prev.runsNeeded - result.runs, 0);
        return {
          ...prev,
          ballsRemaining: nextBalls,
          runsNeeded: nextRuns,
        };
      });

      // Call Express proxy for Gemini Coach analysis
      setIsCoachLoading(true);
      try {
        const response = await fetch("/api/coach-feedback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            matchContext: {
              ...matchContextState,
              ballsRemaining: Math.max(matchContextState.ballsRemaining - 1, 0),
              runsNeeded: Math.max(matchContextState.runsNeeded - result.runs, 0),
            },
            batter: activeBatter,
            bowler: activeBowler,
            pitch: activePitch,
            weather: activeWeather,
            fieldersFilter: fielders.map((f) => ({
              name: f.name,
              sector: f.sectorName,
              isDeep: f.isDeep,
            })),
            fielders, // coordinates list
            bowlingLine: selectedLine,
            bowlingLength: selectedLength,
            battingShot: selectedShot,
            outcome: result,
          }),
        });

        const data = await response.json();
        setCoachAdvice(data.feedback);
      } catch (err) {
        console.error("Coach API error:", err);
        setCoachAdvice("### Tactical Comms Lost\nUnable to stream live pitch feedback from Coach Advisor at this second. Confirm your server is running.");
      } finally {
        setIsCoachLoading(false);
      }
    }, 2800);
  };

  // Reset simulated situation to initial presets
  const handleResetMatch = () => {
    setMatchContextState(selectedScenario.matchContext);
    setOutcome(null);
    setCoachAdvice("");
  };

  // Mini simulator state for landing page interaction
  const [miniLine, setMiniLine] = useState<string>("Outside Off");
  const [miniLength, setMiniLength] = useState<string>("Good Length");
  const [miniShot, setMiniShot] = useState<string>("Aggressive Cover Drive");
  const [miniSimulating, setMiniSimulating] = useState<boolean>(false);
  const [miniOutcome, setMiniOutcome] = useState<{ event: string; runs: number; desc: string } | null>(null);

  const handleMiniSimulation = () => {
    setMiniSimulating(true);
    setMiniOutcome(null);
    setTimeout(() => {
      setMiniSimulating(false);
      if (miniLine === "Outside Off" && miniLength === "Good Length" && miniShot === "Aggressive Cover Drive") {
        setMiniOutcome({
          event: "Glorious Cover Drive!",
          runs: 4,
          desc: "Bumrah pitches on a perfect corridor slant. Babar Azam timing is pure class! Pierces beautifully between cover and point for a lightning boundary!"
        });
      } else if (miniLength === "Yorker" && miniShot === "Slog Sweep") {
        setMiniOutcome({
          event: "Bowled! Lead Off Timber!",
          runs: 0,
          desc: "Bumrah whips in a rapid sandshoe crushing yorker at 145 kph. Babar attempts the audacious slog sweep, misses entirely, and his off stump is knocked back!"
        });
      } else if (miniLine === "Outside Off" && miniLength === "Full Pitch" && miniShot === "Defensive Block") {
        setMiniOutcome({
          event: "Soft Dot Ball",
          runs: 0,
          desc: "Bumrah overpitches outside off. Babar leans in and plays a classical defensive block towards the cover-point fielder. No run."
        });
      } else if (miniLine === "Bodyline" && miniLength === "Short Pitch" && miniShot === "Upper Cut / Hook") {
        setMiniOutcome({
          event: "Savage Hook Shot!",
          runs: 6,
          desc: "Bumrah delivers a fiery short-pitched chest high ball! Babar pivots instantly and hooks it with sheer power over deep square leg for SIX!"
        });
      } else {
        const options = [
          { event: "Direct Hit Runout", runs: 0, desc: "Tapped into deep extra cover. Babar calls for a desperate second run! Shaheen Afridi swoops and bullet throws directly at the stumps. OUT!" },
          { event: "Massive Maximum!", runs: 6, desc: "Slightly too full on off-stump. Babar extends his arms and lofts a magnificent drive over long-off. Out of the stadium!" },
          { event: "Thick Edge - Caught Slip!", runs: 0, desc: "Bumrah swings it away dynamically. Babar goes for the hard slash, gets a heavy outer edge, and it flies straight to second slip's hands!" },
          { event: "Misfield Double", runs: 2, desc: "Driven firmly back to mid-on. The fielder fumbles under pressure, allowing the batters to quickly turn around and secure a second run." }
        ];
        setMiniOutcome(options[Math.floor(Math.random() * options.length)]);
      }
    }, 700);
  };

  const renderLandingPage = () => {
    return (
      <div className="min-h-screen bg-[#050807] text-slate-100 flex flex-col font-sans relative overflow-x-hidden antialiased">
        {/* Decorative Grid Lines to give that modern sports broadcast tactical feel */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(26,47,35,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(26,47,35,0.05)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />
        
        {/* Subtle field spot lights */}
        <div className="absolute top-0 left-1/4 w-[500px] h-[300px] bg-[radial-gradient(ellipse_at_center,rgba(0,242,254,0.04)_0%,transparent_70%)] pointer-events-none" />
        <div className="absolute top-1/3 right-1/4 w-[400px] h-[300px] bg-[radial-gradient(ellipse_at_center,rgba(250,204,21,0.03)_0%,transparent_70%)] pointer-events-none" />

        {/* Home Navigation Menu Header */}
        <header className="bg-[#070b14]/90 border-b border-[#162a45]/60 sticky top-0 backdrop-blur z-50 py-4 px-4 sm:px-8">
          <div className="max-w-7xl w-full mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-[#00f2fe] p-0.5 flex items-center justify-center shadow-lg">
                <div className="w-full h-full rounded-[10px] bg-[#070b14] flex items-center justify-center">
                  <span className="text-lg font-black text-[#facc15] font-mono">C</span>
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-md font-black tracking-tight leading-none text-white font-mono uppercase">
                  CricMind <span className="text-[#00f2fe]">AI</span>
                </span>
                <span className="text-[9px] font-mono tracking-widest text-slate-400 uppercase">
                  Cricket Strategy System
                </span>
              </div>
            </div>

            {/* Nav anchors on desktop */}
            <nav className="hidden md:flex items-center gap-6 text-xs font-mono font-bold text-slate-400">
              <a href="#features" className="hover:text-white transition-colors">FEATURES</a>
              <a href="#scenarios" className="hover:text-white transition-colors">TACTICAL DUELS</a>
              <a href="#playbook" className="hover:text-white transition-colors">RULE GUIDE</a>
              <span className="h-4 w-[1px] bg-[#162a45]"></span>
              <span className="text-[#00f2fe] text-[10px] bg-[#0d1527] border border-[#162a45] px-2 py-0.5 rounded font-bold">
                PRO ACTIVE v1.2
              </span>
            </nav>

            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setIsAuthOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 border border-blue-900/40 text-sky-400 hover:text-white hover:border-[#00f2fe]/40 bg-[#0d1527] rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer font-mono"
              >
                {user ? (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="max-w-[100px] truncate">{user.email.split("@")[0]}</span>
                  </>
                ) : (
                  <>
                    <Database className="w-3.5 h-3.5 text-[#00f2fe]" />
                    <span>Captain Access</span>
                  </>
                )}
              </button>

              <button
                onClick={() => setView("arena")}
                className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-blue-600 to-[#00f2fe] text-slate-950 rounded-lg text-xs font-bold uppercase tracking-wider hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer shadow-[0_4px_12px_rgba(0,242,254,0.2)]"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Launch Arena</span>
              </button>
            </div>
          </div>
        </header>

        {/* HERO SECTION BLOCK */}
        <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-12 md:py-20 z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-[#0d1527] border border-blue-800/40 text-[10px] font-mono font-black text-[#00f2fe] uppercase tracking-wider">
                <Award className="w-3.5 h-3.5 text-[#facc15]" />
                <span>Next-Gen Tactical Physics Simulator</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter text-white leading-none">
                DECIDE THE FIELD.<br />
                <span className="bg-gradient-to-r from-[#facc15] via-blue-400 to-[#00f2fe] bg-clip-text text-transparent">
                  OUTSMART THE BATTER.
                </span>
              </h1>

              <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl">
                Take tactical reign in the ultimate cricket field simulator. Drag and align 9 custom fielders on a high-fidelity turf pitch. Alter environmental lateral swing and pitch dryness, choose target corridors, and analyze probability outcomes.
              </p>

              {/* Action Buttons Row */}
              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <button
                  onClick={() => setView("arena")}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 via-blue-500 to-[#00f2fe] text-slate-950 rounded-xl font-bold uppercase tracking-wider hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 cursor-pointer shadow-[0_10px_25px_rgba(0,242,254,0.15)] text-sm"
                >
                  <Play className="w-4 h-4 text-slate-950 fill-current" />
                  <span>Start Tactical Laboratory</span>
                </button>
                <a
                  href="#scenarios"
                  className="px-6 py-3 border border-blue-800/80 hover:border-[#00f2fe]/70 bg-[#070b14] text-sky-400 hover:text-white rounded-xl font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2.5 text-sm"
                >
                  <Trophy className="w-4 h-4 text-[#facc15]" />
                  <span>Challenge Scenarios</span>
                </a>
              </div>

              {/* Instant Social/Match Mini Stats */}
              <div className="pt-6 border-t border-[#162a45]/65 grid grid-cols-3 gap-4 max-w-lg">
                <div>
                  <span className="text-lg sm:text-2xl font-black text-[#facc15] font-mono block">9</span>
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Fielder Pins</span>
                </div>
                <div>
                  <span className="text-lg sm:text-2xl font-black text-[#00d2ff] font-mono block">💯%</span>
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Physics Driven</span>
                </div>
                <div>
                  <span className="text-lg sm:text-2xl font-black text-white font-mono block">FREE</span>
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">No Setup Required</span>
                </div>
              </div>
            </div>

            {/* Right Interactive Snapshot Widget Column */}
            <div className="lg:col-span-5 relative">
              <div className="absolute -inset-1.5 bg-gradient-to-r from-[#facc15]/30 to-blue-500/20 rounded-2xl blur-xl opacity-45 pointer-events-none" />
              
              {/* Interactive Widget Box */}
              <div className="bg-[#070b14] border border-[#162a45] rounded-2xl p-5 sm:p-6 shadow-2xl relative space-y-4">
                
                {/* Visual Widget Header */}
                <div className="flex items-center justify-between border-b border-[#162a45] pb-3">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00f2fe] opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00f2fe]" />
                    </span>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#facc15] font-bold">
                      Interactive Preview
                    </span>
                  </div>
                  <span className="text-[9px] font-mono text-slate-500 uppercase">
                    Duel Sandbox
                  </span>
                </div>

                {/* Micro Pitch Graphic mockup */}
                <div className="bg-[#0d1527] border border-blue-950 rounded-xl p-3.5 flex flex-col items-center justify-center relative overflow-hidden">
                  <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-amber-500 to-[#00f2fe]" />
                  <div className="text-center">
                    <span className="text-[9px] font-mono uppercase tracking-[0.15em] text-slate-400 block mb-0.5">Bowler vs Batsman Duel</span>
                    <span className="text-xs font-mono text-[#00f2fe] font-bold block">J. Bumrah (RH Pace) vs Babar Azam (RH Bat)</span>
                  </div>
                  
                  {/* Stumps & Ball pitch vector art */}
                  <div className="w-full h-20 my-3 relative flex items-center justify-center border-y border-dashed border-[#162a45]/60 bg-[#070b14]/40">
                    <div className="absolute left-6 text-center">
                      <div className="w-1.5 h-6 bg-amber-600/30 mx-auto rounded-t border-t border-[#facc15]" />
                      <span className="text-[7px] font-mono text-slate-500 uppercase">Keeper</span>
                    </div>
                    <div className="absolute right-6 text-center">
                      <div className="w-1 h-5 bg-blue-600/50 mx-auto rounded-t" />
                      <span className="text-[7px] font-mono text-slate-500 uppercase">Bowler</span>
                    </div>
                    
                    {/* Trajectory */}
                    <div className="w-1/2 h-[1px] bg-gradient-to-r from-amber-500 to-blue-500 border-t border-dashed border-[#00f2fe]/45 relative">
                      <span className="absolute left-1/3 -top-1.5 w-3 h-3 rounded-full bg-[#facc15] border border-slate-950 flex items-center justify-center text-[6px] font-black text-slate-900 shadow">🏏</span>
                    </div>
                  </div>

                  <div className="flex gap-4 text-[10px] font-mono w-full justify-around pt-1 text-slate-400 border-t border-[#162a45]">
                    <div>Line: <span className="text-[#00f2fe] font-bold">{miniLine}</span></div>
                    <div>Length: <span className="text-[#facc15] font-bold">{miniLength}</span></div>
                    <div>Shot: <span className="text-white font-bold">{miniShot.split(" ")[0]}</span></div>
                  </div>
                </div>

                {/* Micro control switches */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <label className="text-[7.5px] font-mono text-slate-500 uppercase">Target Line</label>
                    <select
                      value={miniLine}
                      onChange={(e) => setMiniLine(e.target.value)}
                      className="w-full bg-[#0d1527] border border-[#162a45] rounded p-1 text-[9px] font-mono font-bold text-slate-300 focus:outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="Outside Off">Off Stump</option>
                      <option value="Wide Off">Wide Off</option>
                      <option value="Bodyline">Bodyline</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[7.5px] font-mono text-slate-500 uppercase">Length</label>
                    <select
                      value={miniLength}
                      onChange={(e) => setMiniLength(e.target.value)}
                      className="w-full bg-[#0d1527] border border-[#162a45] rounded p-1 text-[9px] font-mono font-bold text-slate-300 focus:outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="Good Length">Good Lngth</option>
                      <option value="Yorker">Yorker</option>
                      <option value="Short Pitch">Short Ball</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[7.5px] font-mono text-slate-500 uppercase">Batting Response</label>
                    <select
                      value={miniShot}
                      onChange={(e) => setMiniShot(e.target.value)}
                      className="w-full bg-[#0d1527] border border-[#162a45] rounded p-1 text-[9px] font-mono font-bold text-slate-300 focus:outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="Aggressive Cover Drive">Drive</option>
                      <option value="Slog Sweep">Slog Sweep</option>
                      <option value="Upper Cut / Hook">Hook</option>
                      <option value="Defensive Block">Block</option>
                    </select>
                  </div>
                </div>

                {/* Simulate Button & Result */}
                <div className="pt-2">
                  <button
                    onClick={handleMiniSimulation}
                    disabled={miniSimulating}
                    className="w-full py-2 bg-[#0d1527] hover:bg-blue-950 border border-blue-800 text-sky-400 hover:text-[#00f2fe] text-xs font-mono font-bold uppercase rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {miniSimulating ? (
                      <>
                        <span className="w-3 h-3 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                        <span>Releasing Delivery...</span>
                      </>
                    ) : (
                      <>
                        <Swords className="w-3.5 h-3.5 text-[#facc15]" />
                        <span>Simulate Ball Duel</span>
                      </>
                    )}
                  </button>

                  {/* Outcome display */}
                  <div className="mt-3 min-h-[60px] bg-[#0d1527] border border-blue-950/60 rounded-lg p-2.5 text-xs flex flex-col justify-center">
                    <AnimatePresence mode="wait">
                      {miniOutcome ? (
                        <motion.div
                           key={miniOutcome.desc}
                          initial={{ opacity: 0, y: 3 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="space-y-1"
                        >
                          <div className="flex justify-between items-center bg-[#070b14] px-2 py-0.5 rounded border border-[#162a45]">
                            <span className="text-[10px] font-mono font-black text-[#facc15]">{miniOutcome.event}</span>
                            <span className="text-[10px] font-mono text-[#00f2fe] bg-blue-950 px-1 py-0.2 rounded font-black">{miniOutcome.runs} RUNS</span>
                          </div>
                          <p className="text-[10px] sm:text-xs text-slate-300 font-mono leading-relaxed mt-1">
                            {miniOutcome.desc}
                          </p>
                        </motion.div>
                      ) : (
                        <div className="text-center text-slate-500 font-mono text-[10px]">
                          Select your bowling length + line and trigger! See the ball outcome in real time.
                        </div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* DETAILED KEY FEATURES SECTION */}
        <section id="features" className="bg-[#070b14] border-y border-[#162a45]/60 py-16 z-10">
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6">
            
            <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
              <span className="text-[10px] uppercase font-mono tracking-widest text-[#facc15] font-extrabold bg-[#0d1527] border border-[#162a45] px-3 py-1 rounded-full">
                Tactical Depth Overview
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white uppercase font-sans">
                Engineered for Cricket Purists
              </h2>
              <p className="text-slate-400 text-xs sm:text-sm">
                Unlock total tactical control. No random outcomes, just real probability simulations factoring in every atmospheric and fielding detail.
              </p>
            </div>

            {/* Features Bento Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              
              {/* Feature 1 */}
              <div className="bg-[#0d1527] border border-[#162a45] p-5.5 rounded-xl space-y-4 hover:border-blue-600/40 transition-colors">
                <div className="w-10 h-10 rounded-lg bg-blue-950 flex items-center justify-center border border-blue-800">
                  <Crosshair className="w-5 h-5 text-[#00f2fe]" />
                </div>
                <h3 className="text-sm font-bold uppercase tracking-tight text-white font-mono">
                  Drag & Place 2D Editor
                </h3>
                <p className="text-slate-400 text-xs leading-normal font-mono">
                  Manually slide 9 primary fielders across the boundary and inner circle to prevent runs or establish high-density slip traps.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="bg-[#0d1527] border border-[#162a45] p-5.5 rounded-xl space-y-4 hover:border-blue-600/40 transition-colors">
                <div className="w-10 h-10 rounded-lg bg-blue-950 flex items-center justify-center border border-blue-800">
                  <Cloud className="w-5 h-5 text-sky-400" />
                </div>
                <h3 className="text-sm font-bold uppercase tracking-tight text-white font-mono">
                  Atmospheric Math
                </h3>
                <p className="text-slate-400 text-xs leading-normal font-mono">
                  Configure real lateral seam percentage under humid weather, damp overcast swing, or dusty dry spin coefficients.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="bg-[#0d1527] border border-[#162a45] p-5.5 rounded-xl space-y-4 hover:border-blue-600/40 transition-colors">
                <div className="w-10 h-10 rounded-lg bg-blue-950 flex items-center justify-center border border-blue-800">
                  <Zap className="w-5 h-5 text-[#facc15]" />
                </div>
                <h3 className="text-sm font-bold uppercase tracking-tight text-white font-mono">
                  Real-time Dials
                </h3>
                <p className="text-slate-400 text-xs leading-normal font-mono">
                  Compute live probabilities for catch, boundary, runs, and dot balls as you change targeted lines and fielding layouts.
                </p>
              </div>

              {/* Feature 4 */}
              <div className="bg-[#0d1527] border border-[#162a45] p-5.5 rounded-xl space-y-4 hover:border-blue-600/40 transition-colors">
                <div className="w-10 h-10 rounded-lg bg-blue-950 flex items-center justify-center border border-blue-800">
                  <Sparkles className="w-5 h-5 text-[#00f2fe]" />
                </div>
                <h3 className="text-sm font-bold uppercase tracking-tight text-white font-mono">
                  AI Strategy Analysis
                </h3>
                <p className="text-slate-400 text-xs leading-normal font-mono">
                  Acquire instant feedback from the Ground Commander AI mapping delivery channels and checking legal counts.
                </p>
              </div>

            </div>

          </div>
        </section>

        {/* HISTORIC CHOOSE YOUR DUEL SCENARIOS */}
        <section id="scenarios" className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-16 z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl text-left space-y-3">
              <span className="text-[10px] uppercase font-mono tracking-widest text-[#00f2fe] font-extrabold bg-[#0d1527] border border-[#162a45] px-3 py-1 rounded-full">
                Combat Battlefield presets
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white uppercase font-sans">
                Choose Your High-Pressure Matchup
              </h2>
              <p className="text-slate-400 text-xs sm:text-sm">
                Take command of legendary match points. Each card configures specific conditions instantly, bypassing manual setup. Let's see if you can defend the score.
              </p>
            </div>
            
            <button
              onClick={() => {
                if (!user || !user.isVerified) {
                  setIsAuthOpen(true);
                } else {
                  setIsScenarioAddOpen(true);
                }
              }}
              className="flex items-center gap-2 px-5 py-3 bg-[#0d1527] border border-yellow-500/40 hover:border-yellow-400 text-[#facc15] hover:text-white rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all shadow-[0_4px_12px_rgba(250,204,21,0.1)] shrink-0 self-start md:self-end"
            >
              <Trophy className="w-4 h-4 text-[#facc15]" />
              <span>+ Custom Team Scenario</span>
            </button>
          </div>

          {/* Scenarios Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* INLINE QUICK CREATOR CARD */}
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                const chosenBatter = allBatters.find(b => b.id === (inlineBatterId || allBatters[0]?.id)) || allBatters[0];
                const chosenBowler = allBowlers.find(b => b.id === (inlineBowlerId || allBowlers[0]?.id)) || allBowlers[0];

                const cleanId = `inline-custom-sc-${Date.now()}`;
                const newSc: ScenarioPreset = {
                  id: cleanId,
                  name: inlineName.trim() || "Custom Super Over",
                  matchContext: {
                    teamBatting: "Custom Strikers",
                    teamBowling: "Custom Attackers",
                    runsNeeded: Number(inlineRuns),
                    ballsRemaining: Number(inlineBalls)
                  },
                  batter: chosenBatter,
                  bowler: chosenBowler,
                  pitch: PITCH_CONDITIONS[0],
                  weather: WEATHERS[1]
                };

                // Add to custom scenarios list
                const updated = [...customScenarios, newSc];
                setCustomScenarios(updated);
                localStorage.setItem("cricmind_custom_scenarios", JSON.stringify(updated));

                // Activate the scenario
                setSelectedScenario(newSc);
                setView("arena");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="border border-cyan-500/30 bg-[#0d1527]/30 rounded-xl p-5 flex flex-col justify-between hover:scale-[1.01] transition-transform shadow-xl relative overflow-hidden"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-mono font-black uppercase tracking-wider text-cyan-400 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-cyan-400 animate-pulse" />
                    LIVE SCENARIO STATION
                  </span>
                  <span className="text-[9px] font-mono bg-[#070b14] text-cyan-300 border border-cyan-900/40 rounded py-0.5 px-2">
                    Preset Constructor
                  </span>
                </div>

                <h3 className="text-base font-black text-white font-mono tracking-tight leading-snug">
                  Draft Custom Matchup
                </h3>

                <p className="text-slate-400 text-[10px] leading-relaxed font-mono">
                  Draft an active striker, bowler partner, target runs, and remaining balls. Launches instantly.
                </p>

                {/* Scenario Title Input */}
                <div className="space-y-1">
                  <label className="text-[8px] font-mono uppercase text-slate-500 block">Scenario Headline Name:</label>
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={inlineName}
                    onChange={(e) => setInlineName(e.target.value)}
                    placeholder="e.g. Bangalore Derby Finale"
                    className="w-full bg-[#070b14] border border-[#162a45] rounded p-1.5 text-xs text-[#00f2fe] font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>

                {/* Score inputs */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[8px] font-mono uppercase text-slate-500 block">Runs Needed:</label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={99}
                      value={inlineRuns}
                      onChange={(e) => setInlineRuns(Math.max(1, Number(e.target.value)))}
                      className="w-full bg-[#070b14] border border-[#162a45] rounded p-1.5 text-xs text-[#facc15] font-bold font-mono focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[8px] font-mono uppercase text-slate-500 block">Balls Remaining:</label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={60}
                      value={inlineBalls}
                      onChange={(e) => setInlineBalls(Math.max(1, Number(e.target.value)))}
                      className="w-full bg-[#070b14] border border-[#162a45] rounded p-1.5 text-xs text-[#facc15] font-bold font-mono focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                {/* Athlete Selects */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[8px] font-mono uppercase text-slate-500 block">Striker:</label>
                    <select
                      value={inlineBatterId || (allBatters[0]?.id || "")}
                      onChange={(e) => setInlineBatterId(e.target.value)}
                      className="w-full bg-[#070b14] border border-[#162a45] rounded p-1.5 text-[10px] text-slate-300 font-mono focus:outline-none focus:border-cyan-500 cursor-pointer"
                    >
                      {allBatters.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[8px] font-mono uppercase text-slate-500 block">Bowler:</label>
                    <select
                      value={inlineBowlerId || (allBowlers[0]?.id || "")}
                      onChange={(e) => setInlineBowlerId(e.target.value)}
                      className="w-full bg-[#070b14] border border-[#162a45] rounded p-1.5 text-[10px] text-slate-300 font-mono focus:outline-none focus:border-cyan-500 cursor-pointer"
                    >
                      {allBowlers.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-slate-950 font-bold text-xs uppercase tracking-wider font-mono rounded-lg transition-all flex items-center justify-center gap-1.5 hover:brightness-110 active:scale-[0.98] shadow-[0_4px_12px_rgba(6,182,212,0.25)]"
                >
                  <Play className="w-3.5 h-3.5 text-slate-950 fill-current" />
                  <span>Launch Custom Duel</span>
                </button>
              </div>
            </form>

            {allScenarios.map((sc) => {
              const details = {
                "ind-vs-pak": {
                  desc: "Spear in Yorkers wide of off-stump to babar, or set deep cover sweepers. Bumrah's extreme accuracy vs Babar Azam on a fast solid runway.",
                  difficulty: "CRITICAL MATCHUP",
                  color: "border-red-900/50 bg-red-950/5",
                  textColor: "text-red-400",
                  style: "Death Over Yorks"
                },
                "ashes-spin-trap": {
                  desc: "Rashid's dusty pitch holds supreme spin. Trap Head with a catching slip cordon, gully, or silly-point. Defend 9 runs in 2 overs.",
                  difficulty: "HIGH INTENSITY",
                  color: "border-amber-900/50 bg-amber-950/5",
                  textColor: "text-amber-400",
                  style: "Close Captain Spin"
                },
                "green-swing-frenzy": {
                  desc: "Overcast hoop swing is massive. Afridi can bend the balls on damp blue outfields. Position third man deep & cover point tight. Safely defend 18 runs.",
                  difficulty: "MODERATE OUTLOOK",
                  color: "border-blue-900/50 bg-blue-950/5",
                  textColor: "text-blue-400",
                  style: "Lateral Swing Test"
                }
              }[sc.id] || {
                desc: "Defend your score and make critical tactical decisions under tight over match pressure.",
                difficulty: "COMPETITIVE MATCHUP",
                color: "border-[#162a45] bg-[#0d1527]/30",
                textColor: "text-[#facc15]",
                style: "Tactical Defense"
              };

              return (
                <div
                  key={sc.id}
                  className={`border rounded-xl p-5 flex flex-col justify-between hover:scale-[1.01] transition-transform shadow-xl ${details.color}`}
                >
                  <div className="space-y-4">
                    {/* Top tags */}
                    <div className="flex justify-between items-center">
                      <span className={`text-[9px] font-mono font-black uppercase tracking-wider ${details.textColor}`}>
                        {details.difficulty}
                      </span>
                      <span className="text-[9px] font-mono bg-slate-950 text-[#00f2fe] border border-[#162a45] rounded py-0.5 px-2">
                        {details.style}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="text-base sm:text-lg font-black text-white font-mono tracking-tight leading-snug">
                      {sc.name}
                    </h3>

                    {/* Situation badge */}
                    <div className="p-2.5 bg-slate-950 rounded-lg border border-[#162a45] space-y-1 font-mono text-xs">
                      <div className="flex justify-between text-slate-500 text-[10px]">
                        <span>BATTING: <strong className="text-white">{sc.matchContext.teamBatting}</strong></span>
                        <span>BOWLING: <strong className="text-white">{sc.matchContext.teamBowling}</strong></span>
                      </div>
                      <div className="flex justify-between items-center pt-1 border-t border-[#162a45]/50">
                        <span className="text-slate-400 text-[10px]">Required:</span>
                        <span className="text-[#00f2fe] font-bold font-mono">
                          {sc.matchContext.runsNeeded} Runs off {sc.matchContext.ballsRemaining} balls
                        </span>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-slate-400 text-[11px] leading-relaxed font-mono">
                      {details.desc}
                    </p>

                    {/* Duellists */}
                    <div className="grid grid-cols-2 gap-2 pt-2 text-[10px] font-mono border-t border-[#162a45]/40">
                      <div>
                        <span className="text-slate-500 block uppercase text-[8px]">Bowler</span>
                        <span className="text-[#facc15] font-bold">{sc.bowler.name}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block uppercase text-[8px]">Striker</span>
                        <span className="text-white font-bold">{sc.batter.name}</span>
                      </div>
                    </div>
                  </div>

                  {/* CTA Button */}
                  <div className="pt-5">
                    <button
                      onClick={() => {
                        setSelectedScenario(sc);
                        setView("arena");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="w-full py-2.5 bg-[#0d1527] hover:bg-blue-950 border border-blue-800 text-sky-400 hover:text-[#00f2fe] text-xs font-mono font-bold uppercase rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md"
                    >
                      <span>Challenge Tactical Matchup</span>
                      <ChevronRight className="w-3.5 h-3.5 text-[#00f2fe]" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* TACTICAL THEORY BOOK / PLAYBOOK GUIDELINES */}
        <section id="playbook" className="bg-[#070b14]/80 border-t border-[#162a45]/60 py-16 z-10">
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6">
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              {/* Left explanation column */}
              <div className="lg:col-span-5 space-y-4">
                <span className="text-[10px] font-mono text-[#facc15] uppercase font-bold tracking-widest block bg-[#0d1527] border border-[#162a45] py-1 px-3.5 rounded-full w-fit">
                  Captain Training Handbook
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight font-sans">
                  The Physics of Outfield Alignment
                </h2>
                <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                  Fielding in cricket is a complex optimization puzzle. Placing a fielder in the wrong quadrant increases both boundary rates and rotational single ratios.
                </p>
                <div className="p-3 bg-[#0d1527] border border-blue-950/60 rounded-xl space-y-2 text-xs font-mono">
                  <div className="flex gap-2 items-center">
                    <BookOpen className="w-4 h-4 text-[#00f2fe]" />
                    <span className="text-white font-bold">Recommended Defending Tactics</span>
                  </div>
                  <p className="text-slate-400 text-[10px] sm:text-xs">
                    Ensure third man and backward point are compact against lateral movement, while spreading out long-on and deep mid-wicket for flat road trajectories.
                  </p>
                </div>
              </div>

              {/* Right column: tactical lessons */}
              <div className="lg:col-span-7 space-y-4">
                <div className="space-y-3">
                  
                  {/* Lesson 1 */}
                  <div className="p-4 bg-[#0d1527] border border-[#162a45] rounded-xl flex gap-4 items-start">
                    <div className="p-2 sm:p-2.5 rounded-lg bg-blue-950 border border-blue-800 text-[#00f2fe] text-xs font-mono font-bold shrink-0">
                      01
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-white uppercase font-mono">
                        The Corridor of Uncertainty Length
                      </h4>
                      <p className="text-slate-450 text-[10px] sm:text-xs leading-normal mt-1">
                        Bowling a good length just off stump line forces the batter to decide whether to play forward or back. A tight gully or second slip will intercept edge deflections.
                      </p>
                    </div>
                  </div>

                  {/* Lesson 2 */}
                  <div className="p-4 bg-[#0d1527] border border-[#162a45] rounded-xl flex gap-4 items-start">
                    <div className="p-2 sm:p-2.5 rounded-lg bg-blue-950 border border-blue-800 text-[#facc15] text-xs font-mono font-bold shrink-0">
                      02
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-white uppercase font-mono">
                        The Death Overs Spreads & Legal Limits
                      </h4>
                      <p className="text-slate-450 text-[10px] sm:text-xs leading-normal mt-1">
                        In limited overs cricket, keeping more than 5 boundary riders in the deep triggers an illegal field penalty, resulting in automatic opposing run bonuses. Space your 5 riders on high-risk boundaries.
                      </p>
                    </div>
                  </div>

                  {/* Lesson 3 */}
                  <div className="p-4 bg-[#0d1527] border border-[#162a45] rounded-xl flex gap-4 items-start">
                    <div className="p-2 sm:p-2.5 rounded-lg bg-blue-950 border border-blue-800 text-sky-400 text-xs font-mono font-bold shrink-0">
                      03
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-white uppercase font-mono">
                        Seam Swerving and Air Density
                      </h4>
                      <p className="text-slate-450 text-[10px] sm:text-xs leading-normal mt-1">
                        Cloud cover creates heavy moisture levels, trapping more air around the seam. This generates extreme swing. Place deeper slip fielders to intercept delayed cover drive timings!
                      </p>
                    </div>
                  </div>

                </div>
              </div>

            </div>

          </div>
        </section>

        {/* Footer Area */}
        <footer className="border-t border-[#162a45]/80 bg-[#04060b] py-8 z-10 px-4 sm:px-6">
          <div className="max-w-7xl w-full mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-500 uppercase">
                © {new Date().getFullYear()} CricMind AI Strategy Laboratory. All Rights Reserved.
              </span>
            </div>
            
            <div className="flex gap-4 text-xs font-mono text-slate-500">
              <span className="text-sky-500 font-bold">Ground Commander Engine</span>
              <span>•</span>
              <span>Terms of Play</span>
              <span>•</span>
              <button onClick={() => setView("arena")} className="hover:text-[#00f2fe] text-slate-400 font-bold transition-colors cursor-pointer">
                Quick Arena Boot
              </button>
            </div>
          </div>
        </footer>
      </div>
    );
  };

  // Counting Deep Riders for Limited-Overs Compliance Alert
  const deepCount = fielders.filter((f) => f.isDeep).length;
  const isIllegalField = deepCount > 5;

  const handleLoadSetup = (setup: any) => {
    setSelectedLine(setup.line);
    setSelectedLength(setup.length);
    setSelectedShot(setup.shot);
    setFielders(setup.fielders);
    setIsAuthOpen(false);
  };

  const renderActiveView = () => {
    if (view === "landing") {
      return renderLandingPage();
    }
    
    // allow access only if logged in & email verified
    if (!user || !user.isVerified) {
      return (
        <AccessLockGate 
          onSuccess={() => setView("arena")} 
        />
      );
    }

    return (
      <div className="min-h-screen bg-[#04060b] text-slate-100 flex flex-col font-sans relative overflow-x-hidden antialiased">
      {/* Structural Stadium Arena Ambient Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[150px] bg-[radial-gradient(ellipse_at_center,rgba(0,242,254,0.02)_0%,transparent_70%)] pointer-events-none" />

      {/* Stadium Control Center Header */}
      <header className="bg-[#070b14] border-b border-[#162a45]/80 flex items-center justify-between px-4 sm:px-8 shadow-lg z-10 py-4 min-h-[5rem]">
        <div className="max-w-7xl w-full mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Left Block: Situation Details */}
          <div className="flex items-center gap-4 flex-wrap sm:flex-nowrap">
            <button
              onClick={() => setView("landing")}
              className="flex items-center gap-1 text-xs font-mono font-bold text-sky-400 hover:text-white bg-[#0d1527] border border-blue-800/60 rounded-lg py-1.5 px-3 transition-colors cursor-pointer shrink-0 shadow mr-1 hover:bg-blue-950/80"
            >
              <ChevronLeft className="w-3.5 h-3.5 text-[#00f2fe]" />
              <span>Home</span>
            </button>
            
            <button
              onClick={() => setIsAuthOpen(true)}
              className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#facc15] hover:text-white bg-[#0d1527] border border-[#162a45]/80 hover:border-yellow-500/30 rounded-lg py-1.5 px-3 transition-colors cursor-pointer shrink-0 shadow mr-1"
            >
              <Database className="w-3.5 h-3.5 text-blue-400" />
              {user ? (
                <span className="max-w-[70px] truncate">{user.email.split("@")[0]}</span>
              ) : (
                <span>Sync Stash</span>
              )}
            </button>
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#facc15] font-black">Match Situation</span>
              <h1 className="text-xl sm:text-2xl font-black tracking-tighter">
                {activeBowler.handedness === "Left" ? "LHB" : "RHB"} <span className="text-[#00f2fe]">vs</span> {activeBatter.handedness === "Left" ? "LHB" : "RHB"} Matchup
              </h1>
            </div>
            <div className="h-10 w-[2px] bg-slate-800 hidden sm:block"></div>
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-mono">Required Target</span>
              <span className="text-sm sm:text-lg font-mono text-[#00f2fe] font-bold">
                {matchContextState.runsNeeded} OFF {matchContextState.ballsRemaining} BALLS
              </span>
            </div>
          </div>

          {/* Middle Preset selector embedded directly and cleanly */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase tracking-[0.1em] text-slate-400 font-mono">Scenario:</span>
            <select
              value={selectedScenario.id}
              onChange={(e) => {
                const found = allScenarios.find((item) => item.id === e.target.value);
                if (found) setSelectedScenario(found);
              }}
              className="bg-[#0d1527] border border-[#162a45] rounded p-1 text-xs text-[#facc15] font-bold focus:outline-none focus:border-blue-500 cursor-pointer max-w-[200px]"
            >
              {allScenarios.map((sc) => (
                <option key={sc.id} value={sc.id}>
                  {sc.name}
                </option>
              ))}
            </select>
          </div>

          {/* Right Block: Live Player Matchups info */}
          <div className="flex items-center gap-3 text-right">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-[0.2em] text-slate-400 italic">Bowler</span>
              <span className="font-bold text-sm sm:text-base font-mono">{activeBowler.name.toUpperCase()}</span>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border border-blue-800 bg-[#0d1527] flex items-center justify-center font-bold text-[#facc15] shrink-0 text-sm sm:text-base">
              {activeBowler.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
            </div>
            <div className="w-1 md:w-2"></div>
            <div className="flex flex-col items-start text-left">
              <span className="text-[10px] uppercase tracking-[0.2em] text-slate-400 italic">Striker</span>
              <span className="font-bold text-sm sm:text-base font-mono">{activeBatter.name.toUpperCase()}</span>
            </div>
          </div>

        </div>
      </header>

      {/* Main Core Body */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 relative">
        
        {/* LEFT COLUMN: Match Settings & Weather conditions (lg:col-span-3) */}
        <section className="lg:col-span-3 flex flex-col gap-5">
          
          {/* Situation Card */}
          <div className="bg-[#070b14]/80 border border-[#162a45] rounded-xl p-4 shadow-xl relative overflow-hidden">
            <h3 className="text-xs font-mono tracking-widest text-[#facc15] uppercase border-b border-[#162a45] pb-2 mb-3.5 flex items-center gap-1.5 font-bold">
              <Radio className="w-3.5 h-3.5 text-[#00f2fe]" />
              Live Over Tracker
            </h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-[#0d1527] p-2.5 rounded-lg border border-[#162a45]">
                <span className="text-xs text-slate-400 font-medium uppercase tracking-wider font-mono">Batting Team</span>
                <span className="text-xs font-bold text-[#00f2fe] font-mono">{selectedScenario.matchContext.teamBatting}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-[#0d1527] p-2.5 rounded-lg border border-[#162a45] text-center">
                  <span className="text-[10px] uppercase font-mono text-slate-500 block mb-1">Runs Needed</span>
                  <span className="text-lg font-mono font-bold text-white tracking-tight">
                    {matchContextState.runsNeeded}
                  </span>
                </div>
                <div className="bg-[#0d1527] p-2.5 rounded-lg border border-[#162a45] text-center">
                  <span className="text-[10px] uppercase font-mono text-slate-500 block mb-1">Balls Left</span>
                  <span className="text-lg font-mono font-bold text-[#facc15] tracking-tight">
                    {matchContextState.ballsRemaining}
                  </span>
                </div>
              </div>

              {/* Reset Situation button */}
              <button
                onClick={handleResetMatch}
                className="w-full py-2 px-3 border border-blue-950 hover:border-blue-800 rounded bg-[#070b14] text-sky-400 hover:text-[#00f2fe] hover:bg-[#0d1527] text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Over Condition
              </button>
            </div>
          </div>

          {/* Environmental Turf Analyzer Section */}
          <div className="bg-[#0d1527] border border-[#162a45] rounded-xl p-4 shadow-xl flex-grow">
            <h3 className="text-xs font-mono tracking-widest text-[#facc15] uppercase border-b border-[#162a45] pb-2 mb-3.5 flex items-center gap-1.5 font-bold">
              <Cloud className="w-3.5 h-3.5 text-[#00f2fe]" />
              Climate & Surface (Tactical)
            </h3>

            {/* Pitch Customizer */}
            <div className="mb-4">
              <label className="text-[10px] tracking-wider uppercase font-mono text-slate-500 block mb-1.5">
                Turf Conditions:
              </label>
              <select
                value={activePitch.id}
                onChange={(e) => {
                  const found = PITCH_CONDITIONS.find((p) => p.id === e.target.value);
                  if (found) setActivePitch(found);
                }}
                className="w-full bg-[#0d1527] border border-[#162a45] p-2 text-xs font-mono rounded text-[#00f2fe] focus:outline-none focus:border-blue-500"
              >
                {PITCH_CONDITIONS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-slate-400 font-mono mt-1 leading-normal italic">
                {activePitch.description}
              </p>
            </div>

            {/* Weather Customizer */}
            <div className="mb-4">
              <label className="text-[10px] tracking-wider uppercase font-mono text-slate-500 block mb-1.5">
                Atmosphere:
              </label>
              <select
                value={activeWeather.id}
                onChange={(e) => {
                  const found = WEATHERS.find((w) => w.id === e.target.value);
                  if (found) setActiveWeather(found);
                }}
                className="w-full bg-[#0d1527] border border-[#162a45] p-2 text-xs font-mono rounded text-[#00f2fe] focus:outline-none focus:border-blue-500"
              >
                {WEATHERS.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-slate-400 font-mono mt-1 leading-normal italic">
                {activeWeather.description}
              </p>
            </div>

            {/* Environmental stat sliders */}
            <div className="space-y-2 pt-3 border-t border-[#162a45] text-xs">
              <div className="flex justify-between font-mono text-[9px] text-slate-400">
                <span>Lateral Swing:</span>
                <span className="text-[#facc15]">{(activeWeather.swingModifier * 100).toFixed(0)}%</span>
              </div>
              <div className="w-full h-1.5 bg-[#070b14] rounded-full">
                <div
                  className="h-full bg-gradient-to-r from-[#facc15] to-blue-500 rounded-full"
                  style={{ width: `${activeWeather.swingModifier * 100}%` }}
                />
              </div>

              <div className="flex justify-between font-mono text-[9px] text-slate-400">
                <span>Spin assistance:</span>
                <span className="text-[#00f2fe]">{(activePitch.spinAssistance * 100).toFixed(0)}%</span>
              </div>
              <div className="w-full h-1.5 bg-[#070b14] rounded-full">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-[#00f2fe] rounded-full"
                  style={{ width: `${activePitch.spinAssistance * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Competitors match-up sheet */}
          <div className="bg-[#070b14]/80 border border-[#162a45] rounded-xl p-4 shadow-xl">
            <div className="flex flex-col gap-2 border-b border-[#162a45]/80 pb-3 mb-3">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-mono tracking-widest text-[#facc15] uppercase flex items-center gap-1.5 font-bold">
                  <Users className="w-3.5 h-3.5 text-orange-400" />
                  Duels Lineup
                </h3>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setIsPlayerAddOpen(true)}
                  className="flex-1 flex items-center justify-center gap-1 px-2 py-1 bg-blue-950/40 border border-blue-500/30 hover:border-[#00f2fe] text-[9.5px] font-mono rounded text-[#00f2fe] cursor-pointer hover:bg-slate-900 transition-all"
                >
                  <UserPlus className="w-3 h-3" />
                  <span>+ Custom Player</span>
                </button>
                <button
                  onClick={() => setIsRosterOpen(true)}
                  className="flex-1 flex items-center justify-center gap-1 px-2 py-1 bg-sky-950/30 border border-sky-500/35 hover:border-[#facc15] text-[9.5px] font-mono rounded text-sky-300 hover:text-white cursor-pointer hover:bg-[#0d1527] transition-all"
                >
                  <Users className="w-3 h-3 text-sky-450" />
                  <span>📋 Squad Directory</span>
                </button>
              </div>
            </div>

            {/* Batter customizer */}
            <div className="mb-3.5">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] text-slate-500 font-mono uppercase">Striker Batter</span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setActiveBatter((prev) => ({ ...prev, handedness: "Right" }))}
                    className={`text-[9px] font-mono px-1.5 py-0.5 rounded border transition-all ${activeBatter.handedness === "Right" ? "bg-[#0d1527] border-[#00f2fe] text-[#00f2fe] shadow-[0_0_8px_rgba(0,242,254,0.3)]" : "border-slate-800 text-slate-500 hover:text-slate-300"}`}
                  >
                    RHB
                  </button>
                  <button
                    onClick={() => setActiveBatter((prev) => ({ ...prev, handedness: "Left" }))}
                    className={`text-[9px] font-mono px-1.5 py-0.5 rounded border transition-all ${activeBatter.handedness === "Left" ? "bg-[#0d1527] border-[#00f2fe] text-[#00f2fe] shadow-[0_0_8px_rgba(0,242,254,0.3)]" : "border-slate-800 text-slate-500 hover:text-slate-300"}`}
                  >
                    LHB
                  </button>
                </div>
              </div>
              <select
                value={activeBatter.id}
                onChange={(e) => {
                  const b = allBatters.find((item) => item.id === e.target.value);
                  if (b) setActiveBatter(b);
                }}
                className="w-full bg-[#0d1527] border border-[#162a45] p-2 text-xs font-mono rounded text-slate-300 focus:outline-none focus:border-blue-500"
              >
                {allBatters.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <div className="text-[9px] font-mono mt-1 text-slate-400 flex flex-col gap-0.5 leading-tight">
                <span><strong className="text-slate-300">Style:</strong> {activeBatter.style}</span>
                <span><strong className="text-slate-400">Weakness:</strong> {activeBatter.weaknesses[0]}</span>
              </div>
            </div>

            {/* Bowler Customizer */}
            <div>
              <span className="text-[10px] text-slate-500 font-mono uppercase block mb-1">Active Bowler</span>
              <select
                value={activeBowler.id}
                onChange={(e) => {
                  const b = allBowlers.find((item) => item.id === e.target.value);
                  if (b) setActiveBowler(b);
                }}
                className="w-full bg-[#0d1527] border border-[#162a45] p-2 text-xs font-mono rounded text-slate-300 focus:outline-none focus:border-blue-500"
              >
                {allBowlers.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <div className="text-[9px] font-mono mt-1 text-slate-400 flex flex-col gap-0.5 leading-tight">
                <span><strong className="text-slate-300">Type:</strong> {activeBowler.style}</span>
                <span><strong className="text-slate-400">Strength:</strong> {activeBowler.strengths[0]}</span>
              </div>
            </div>
          </div>

        </section>

        {/* CENTER COLUMN: Interactive 2D Field Builder Map (lg:col-span-5) */}
        <section className="lg:col-span-5 flex flex-col gap-4">
          
          {/* Main Field Builder container */}
          <div className="bg-[#070b14]/80 border border-[#162a45] rounded-xl p-4 shadow-xl flex-grow flex flex-col justify-between relative overflow-hidden">
            {/* Ambient Background Grid lines */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(0,242,254,0.01)_1.5px,transparent_1.5px),linear-gradient(90deg,rgba(0,242,254,0.01)_1.5px,transparent_1.5px)] bg-[size:25px_25px] pointer-events-none" />

            <div className="relative z-10">
              {/* Fielding Preset Picker Rail */}
              <div className="mb-4">
                <span className="text-[10px] tracking-wider uppercase font-mono text-slate-500 block mb-2">
                  Captain Fielding presets:
                </span>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-2 gap-1.5">
                  <button
                    onClick={() => applyFieldPreset("Balanced Rings")}
                    className="p-1.5 rounded bg-[#0d1527] border border-[#162a45] hover:border-blue-500/40 text-[10px] font-mono font-medium text-slate-300 hover:text-white text-center transition-colors truncate"
                  >
                    Balanced Ring
                  </button>
                  <button
                    onClick={() => applyFieldPreset("All-Out Slip Attack (Test style)")}
                    className="p-1.5 rounded bg-[#0d1527] border border-[#162a45] hover:border-blue-500/40 text-[10px] font-mono font-medium text-slate-300 hover:text-white text-center transition-colors truncate"
                  >
                    Slip Attack
                  </button>
                  <button
                    onClick={() => applyFieldPreset("T20 Death Overs (Spread field)")}
                    className="p-1.5 rounded bg-[#0d1527] border border-[#162a45] hover:border-blue-500/40 text-[10px] font-mono font-medium text-slate-300 hover:text-white text-center transition-colors truncate"
                  >
                    Death Cover
                  </button>
                  <button
                    onClick={() => applyFieldPreset("Spin Target Trap")}
                    className="p-1.5 rounded bg-[#0d1527] border border-[#162a45] hover:border-blue-500/40 text-[10px] font-mono font-medium text-slate-300 hover:text-white text-center transition-colors truncate"
                  >
                    Close Spin Trap
                  </button>
                  <button
                    onClick={() => setIsAuthOpen(true)}
                    className="col-span-2 md:col-span-4 lg:col-span-2 p-1.5 rounded bg-blue-950/20 border border-blue-500/30 hover:border-blue-400 text-[10px] font-mono font-bold text-[#00f2fe] flex items-center justify-center gap-1.5 transition-all cursor-pointer hover:bg-blue-950/45 shrink-0"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Backup Custom Pitch & Field ({user ? "Save" : "Sync"})</span>
                  </button>
                </div>
              </div>

              {/* Fielder Violation Notification banner */}
              {isIllegalField && (
                <div className="mb-3.5 p-2 rounded bg-rose-950/20 border border-rose-900/30 text-rose-400 text-xs flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                  <span className="leading-snug font-mono">
                    <strong>Rule infringement:</strong> More than 5 players deep on boundary! Opposing run rate bonus active.
                  </span>
                </div>
              )}

              {/* High precision 2D Field component */}
              <CricketField
                fielders={fielders}
                onUpdateFielders={setFielders}
                batterHandedness={activeBatter.handedness}
                selectedLine={selectedLine}
                selectedLength={selectedLength}
                isSimulating={isSimulating}
                outcome={outcome}
              />

              {/* Interactive 22-Yard Pitch Map below the 360 field */}
              <div className="mt-4">
                <PitchMap
                  selectedLine={selectedLine}
                  onSelectLine={setSelectedLine}
                  selectedLength={selectedLength}
                  onSelectLength={setSelectedLength}
                  isSimulating={isSimulating}
                  outcome={outcome}
                  batterHandedness={activeBatter.handedness}
                />
              </div>
            </div>

            {/* Quick tactical help info */}
            <div className="p-3 bg-[#0d1527] border border-[#162a45] rounded-lg text-[10px] text-slate-300 leading-normal flex items-start gap-2.5 mt-4">
              <HelpCircle className="w-4 h-4 text-[#facc15] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#00f2fe]">Tactical Tip:</strong> Drag fielder pins near outer limits to guard boundary lines and turn boundaries (4s/6s) into singles or catches. Place them in the inner ring to dry up rotating strike taps!
              </div>
            </div>
          </div>

        </section>

        {/* RIGHT COLUMN: Tactical controls & Action execution & Gauges & Logs (lg:col-span-4) */}
        <section className="lg:col-span-4 flex flex-col gap-4">

          {/* Tactical Configurator Dials Card */}
          <div className="bg-[#070b14]/80 border border-[#162a45] rounded-xl p-4 shadow-xl">
            <h3 className="text-xs font-mono tracking-widest text-[#facc15] uppercase border-b border-[#162a45] pb-2 mb-4 flex items-center gap-1.5 font-bold">
              <Crosshair className="w-3.5 h-3.5 text-[#00f2fe]" />
              Tactical Match Play
            </h3>

            {/* Bowling Line Choices */}
            <div className="mb-3">
              <span className="text-[10px] tracking-wider uppercase font-mono text-slate-500 block mb-1.5">
                Bowler Line:
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {["Outside Off", "Wide Outside Off", "At Stumps", "Leg-stump"].map((line) => (
                  <button
                    key={line}
                    onClick={() => setSelectedLine(line)}
                    className={`p-1.5 rounded text-[10px] font-mono leading-tight border transition-all ${selectedLine === line ? "bg-[#facc15]/10 border-[#facc15] text-[#facc15] font-bold" : "bg-[#0d1527] border-[#162a45] text-slate-400 hover:text-white"}`}
                  >
                    {line.replace("Outside ", "Off ").replace("Wide Off ", "Wide Off")}
                  </button>
                ))}
              </div>
            </div>

            {/* Bowling Length Choices */}
            <div className="mb-4">
              <span className="text-[10px] tracking-wider uppercase font-mono text-slate-500 block mb-1.5">
                Delivery Length:
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {["Yorker", "Good Length", "Full Pitch", "Short Pitch"].map((len) => (
                  <button
                    key={len}
                    onClick={() => setSelectedLength(len)}
                    className={`p-1.5 rounded text-[10px] font-mono leading-tight border transition-all ${selectedLength === len ? "bg-[#00f2fe]/10 border-[#00f2fe] text-[#00f2fe] font-bold" : "bg-[#0d1527] border-[#162a45] text-slate-400 hover:text-white"}`}
                  >
                    {len}
                  </button>
                ))}
              </div>
            </div>

            {/* Batting response Choice */}
            <div className="mb-4 pt-3.5 border-t border-[#162a45]">
              <span className="text-[10px] tracking-wider uppercase font-mono text-[#00f2fe] block mb-1.5 font-bold">
                Opponent Batting Shot:
              </span>
              <select
                value={selectedShot}
                onChange={(e) => setSelectedShot(e.target.value)}
                className="w-full bg-[#0d1527] border border-[#162a45] rounded text-xs font-semibold text-[#00f2fe] p-2 focus:outline-none focus:border-[#00f2fe]"
              >
                <option value="Defensive Block">Defensive Stamped Block (Safe)</option>
                <option value="Rotate Strike / Tap & Run">Rotate Strike / Tap & Run (Gaps)</option>
                <option value="Aggressive Cover Drive">Classic Aggressive Cover Drive (Offside)</option>
                <option value="Slog Sweep">Slog Sweep over Cow Corner (Legside)</option>
                <option value="Lofted Straight Drive">Lofted Straight Drive (Down V)</option>
                <option value="Upper Cut / Hook">Upper Cut / Hook (Off Bouncer)</option>
              </select>
            </div>

            {/* Large glowing simulate delivery button */}
            <button
               onClick={handleSimulateBall}
               disabled={isSimulating || matchContextState.ballsRemaining <= 0}
               className={`w-full py-3 px-4 rounded font-mono text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2.5 transition-all shadow-md ${
                 matchContextState.ballsRemaining <= 0
                   ? "bg-[#0d1527] text-slate-600 cursor-not-allowed border border-[#162a45]"
                   : isSimulating
                     ? "bg-[#facc15]/10 text-[#facc15] border border-[#facc15]/40 cursor-wait"
                     : "bg-gradient-to-r from-amber-500 via-sky-600 to-[#00f2fe] text-slate-100 hover:brightness-110 active:scale-[0.98]"
               }`}
            >
              {isSimulating ? (
                <>
                  <span className="w-4 h-4 border-2 border-[#facc15] border-t-transparent rounded-full animate-spin shrink-0" />
                  Running Tactical Simulation...
                </>
              ) : matchContextState.ballsRemaining <= 0 ? (
                "End of Simulated Over"
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  ⚡ Simulate Ball Delivery
                </>
              )}
            </button>
          </div>

          {/* Probability metric Gauges container */}
          <ProbabilityGauges
            winProbability={liveProbabilities.winProbability}
            boundaryLikelihood={liveProbabilities.boundaryLikelihood}
            wicketProbability={liveProbabilities.wicketProbability}
          />

          {/* Outcome Commentary Log */}
          <div className="bg-[#070b14]/90 border border-[#162a45] rounded-xl p-4 shadow-xl flex-grow overflow-hidden flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-mono tracking-widest text-[#facc15] uppercase border-b border-[#162a45] pb-2 mb-3 flex items-center gap-1.5 font-bold">
                <FileText className="w-3.5 h-3.5 text-[#00f2fe]" />
                Live Commentary Soundboard
              </h3>

              <div className="min-h-[110px] overflow-y-auto pr-1">
                <AnimatePresence mode="wait">
                  {outcome && !isSimulating ? (
                    <motion.div
                      key={outcome.event}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="space-y-2.5"
                    >
                      {/* Metric Banner Tag */}
                      <div className="flex justify-between items-center bg-[#0d1527] py-1.5 px-3 rounded border border-[#162a45]">
                        <span className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-wide">
                          Play Record:
                        </span>
                        <div className="flex gap-2 items-center">
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase font-mono ${
                            outcome.event.includes("Wicket") ? "bg-rose-950/40 text-rose-450 border border-rose-900/50" : "bg-[#00f2fe]/10 text-[#00f2fe]"
                          }`}>
                            {outcome.event}
                          </span>
                          <span className="text-[10px] font-mono text-[#00f2fe] font-black bg-slate-950 rounded px-1.5 py-0.5">
                            {outcome.runs} Run(s)
                          </span>
                        </div>
                      </div>

                      {/* Descriptive commentary */}
                      <p className="text-xs text-slate-300 leading-relaxed font-mono">
                        {outcome.commentary}
                      </p>
                    </motion.div>
                  ) : (
                    <div className="h-[100px] flex flex-col items-center justify-center text-center text-slate-500 pb-2">
                      {isSimulating ? (
                        <>
                          <div className="flex gap-2 mb-2 items-center justify-center">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#facc15] animate-ping" />
                            <span className="font-mono text-[11px] text-[#facc15] font-black uppercase tracking-wider">
                              SIMULATION LIVE...
                            </span>
                          </div>
                          <p className="text-[9px] font-mono text-slate-400 max-w-[240px] leading-relaxed mx-auto uppercase">
                            Visual ball tracker coordinates streaming in real time
                          </p>
                        </>
                      ) : (
                        <>
                          <Clock className="w-6 h-6 text-[#162a45] mb-1.5" />
                          <p className="text-[10px] font-mono uppercase tracking-widest text-slate-600">
                            Awaiting Delivery Simulation
                          </p>
                        </>
                      )}
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

        </section>

      </main>

      {/* FOOTER: EXPANDED DETAILED AI COACH RECOMMENDATIONS TERMINAL (Across full-width) */}
      <footer className="max-w-7xl w-full mx-auto p-4 sm:p-6 pt-0 z-10">
        <div className="bg-[#070b14]/80 border border-[#162a45] rounded-xl p-5 shadow-2xl relative overflow-hidden">
          {/* Subtle Cyber Corner Marks */}
          <div className="absolute top-0 left-0 w-3 h-3 border-t border-l border-blue-800/30" />
          <div className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-blue-800/30" />

          {/* Heading */}
          <div className="flex items-center justify-between border-b border-[#162a45] pb-3 mb-4 flex-wrap gap-2">
            <div className="flex items-center gap-2.5">
              <div className="p-1 px-2 text-[10px] font-mono bg-[#0d1527] text-[#00f2fe] border border-[#162a45] rounded uppercase tracking-wider font-bold">
                Ground Commander
              </div>
              <h2 className="text-sm font-bold tracking-tight text-white uppercase flex items-center gap-1.5 font-mono">
                <Sparkles className="w-4 h-4 text-[#facc15]" />
                AI Strategy Coach Advisor
              </h2>
            </div>
            <span className="text-[9px] font-mono text-slate-500">
              Powered by Gemini 2.5 Flash Model
            </span>
          </div>

          {/* Core Content Analysis */}
          <div className="min-h-[140px] flex flex-col justify-center">
            {isCoachLoading ? (
              <div className="flex flex-col items-center justify-center py-6 text-slate-400">
                {/* Typing Indicator design */}
                <div className="flex gap-1.5 mb-2.5">
                  <span className="w-2 h-2 rounded-full bg-[#facc15] animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-2 h-2 rounded-full bg-[#00f2fe] animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" />
                </div>
                <p className="text-xs font-mono tracking-widest text-[#facc15] uppercase animate-pulse">
                  Analyzing field layout coverage & corridor lines...
                </p>
              </div>
            ) : coachAdvice ? (
              <div className="coach-markdown text-slate-300 text-xs leading-relaxed space-y-4">
                {/* Visual Coach Avatar bubble */}
                <div className="flex gap-3.5 items-start">
                  <div className="p-2 border border-[#162a45] bg-[#0d1527] rounded-lg shrink-0 text-center">
                    <User className="w-5 h-5 text-[#00f2fe] mx-auto" />
                    <span className="text-[8px] font-mono font-bold text-slate-400 block mt-1 uppercase">
                      Coach
                    </span>
                  </div>
                  
                  {/* Clean Formatted Text */}
                  <div className="prose prose-invert prose-xs max-w-none text-slate-300">
                    <div className="whitespace-pre-line leading-relaxed font-mono">
                      {coachAdvice}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500">
                <p className="text-xs font-mono uppercase tracking-wider mb-1 text-slate-300">
                  Ready, Captain! Set your 2D fielding positions and click simulate.
                </p>
                <p className="text-[10px] text-slate-500 font-mono">
                  Your team depends on your alignment. Review lines, lengths, and weather swing help.
                </p>
              </div>
            )}
          </div>
        </div>
      </footer>
      </div>
    );
  };

  return (
    <>
      {renderActiveView()}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoadSetup={handleLoadSetup}
        currentSetupData={view === "arena" ? {
          line: selectedLine,
          length: selectedLength,
          shot: selectedShot,
          fielders: fielders,
        } : undefined}
      />
      <AddPlayerModal
        isOpen={isPlayerAddOpen}
        onClose={() => setIsPlayerAddOpen(false)}
        onAddBatter={handleAddBatter}
        onAddBowler={handleAddBowler}
      />
      <AddScenarioModal
        isOpen={isScenarioAddOpen}
        onClose={() => setIsScenarioAddOpen(false)}
        battersList={allBatters}
        bowlersList={allBowlers}
        onAddScenario={handleAddScenario}
      />
      <RosterDirectoryModal
        isOpen={isRosterOpen}
        onClose={() => setIsRosterOpen(false)}
        allBatters={allBatters}
        allBowlers={allBowlers}
        activeBatter={activeBatter}
        activeBowler={activeBowler}
        setActiveBatter={setActiveBatter}
        setActiveBowler={setActiveBowler}
        customBatters={customBatters}
        customBowlers={customBowlers}
        onDeleteBatter={handleDeleteBatter}
        onDeleteBowler={handleDeleteBowler}
      />
    </>
  );
}
