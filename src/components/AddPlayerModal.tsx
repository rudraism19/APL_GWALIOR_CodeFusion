import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, X, User, ChevronRight, Check } from "lucide-react";
import { PlayerProfile, BowlerProfile } from "../types";

interface AddPlayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddBatter: (batter: PlayerProfile) => void;
  onAddBowler: (bowler: BowlerProfile) => void;
}

export default function AddPlayerModal({
  isOpen,
  onClose,
  onAddBatter,
  onAddBowler
}: AddPlayerModalProps) {
  const [role, setRole] = useState<"batter" | "bowler">("batter");
  const [name, setName] = useState("");
  const [handedness, setHandedness] = useState<"Right" | "Left">("Right");
  
  // Specific bowler or batter types
  const [batterStyle, setBatterStyle] = useState("Technical Top-Order Anchor");
  const [bowlerStyle, setBowlerStyle] = useState<BowlerProfile["style"]>("Express Pace & Yorker Spearhead");

  const [strength, setStrength] = useState("");
  const [weakness, setWeakness] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg("Please provide a valid player name.");
      return;
    }
    if (!strength.trim() || !weakness.trim()) {
      setErrorMsg("Please fill out both primary strength and weakness.");
      return;
    }

    const cleanId = name.trim().toLowerCase().replace(/\s+/g, "-");

    if (role === "batter") {
      const newBatter: PlayerProfile = {
        id: `custom-b-${cleanId}-${Date.now()}`,
        name: `${name.trim()} (Custom)`,
        handedness: handedness,
        style: batterStyle,
        strengths: [strength.trim()],
        weaknesses: [weakness.trim()]
      };
      onAddBatter(newBatter);
    } else {
      const newBowler: BowlerProfile = {
        id: `custom-bowler-${cleanId}-${Date.now()}`,
        name: `${name.trim()} (Custom)`,
        style: bowlerStyle,
        arm: handedness,
        strengths: [strength.trim()],
        weaknesses: [weakness.trim()]
      };
      onAddBowler(newBowler);
    }

    // Reset Form
    setName("");
    setStrength("");
    setWeakness("");
    setErrorMsg(null);
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[250] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-[#070b14] border border-[#162a45] rounded-xl p-6 max-w-md w-full shadow-2xl relative text-slate-100"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 hover:bg-slate-900 rounded"
          >
            <X className="w-5 h-5" />
          </button>

          <h3 className="text-base font-black font-mono tracking-wider uppercase text-white mb-2 flex items-center gap-2">
            <User className="w-5 h-5 text-[#00f2fe]" />
            Register Lab Custom Athlete
          </h3>
          <p className="text-xs text-slate-400 font-sans mb-4">
            Design an extreme edge-case batter or bowler template to simulate boundary outcomes.
          </p>

          {/* Role selection tab pills */}
          <div className="flex bg-[#0b1220] p-1 border border-slate-800 rounded-lg mb-4">
            <button
              type="button"
              onClick={() => {
                setRole("batter");
                setErrorMsg(null);
              }}
              className={`flex-1 py-1.5 rounded-md text-xs font-mono font-bold uppercase tracking-wider transition-all ${role === "batter" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-slate-200"}`}
            >
              Batter (LHB/RHB)
            </button>
            <button
              type="button"
              onClick={() => {
                setRole("bowler");
                setErrorMsg(null);
              }}
              className={`flex-1 py-1.5 rounded-md text-xs font-mono font-bold uppercase tracking-wider transition-all ${role === "bowler" ? "bg-amber-600 text-white" : "text-slate-400 hover:text-slate-200"}`}
            >
              Bowler (Spin/Pace)
            </button>
          </div>

          {errorMsg && (
            <div className="bg-rose-950/30 border border-rose-900/55 p-2 rounded text-xs text-rose-400 font-mono mb-3">
              ✕ {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-[10px] tracking-wider uppercase font-mono text-slate-500 block mb-1">
                Athlete Name (and Country/League):
              </label>
              <input
                type="text"
                required
                maxLength={25}
                placeholder={role === "batter" ? "e.g. Suryakumar Yadav (IND)" : "e.g. Pat Cummins (AUS)"}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#0d1527] border border-[#162a45] p-2 text-xs font-mono rounded text-[#00f2fe] focus:outline-none focus:border-blue-500 transition-all"
              />
            </div>

            {/* Handedness selector */}
            <div>
              <label className="text-[10px] tracking-wider uppercase font-mono text-slate-500 block mb-1">
                {role === "batter" ? "Batting Side:" : "Bowling Arm:"}
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setHandedness("Right")}
                  className={`flex-1 py-1.5 rounded text-xs font-mono border transition-all ${handedness === "Right" ? "bg-[#0d1527] border-[#00f2fe] text-[#00f2fe] font-bold" : "border-slate-800 text-slate-500 hover:text-slate-350"}`}
                >
                  Right Hand {role === "batter" ? "(RHB)" : "(RAM)"}
                </button>
                <button
                  type="button"
                  onClick={() => setHandedness("Left")}
                  className={`flex-1 py-1.5 rounded text-xs font-mono border transition-all ${handedness === "Left" ? "bg-[#0d1527] border-[#00f2fe] text-[#00f2fe] font-bold" : "border-slate-800 text-slate-500 hover:text-slate-350"}`}
                >
                  Left Hand {role === "batter" ? "(LHB)" : "(LAM)"}
                </button>
              </div>
            </div>

            {/* Customizer template style options */}
            {role === "batter" ? (
              <div>
                <label className="text-[10px] tracking-wider uppercase font-mono text-slate-500 block mb-1">
                  Tactical Batting Template:
                </label>
                <select
                  value={batterStyle}
                  onChange={(e) => setBatterStyle(e.target.value)}
                  className="w-full bg-[#0d1527] border border-[#162a45] p-2 text-xs font-mono rounded text-slate-300 focus:outline-none focus:border-blue-500"
                >
                  <option value="Technical Middle-Order Anchor">Technical Middle-Order Anchor</option>
                  <option value="Elegant Stroke-Maker">Elegant Stroke-Maker</option>
                  <option value="Spin-Crusher and Power-Hitter">Spin-Crusher and Power-Hitter</option>
                  <option value="Ultra-Aggressive Pinch Hitter">Ultra-Aggressive Pinch Hitter</option>
                  <option value="Extreme Tailender Guard">Extreme Tailender Guard</option>
                </select>
              </div>
            ) : (
              <div>
                <label className="text-[10px] tracking-wider uppercase font-mono text-slate-500 block mb-1">
                  Tactical Bowling Template:
                </label>
                <select
                  value={bowlerStyle}
                  onChange={(e) => setBowlerStyle(e.target.value as any)}
                  className="w-full bg-[#0d1527] border border-[#162a45] p-2 text-xs font-mono rounded text-slate-300 focus:outline-none focus:border-blue-500"
                >
                  <option value="Express Pace & Yorker Spearhead">Express Pace & Yorker Spearhead</option>
                  <option value="Fast-Medium Swing">Fast-Medium Swing</option>
                  <option value="Left-arm Inswing Fast">Left-arm Inswing Fast</option>
                  <option value="Leg-spin & Googly Specialist">Leg-spin & Googly Specialist</option>
                  <option value="Right-arm Off-spin">Right-arm Off-spin</option>
                </select>
              </div>
            )}

            {/* Strengths & Weaknesses inputs */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] tracking-wider uppercase font-mono text-slate-500 block mb-1">
                  Core Strength:
                </label>
                <input
                  type="text"
                  required
                  maxLength={35}
                  placeholder="e.g. Sweep Shot or Yorkers"
                  value={strength}
                  onChange={(e) => setStrength(e.target.value)}
                  className="w-full bg-[#0d1527] border border-[#162a45] p-2 text-xs font-mono rounded text-emerald-400 focus:outline-none focus:border-emerald-600 placeholder-slate-650"
                />
              </div>

              <div>
                <label className="text-[10px] tracking-wider uppercase font-mono text-slate-500 block mb-1">
                  Critical Weakness:
                </label>
                <input
                  type="text"
                  required
                  maxLength={35}
                  placeholder="e.g. Slower bouncers"
                  value={weakness}
                  onChange={(e) => setWeakness(e.target.value)}
                  className="w-full bg-[#0d1527] border border-[#162a45] p-2 text-xs font-mono rounded text-rose-400 focus:outline-none focus:border-rose-600 placeholder-slate-650"
                />
              </div>
            </div>

            <button
              type="submit"
              className={`w-full py-2.5 text-slate-950 font-bold text-xs uppercase tracking-wider font-mono rounded-lg transition-all flex items-center justify-center gap-1 hover:brightness-110 active:scale-[0.98] ${role === "batter" ? "bg-blue-400 shadow-[0_4px_10px_rgba(96,165,250,0.2)]" : "bg-amber-400 shadow-[0_4px_10px_rgba(251,191,36,0.2)]"}`}
            >
              <Plus className="w-4 h-4" />
              <span>Assemble {role === "batter" ? "Batter" : "Bowler"} into Roster</span>
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
