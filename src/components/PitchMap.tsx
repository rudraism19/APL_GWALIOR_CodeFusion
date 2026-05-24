import React from "react";
import { motion } from "motion/react";
import { Crosshair, Navigation, Sparkles } from "lucide-react";

interface PitchMapProps {
  selectedLine: string;
  onSelectLine: (line: string) => void;
  selectedLength: string;
  onSelectLength: (length: string) => void;
  isSimulating?: boolean;
  outcome?: any;
  batterHandedness: "Right" | "Left";
}

export default function PitchMap({
  selectedLine,
  onSelectLine,
  selectedLength,
  onSelectLength,
  isSimulating = false,
  outcome = null,
  batterHandedness,
}: PitchMapProps) {
  // SVG proportions
  const SVG_WIDTH = 200;
  const SVG_HEIGHT = 330;

  const PITCH_X = 40;
  const PITCH_Y = 25;
  const PITCH_WIDTH = 120;
  const PITCH_HEIGHT = 280;

  // Length Rows definition
  // Row order from top (bowler end) to bottom (batsman end): Short, Good, Full, Yorker
  const lengths = [
    { name: "Short Pitch", yStart: 25, yEnd: 100, label: "Short", color: "rgba(239, 68, 68, 0.15)" },
    { name: "Good Length", yStart: 100, yEnd: 175, label: "Good", color: "rgba(250, 204, 21, 0.15)" },
    { name: "Full Pitch", yStart: 175, yEnd: 245, label: "Full", color: "rgba(16, 185, 129, 0.15)" },
    { name: "Yorker", yStart: 245, yEnd: 295, label: "Yorker", color: "rgba(0, 242, 254, 0.15)" },
  ];

  // Column Line mappings depends on Batter Handedness
  const getLinesList = () => {
    if (batterHandedness === "Right") {
      return [
        { name: "Leg-stump", label: "LEG", isOff: false },
        { name: "At Stumps", label: "STUMPS", isOff: false },
        { name: "Outside Off", label: "OFF", isOff: true },
        { name: "Wide Outside Off", label: "WIDE OFF", isOff: true }
      ];
    } else {
      return [
        { name: "Wide Outside Off", label: "WIDE OFF", isOff: true },
        { name: "Outside Off", label: "OFF", isOff: true },
        { name: "At Stumps", label: "STUMPS", isOff: false },
        { name: "Leg-stump", label: "LEG", isOff: false }
      ];
    }
  };

  const lines = getLinesList();

  // Find index of selected line and length to put indicators
  const currentLengthIdx = lengths.findIndex((l) => l.name === selectedLength);
  const currentLineIdx = lines.findIndex((ln) => ln.name === selectedLine);

  // Click handler inside the interactive pitch region
  const handlePitchClick = (e: React.MouseEvent<SVGSVGElement, MouseEvent>) => {
    if (isSimulating) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * SVG_WIDTH;
    const clickY = ((e.clientY - rect.top) / rect.height) * SVG_HEIGHT;

    // Check if within bounds
    if (clickX < PITCH_X || clickX > PITCH_X + PITCH_WIDTH) return;
    if (clickY < PITCH_Y || clickY > PITCH_Y + PITCH_HEIGHT) return;

    // Determine row (length)
    let matchedLength = "Good Length";
    for (const len of lengths) {
      if (clickY >= len.yStart && clickY <= len.yEnd) {
        matchedLength = len.name;
        break;
      }
    }

    // Determine column (line)
    const relativeX = clickX - PITCH_X;
    const colWidth = PITCH_WIDTH / 4;
    const colIdx = Math.min(Math.floor(relativeX / colWidth), 3);
    const matchedLine = lines[colIdx].name;

    onSelectLength(matchedLength);
    onSelectLine(matchedLine);
  };

  // Coordinates for drawing visual landing pulse highlights
  const getSelectedCenterCoord = () => {
    if (currentLengthIdx === -1 || currentLineIdx === -1) {
      return { x: SVG_WIDTH / 2, y: SVG_HEIGHT / 2 };
    }
    const len = lengths[currentLengthIdx];
    const cellWidth = PITCH_WIDTH / 4;
    
    const x = PITCH_X + (currentLineIdx + 0.5) * cellWidth;
    const y = len.yStart + (len.yEnd - len.yStart) / 2;
    return { x, y };
  };

  const activeCoord = getSelectedCenterCoord();

  return (
    <div className="bg-[#070b14]/80 border border-[#162a45] rounded-xl p-3.5 shadow-xl flex flex-col w-full h-full justify-between select-none">
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-mono tracking-widest text-[#facc15] flex items-center gap-1.5 uppercase font-bold">
            <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
            22-Yard Interactive Pitch Map
          </span>
          <span className="text-[9px] font-mono text-slate-400 border border-[#162a45] rounded bg-[#0b1220] px-1.5 py-0.5">
            Click Grid to Target
          </span>
        </div>

        <p className="text-[10px] text-slate-400 font-sans leading-relaxed mb-3">
          Tactically fine-tune the delivery trajectory. Toggle corridor length and line zones by clicking directly on the turf map below.
        </p>
      </div>

      <div className="flex items-center justify-center p-1 bg-[#0a0f1d] border border-[#162a45]/50 rounded-lg max-w-[260px] mx-auto w-full relative">
        {/* Pitch boundary details */}
        <div className="absolute left-1 top-1/2 -translate-y-1/2 -rotate-90 origin-center text-[8px] font-mono font-bold tracking-widest text-slate-500 uppercase pointer-events-none">
          {batterHandedness === "Right" ? "← Leg Side" : "← Off Side"}
        </div>
        <div className="absolute right-1 top-1/2 -translate-y-1/2 rotate-90 origin-center text-[8px] font-mono font-bold tracking-widest text-slate-500 uppercase pointer-events-none">
          {batterHandedness === "Right" ? "Off Side →" : "Leg Side →"}
        </div>

        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className="max-h-[300px] cursor-pointer overflow-visible"
          onClick={handlePitchClick}
        >
          {/* Pitch surface backing */}
          <rect
            x={PITCH_X}
            y={PITCH_Y}
            width={PITCH_WIDTH}
            height={PITCH_HEIGHT}
            fill="#a28c68"
            stroke="#162a45"
            strokeWidth="1.5"
            rx="3"
          />

          {/* Draw Length Horizontal Bands / Grid Blocks */}
          {lengths.map((len, idx) => {
            const isSelectedRow = selectedLength === len.name;
            return (
              <g key={idx}>
                {/* Background overlay for zone */}
                <rect
                  x={PITCH_X}
                  y={len.yStart}
                  width={PITCH_WIDTH}
                  height={len.yEnd - len.yStart}
                  fill={len.color}
                  className="transition-all duration-300"
                />

                {/* Horizontal Divider Line */}
                {idx > 0 && (
                  <line
                    x1={PITCH_X}
                    y1={len.yStart}
                    x2={PITCH_X + PITCH_WIDTH}
                    y2={len.yStart}
                    stroke="#84714e"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                )}

                {/* Length labels vertically in far left margin */}
                <text
                  x={PITCH_X - 6}
                  y={len.yStart + (len.yEnd - len.yStart) / 2 + 3}
                  fontSize="7.5"
                  className="font-mono"
                  fontWeight={isSelectedRow ? "bold" : "normal"}
                  fill={isSelectedRow ? "#00f2fe" : "#64748b"}
                  textAnchor="end"
                >
                  {len.label}
                </text>
              </g>
            );
          })}

          {/* Vertical Corridors of Line (Columns) */}
          {Array.from({ length: 3 }).map((_, colIdx) => {
            const xPos = PITCH_X + ((colIdx + 1) * PITCH_WIDTH) / 4;
            return (
              <line
                key={colIdx}
                x1={xPos}
                y1={PITCH_Y}
                x2={xPos}
                y2={PITCH_Y + PITCH_HEIGHT}
                stroke="#84714e"
                strokeWidth="0.8"
                strokeDasharray="1 4"
              />
            );
          })}

          {/* Draw Grid Cells Highlights of selected selection */}
          {currentLengthIdx !== -1 && currentLineIdx !== -1 && (
            <motion.rect
              layoutId="pitch-active-cell"
              x={PITCH_X + currentLineIdx * (PITCH_WIDTH / 4) + 1}
              y={lengths[currentLengthIdx].yStart + 1}
              width={PITCH_WIDTH / 4 - 2}
              height={lengths[currentLengthIdx].yEnd - lengths[currentLengthIdx].yStart - 2}
              fill="rgba(0, 242, 254, 0.22)"
              stroke="#00f2fe"
              strokeWidth="1.5"
              rx="1.5"
              pointerEvents="none"
            />
          )}

          {/* Bottom crease details (Batter end) */}
          <line
            x1={PITCH_X}
            y1={PITCH_Y + PITCH_HEIGHT - 35}
            x2={PITCH_X + PITCH_WIDTH}
            y2={PITCH_Y + PITCH_HEIGHT - 35}
            stroke="#ffffff"
            strokeWidth="1.2"
            className="opacity-90"
          />
          {/* Batting Pop Crease Line marks */}
          <line
            x1={PITCH_X + PITCH_WIDTH / 2 - 12}
            y1={PITCH_Y + PITCH_HEIGHT - 35}
            x2={PITCH_X + PITCH_WIDTH / 2 - 12}
            y2={PITCH_Y + PITCH_HEIGHT - 25}
            stroke="#ffffff"
            strokeWidth="0.8"
            className="opacity-75"
          />
          <line
            x1={PITCH_X + PITCH_WIDTH / 2 + 12}
            y1={PITCH_Y + PITCH_HEIGHT - 35}
            x2={PITCH_X + PITCH_WIDTH / 2 + 12}
            y2={PITCH_Y + PITCH_HEIGHT - 25}
            stroke="#ffffff"
            strokeWidth="0.8"
            className="opacity-75"
          />

          {/* Batter Stumps at bottom */}
          <g transform={`translate(${SVG_WIDTH / 2}, ${PITCH_Y + PITCH_HEIGHT - 12})`}>
            <rect x="-6" y="-1" width="12" height="3" fill="#ffffff" className="opacity-80" />
            <circle cx="-4" cy="1" r="1" fill="#475569" />
            <circle cx="0" cy="1" r="1" fill="#475569" />
            <circle cx="4" cy="1" r="1" fill="#475569" />
            <text x="0" y="-4" fontSize="6" fill="#94a3b8" fontWeight="bold" textAnchor="middle" className="font-mono">
              BATTER
            </text>
          </g>

          {/* Top crease details (Bowler end) */}
          <line
            x1={PITCH_X}
            y1={PITCH_Y + 30}
            x2={PITCH_X + PITCH_WIDTH}
            y2={PITCH_Y + 30}
            stroke="#ffffff"
            strokeWidth="1.2"
            className="opacity-95"
          />
          
          {/* Bowler Stumps at top */}
          <g transform={`translate(${SVG_WIDTH / 2}, ${PITCH_Y + 16})`}>
            <rect x="-6" y="-1" width="12" height="3" fill="#ffffff" className="opacity-80" />
            <circle cx="-4" cy="1" r="1" fill="#475569" />
            <circle cx="0" cy="1" r="1" fill="#475569" />
            <circle cx="4" cy="1" r="1" fill="#475569" />
            <text x="0" y="-4" fontSize="6" fill="#94a3b8" fontWeight="bold" textAnchor="middle" className="font-mono" letterSpacing="0.2">
              BOWLER
            </text>
          </g>

          {/* Column labels at far bottom of the SVG */}
          {lines.map((ln, idx) => {
            const isSelectedCol = selectedLine === ln.name;
            const xPos = PITCH_X + (idx + 0.5) * (PITCH_WIDTH / 4);
            return (
              <text
                key={idx}
                x={xPos}
                y={PITCH_Y + PITCH_HEIGHT + 14}
                fontSize="6"
                fontWeight={isSelectedCol ? "black" : "medium"}
                className="font-mono"
                fill={isSelectedCol ? "#facc15" : "#64748b"}
                textAnchor="middle"
              >
                {ln.label}
              </text>
            );
          })}

          {/* Landing coordinate pulse overlay representing targeted or landing spot */}
          {isSimulating ? (
            <g pointerEvents="none">
              {/* Pulsing ring shockwave */}
              <motion.circle
                cx={activeCoord.x}
                cy={activeCoord.y}
                r="16"
                fill="none"
                stroke="#facc15"
                strokeWidth="1.5"
                animate={{ scale: [0.6, 1.4, 0.6], opacity: [0.2, 0.8, 0.2] }}
                transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
              />
              {/* Red glowing core */}
              <circle cx={activeCoord.x} cy={activeCoord.y} r="5" fill="#ef4444" className="animate-ping" />
              <circle cx={activeCoord.x} cy={activeCoord.y} r="4" fill="#e11d48" stroke="#ffffff" strokeWidth="1" />
            </g>
          ) : (
            <g pointerEvents="none">
              <circle
                cx={activeCoord.x}
                cy={activeCoord.y}
                r="4.2"
                fill="#00f2fe"
                stroke="#ffffff"
                strokeWidth="1.2"
                className="drop-shadow-[0_0_4px_rgba(0,242,254,0.8)]"
              />
            </g>
          )}
        </svg>
      </div>

      {/* Footer labels */}
      <div className="flex justify-between items-center text-[9px] font-mono text-slate-500 border-t border-[#162a45]/30 pt-2.5 mt-2">
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded bg-emerald-500/20 border border-emerald-500/50" />
          <span>Full & Yorker (Best for LBW)</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded bg-rose-500/20 border border-rose-500/50" />
          <span>Short (Best for Pull/Hook)</span>
        </div>
      </div>
    </div>
  );
}
