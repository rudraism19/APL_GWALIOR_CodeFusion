import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Trophy, Sparkles, Plus, Compass } from "lucide-react";
import { PlayerProfile, BowlerProfile, ScenarioPreset, PitchCondition, WeatherCondition } from "../types";
import { PITCH_CONDITIONS, WEATHERS } from "../utils/engine";

interface AddScenarioModalProps {
  isOpen: boolean;
  onClose: () => void;
  battersList: PlayerProfile[];
  bowlersList: BowlerProfile[];
  onAddScenario: (scenario: ScenarioPreset) => void;
}

export default function AddScenarioModal({
  isOpen,
  onClose,
  battersList,
  bowlersList,
  onAddScenario,
}: AddScenarioModalProps) {
  const [name, setName] = useState("");
  const [teamBatting, setTeamBatting] = useState("Royal Challengers");
  const [teamBowling, setTeamBowling] = useState("Mumbai Indians");
  const [runsNeeded, setRunsNeeded] = useState(15);
  const [ballsRemaining, setBallsRemaining] = useState(6);
  
  const [selectedBatterId, setSelectedBatterId] = useState(battersList[0]?.id || "");
  const [selectedBowlerId, setSelectedBowlerId] = useState(bowlersList[0]?.id || "");
  const [selectedPitchId, setSelectedPitchId] = useState(PITCH_CONDITIONS[0].id);
  const [selectedWeatherId, setSelectedWeatherId] = useState(WEATHERS[1].id);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg("Please enter a scenario description name.");
      return;
    }
    if (!teamBatting.trim() || !teamBowling.trim()) {
      setErrorMsg("Please provide both batting and bowling team identities.");
      return;
    }
    if (runsNeeded < 1 || runsNeeded > 99) {
      setErrorMsg("Runs needed must be between 1 and 99.");
      return;
    }
    if (ballsRemaining < 1 || ballsRemaining > 60) {
      setErrorMsg("Balls remaining must be between 1 and 60.");
      return;
    }

    const batter = battersList.find(b => b.id === selectedBatterId) || battersList[0];
    const bowler = bowlersList.find(b => b.id === selectedBowlerId) || bowlersList[0];
    const pitch = PITCH_CONDITIONS.find(p => p.id === selectedPitchId) || PITCH_CONDITIONS[0];
    const weather = WEATHERS.find(w => w.id === selectedWeatherId) || WEATHERS[0];

    const cleanId = `custom-sc-${Date.now()}`;

    const newScenario: ScenarioPreset = {
      id: cleanId,
      name: name.trim(),
      matchContext: {
        teamBatting: teamBatting.trim(),
        teamBowling: teamBowling.trim(),
        runsNeeded: Number(runsNeeded),
        ballsRemaining: Number(ballsRemaining)
      },
      batter,
      bowler,
      pitch,
      weather
    };

    onAddScenario(newScenario);
    onClose();

    // Reset fields
    setName("");
    setTeamBatting("Royal Challengers");
    setTeamBowling("Mumbai Indians");
    setRunsNeeded(15);
    setBallsRemaining(6);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[250] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-[#070b14] border border-[#162a45] rounded-xl p-6 max-w-lg w-full shadow-2xl relative text-slate-100 max-h-[92vh] overflow-y-auto"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 hover:bg-slate-900 rounded"
          >
            <X className="w-5 h-5" />
          </button>

          <h3 className="text-base font-black font-mono tracking-wider uppercase text-white mb-2 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#facc15]" />
            Construct Custom Match Scenario
          </h3>
          <p className="text-xs text-slate-400 font-sans mb-4">
            Design high-intensity situations, team matchups, target scores, pitch wear, and weather criteria.
          </p>

          {errorMsg && (
            <div className="bg-rose-950/30 border border-rose-900/55 p-2 rounded text-xs text-rose-400 font-mono mb-3">
              ✕ {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Scenario Name */}
            <div>
              <label className="text-[10px] tracking-wider uppercase font-mono text-slate-500 block mb-1">
                Scenario Headline (e.g. IPL Derby, Last Ball Thriller):
              </label>
              <input
                type="text"
                required
                maxLength={45}
                placeholder="e.g. Super Over Clash: Bangalore vs Chennai"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#0d1527] border border-[#162a45] p-2 text-xs font-mono rounded text-[#00f2fe] focus:outline-none focus:border-blue-500 transition-all"
              />
            </div>

            {/* Match details columns */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] tracking-wider uppercase font-mono text-slate-500 block mb-1">
                  Batting Team Host:
                </label>
                <input
                  type="text"
                  required
                  maxLength={20}
                  value={teamBatting}
                  onChange={(e) => setTeamBatting(e.target.value)}
                  className="w-full bg-[#0d1527] border border-[#162a45] p-2 text-xs font-mono rounded text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-[10px] tracking-wider uppercase font-mono text-slate-500 block mb-1">
                  Bowling Team Attack:
                </label>
                <input
                  type="text"
                  required
                  maxLength={20}
                  value={teamBowling}
                  onChange={(e) => setTeamBowling(e.target.value)}
                  className="w-full bg-[#0d1527] border border-[#162a45] p-2 text-xs font-mono rounded text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Score Pressure Targets */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] tracking-wider uppercase font-mono text-slate-500 block mb-1">
                  Runs Required:
                </label>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={runsNeeded}
                  onChange={(e) => setRunsNeeded(Math.max(1, Number(e.target.value)))}
                  className="w-full bg-[#0d1527] border border-[#162a45] p-2 text-xs font-mono rounded text-[#facc15] focus:outline-none focus:border-blue-500 font-bold"
                />
              </div>

              <div>
                <label className="text-[10px] tracking-wider uppercase font-mono text-slate-500 block mb-1">
                  Balls Remaining:
                </label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={ballsRemaining}
                  onChange={(e) => setBallsRemaining(Math.max(1, Number(e.target.value)))}
                  className="w-full bg-[#0d1527] border border-[#162a45] p-2 text-xs font-mono rounded text-[#facc15] focus:outline-none focus:border-blue-500 font-bold"
                />
              </div>
            </div>

            {/* Duo Lineup selection */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] tracking-wider uppercase font-mono text-slate-500 block mb-1">
                  Select Active Striker:
                </label>
                <select
                  value={selectedBatterId}
                  onChange={(e) => setSelectedBatterId(e.target.value)}
                  className="w-full bg-[#0d1527] border border-[#162a45] p-2 text-xs font-mono rounded text-slate-300 focus:outline-none focus:border-blue-500"
                >
                  {battersList.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] tracking-wider uppercase font-mono text-slate-500 block mb-1">
                  Select Active Bowler:
                </label>
                <select
                  value={selectedBowlerId}
                  onChange={(e) => setSelectedBowlerId(e.target.value)}
                  className="w-full bg-[#0d1527] border border-[#162a45] p-2 text-xs font-mono rounded text-slate-300 focus:outline-none focus:border-blue-500"
                >
                  {bowlersList.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Environmental Setup */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] tracking-wider uppercase font-mono text-slate-500 block mb-1">
                  Pitch State:
                </label>
                <select
                  value={selectedPitchId}
                  onChange={(e) => setSelectedPitchId(e.target.value)}
                  className="w-full bg-[#0d1527] border border-[#162a45] p-2 text-xs font-mono rounded text-slate-300 focus:outline-none focus:border-blue-500"
                >
                  {PITCH_CONDITIONS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] tracking-wider uppercase font-mono text-slate-500 block mb-1">
                  Weather & Atmosphere:
                </label>
                <select
                  value={selectedWeatherId}
                  onChange={(e) => setSelectedWeatherId(e.target.value)}
                  className="w-full bg-[#0d1527] border border-[#162a45] p-2 text-xs font-mono rounded text-slate-300 focus:outline-none focus:border-blue-500"
                >
                  {WEATHERS.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-bold text-xs uppercase tracking-wider font-mono rounded-lg transition-all flex items-center justify-center gap-1.5 hover:brightness-110 active:scale-[0.98] shadow-[0_4px_12px_rgba(250,204,21,0.2)]"
            >
              <Plus className="w-4 h-4" />
              <span>Instantiate Custom Team Scenario</span>
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
