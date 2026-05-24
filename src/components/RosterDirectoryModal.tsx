import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  X, 
  Search, 
  Trash2, 
  CheckCircle2, 
  User, 
  Award, 
  Zap, 
  Swords,
  Shield,
  HelpCircle
} from "lucide-react";
import { PlayerProfile, BowlerProfile } from "../types";

interface RosterDirectoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  allBatters: PlayerProfile[];
  allBowlers: BowlerProfile[];
  activeBatter: PlayerProfile;
  activeBowler: BowlerProfile;
  setActiveBatter: (b: PlayerProfile) => void;
  setActiveBowler: (b: BowlerProfile) => void;
  customBatters: PlayerProfile[];
  customBowlers: BowlerProfile[];
  onDeleteBatter: (id: string) => void;
  onDeleteBowler: (id: string) => void;
}

export default function RosterDirectoryModal({
  isOpen,
  onClose,
  allBatters,
  allBowlers,
  activeBatter,
  activeBowler,
  setActiveBatter,
  setActiveBowler,
  customBatters,
  customBowlers,
  onDeleteBatter,
  onDeleteBowler,
}: RosterDirectoryModalProps) {
  const [activeTab, setActiveTab] = useState<"batters" | "bowlers">("batters");
  const [searchQuery, setSearchQuery] = useState("");

  if (!isOpen) return null;

  const isCustom = (id: string, type: "batter" | "bowler") => {
    if (type === "batter") {
      return customBatters.some(cb => cb.id === id);
    }
    return customBowlers.some(cb => cb.id === id);
  };

  const filteredBatters = allBatters.filter((b) => {
    const q = searchQuery.toLowerCase();
    return (
      b.name.toLowerCase().includes(q) ||
      b.style.toLowerCase().includes(q) ||
      b.strengths.some((s) => s.toLowerCase().includes(q)) ||
      b.weaknesses.some((w) => w.toLowerCase().includes(q))
    );
  });

  const filteredBowlers = allBowlers.filter((b) => {
    const q = searchQuery.toLowerCase();
    return (
      b.name.toLowerCase().includes(q) ||
      b.style.toLowerCase().includes(q) ||
      b.strengths.some((s) => s.toLowerCase().includes(q)) ||
      b.weaknesses.some((w) => w.toLowerCase().includes(q))
    );
  });

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[250] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-[#070b14] border border-[#162a45] rounded-xl p-6 max-w-2xl w-full shadow-2xl relative text-slate-100 flex flex-col max-h-[90vh]"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 hover:bg-slate-900 rounded transition-all"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="mb-4">
            <h3 className="text-base font-black font-mono tracking-wider uppercase text-white mb-1 flex items-center gap-2">
              <Swords className="w-5 h-5 text-[#facc15]" />
              Athletic Squad Directory
            </h3>
            <p className="text-xs text-slate-400 font-sans">
              Explore your registered squads, filter profiles, review strengths & vulnerabilities, and draft them directly into the duel center.
            </p>
          </div>

          {/* Tab Navigation & Search Bar */}
          <div className="flex flex-col sm:flex-row gap-3 justify-between items-center bg-[#0b1220] p-2 border border-slate-800 rounded-xl mb-4 text-sm">
            <div className="flex bg-[#070b14] p-1 rounded-lg border border-slate-850/80 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("batters");
                  setSearchQuery("");
                }}
                className={`px-4 py-1.5 rounded-md text-xs font-mono font-bold uppercase tracking-wider transition-all ${
                  activeTab === "batters"
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Batters ({allBatters.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("bowlers");
                  setSearchQuery("");
                }}
                className={`px-4 py-1.5 rounded-md text-xs font-mono font-bold uppercase tracking-wider transition-all ${
                  activeTab === "bowlers"
                    ? "bg-amber-600 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Bowlers ({allBowlers.length})
              </button>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder={`Search cricketers or styles...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#070b14] border border-[#162a45] pl-9 pr-4 py-1.5 text-xs font-mono rounded-lg text-[#00f2fe] focus:outline-none focus:border-blue-500 placeholder-slate-650 transition-colors"
              />
            </div>
          </div>

          {/* Results List */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-1 max-h-[50vh] min-h-[30vh]">
            {activeTab === "batters" ? (
              filteredBatters.length === 0 ? (
                <div className="text-center py-12 text-slate-500 font-mono text-xs">
                  No batters matching "{searchQuery}" found.
                </div>
              ) : (
                filteredBatters.map((b) => {
                  const active = activeBatter.id === b.id;
                  const isCustomPlayer = isCustom(b.id, "batter");
                  return (
                    <div
                      key={b.id}
                      className={`g-panel border rounded-xl p-4 transition-all relative overflow-hidden ${
                        active
                          ? "bg-blue-950/25 border-blue-550/60 shadow-[0_4px_12px_rgba(59,130,246,0.1)]"
                          : "bg-[#0b1220]/75 border-[#162a45]/65 hover:border-slate-700 hover:bg-[#0b1220]"
                      }`}
                    >
                      {active && (
                        <div className="absolute top-0 right-0 bg-blue-500 text-slate-950 text-[8px] font-black uppercase font-mono px-2 py-0.5 rounded-bl-lg tracking-wider">
                          Active Striker
                        </div>
                      )}

                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white uppercase font-sans">
                              {b.name}
                            </span>
                            <span className="text-[9px] px-1.5 py-0.5 rounded font-mono font-bold tracking-tight uppercase bg-[#0d1527] text-[#00f2fe] border border-[#162a45]/40">
                              {b.handedness}HB
                            </span>
                            {isCustomPlayer && (
                              <span className="text-[9px] px-1.5 h-4 flex items-center bg-amber-500/10 border border-amber-500/30 text-amber-400 font-mono rounded">
                                LAB CUSTOM
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                            {b.style}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                          {isCustomPlayer && (
                            <button
                              onClick={() => onDeleteBatter(b.id)}
                              className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-950/10 rounded transition-colors"
                              title="Delete laboratory custom athlete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            disabled={active}
                            onClick={() => {
                              setActiveBatter(b);
                            }}
                            className={`px-3 py-1.5 text-[10px] font-mono font-black uppercase rounded tracking-wider transition-all cursor-pointer ${
                              active
                                ? "bg-slate-900 border border-slate-850 text-slate-500"
                                : "bg-blue-600 hover:bg-blue-500 text-white shadow-md"
                            }`}
                          >
                            {active ? "Currently Selected" : "Draft Into Duel"}
                          </button>
                        </div>
                      </div>

                      {/* Strengths & Weaknesses */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 pt-3 border-t border-[#162a45]/30 text-[10px] font-mono">
                        <div className="flex items-start gap-1.5">
                          <Zap className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <div className="text-slate-300">
                            <span className="text-slate-500 font-bold uppercase mr-1">Strength:</span>
                            {b.strengths.join(", ")}
                          </div>
                        </div>
                        <div className="flex items-start gap-1.5">
                          <Shield className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                          <div className="text-slate-300">
                            <span className="text-slate-500 font-bold uppercase mr-1">Vulnerable:</span>
                            {b.weaknesses.join(", ")}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )
            ) : filteredBowlers.length === 0 ? (
              <div className="text-center py-12 text-slate-500 font-mono text-xs">
                No bowlers matching "{searchQuery}" found.
              </div>
            ) : (
              filteredBowlers.map((b) => {
                const active = activeBowler.id === b.id;
                const isCustomPlayer = isCustom(b.id, "bowler");
                return (
                  <div
                    key={b.id}
                    className={`g-panel border rounded-xl p-4 transition-all relative overflow-hidden ${
                      active
                        ? "bg-amber-950/20 border-amber-550/60 shadow-[0_4px_12px_rgba(245,158,11,0.1)]"
                        : "bg-[#0b1220]/75 border-[#162a45]/65 hover:border-slate-700 hover:bg-[#0b1220]"
                    }`}
                  >
                    {active && (
                      <div className="absolute top-0 right-0 bg-amber-500 text-slate-950 text-[8px] font-black uppercase font-mono px-2 py-0.5 rounded-bl-lg tracking-wider">
                        Active Bowler
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white uppercase font-sans">
                            {b.name}
                          </span>
                          <span className="text-[9px] px-1.5 py-0.5 rounded font-mono font-bold tracking-tight uppercase bg-[#0d1527] text-amber-400 border border-[#162a45]/40">
                            {b.arm === "Left" ? "Left Arm" : "Right Arm"}
                          </span>
                          {isCustomPlayer && (
                            <span className="text-[9px] px-1.5 h-4 flex items-center bg-amber-500/10 border border-amber-500/30 text-amber-400 font-mono rounded">
                              LAB CUSTOM
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                          {b.style}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                        {isCustomPlayer && (
                          <button
                            onClick={() => onDeleteBowler(b.id)}
                            className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-950/10 rounded transition-colors"
                            title="Delete laboratory custom athlete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          disabled={active}
                          onClick={() => {
                            setActiveBowler(b);
                          }}
                          className={`px-3 py-1.5 text-[10px] font-mono font-black uppercase rounded tracking-wider transition-all cursor-pointer ${
                            active
                              ? "bg-slate-900 border border-slate-850 text-slate-500"
                              : "bg-amber-600 hover:bg-amber-550 text-white shadow-md"
                          }`}
                        >
                          {active ? "Currently Selected" : "Draft Into Duel"}
                        </button>
                      </div>
                    </div>

                    {/* Strengths & Weaknesses */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 pt-3 border-t border-[#162a45]/30 text-[10px] font-mono">
                      <div className="flex items-start gap-1.5">
                        <Zap className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <div className="text-slate-300">
                          <span className="text-slate-500 font-bold uppercase mr-1">Strength:</span>
                          {b.strengths.join(", ")}
                        </div>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                        <div className="text-slate-300">
                          <span className="text-slate-500 font-bold uppercase mr-1">Vulnerable:</span>
                          {b.weaknesses.join(", ")}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Simple footer note */}
          <div className="border-t border-[#162a45]/40 mt-5 pt-4 flex items-start gap-2 text-[9.5px] text-slate-500">
            <HelpCircle className="w-4 h-4 text-sky-500/60 shrink-0 mt-0.5" />
            <p className="font-mono">
              Custom-registered local players are saved securely in local storage datasets. Standard system athletes are pre-configured core profiles that cannot be deleted.
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
