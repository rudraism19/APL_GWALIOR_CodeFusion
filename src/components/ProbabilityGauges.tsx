import React from "react";
import { TrendingUp, AlertTriangle, Play } from "lucide-react";

interface ProbabilityGaugesProps {
  winProbability: number;      // bowling team perspective (defending)
  boundaryLikelihood: number;  // likelihood of boundary on next ball
  wicketProbability: number;   // likelihood of wicket on next ball
}

export default function ProbabilityGauges({
  winProbability,
  boundaryLikelihood,
  wicketProbability,
}: ProbabilityGaugesProps) {
  
  const renderGauge = (
    value: number,
    colorClass: string,
    glowColor: string,
    label: string,
    description: string
  ) => {
    // Correct radial indicator length (100 is exact total circumference)
    const pct = Math.min(Math.max(value, 0), 100);

    return (
      <div className="flex flex-col items-center bg-[#0d1527] border border-[#162a45] rounded-xl p-3 shadow-md backdrop-blur-sm relative overflow-hidden group">
        {/* Subtle grid corner decor */}
        <div className="absolute top-0 right-0 w-1 h-3 bg-[#162a45]" />
        <div className="absolute top-0 right-0 w-3 h-1 bg-[#162a45]" />

        {/* Circular SVG progress ring */}
        <div className="relative w-16 h-16 sm:w-20 sm:h-20 mb-2">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 32 32">
            {/* Background path circle */}
            <circle
              cx="16"
              cy="16"
              r="14"
              fill="transparent"
              stroke="#0a0f0d"
              strokeWidth="2.5"
            />
            {/* Active gauge ring */}
            <circle
              cx="16"
              cy="16"
              r="14"
              fill="transparent"
              stroke={glowColor}
              strokeWidth="2.5"
              strokeDasharray={`${pct} 100`}
              strokeLinecap="round"
              className="transition-all duration-500 ease-out"
              style={{
                filter: `drop-shadow(0 0 5px ${glowColor})`,
              }}
            />
          </svg>
          
          {/* Centered text value */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-sm sm:text-base font-mono font-bold text-white leading-tight">
              {Math.round(pct)}%
            </span>
          </div>
        </div>

        {/* Descriptive metadata labels */}
        <span className="text-[11px] font-bold text-slate-200 tracking-wide mb-0.5 text-center truncate w-full">
          {label}
        </span>
        <span className="text-[9px] font-mono text-slate-400 text-center uppercase tracking-tight">
          {description}
        </span>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-3 gap-2.5 sm:gap-4 w-full">
      {renderGauge(
        winProbability,
        "text-[#00d2ff]",
        "#00d2ff", // neon-blue
        "Win Chance",
        "Defending Side"
      )}
      {renderGauge(
        boundaryLikelihood,
        "text-[#ff007f]",
        "#ff007f", // neon pink/orange
        "Boundary Risk",
        "Batter Blast"
      )}
      {renderGauge(
        wicketProbability,
        "text-[#00f2fe]",
        "#00f2fe", // neon cyan
        "Wicket Prob",
        "Bumrah Special"
      )}
    </div>
  );
}
