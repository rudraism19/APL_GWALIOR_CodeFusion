import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Fielder, BallOutcome } from "../types";
import { Shield, ShieldAlert, Crosshair, HelpCircle } from "lucide-react";

interface CricketFieldProps {
  fielders: Fielder[];
  onUpdateFielders: (fielders: Fielder[]) => void;
  batterHandedness: "Right" | "Left";
  selectedLine: string;
  selectedLength: string;
  isSimulating?: boolean;
  outcome?: BallOutcome | null;
}

export default function CricketField({
  fielders,
  onUpdateFielders,
  batterHandedness,
  selectedLine,
  selectedLength,
  isSimulating = false,
  outcome = null,
}: CricketFieldProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [hoveredPosition, setHoveredPosition] = useState<string | null>(null);

  // Animation text state helper
  const [animationPhaseText, setAnimationPhaseText] = useState("");
  
  useEffect(() => {
    if (isSimulating) {
      setAnimationPhaseText("BOWLER RUN-UP...");
      const t1 = setTimeout(() => setAnimationPhaseText("DELIVERY RELEASE..."), 450);
      const t2 = setTimeout(() => setAnimationPhaseText("TURF BOUNCE..."), 1000);
      const t3 = setTimeout(() => {
        if (outcome?.event.includes("Wicket")) {
          setAnimationPhaseText("WICKET FALLEN!");
        } else if (outcome && outcome.runs > 0) {
          setAnimationPhaseText(`${outcome.runs} RUNS HIT!`);
        } else {
          setAnimationPhaseText("FIELD CONTACT!");
        }
      }, 1650);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
      };
    } else {
      setAnimationPhaseText("");
    }
  }, [isSimulating, outcome]);

  // Translate a target sector of a shot to an angle relative to the striker
  const getAngleForSector = (sector: string): number => {
    const name = sector.toLowerCase();
    if (name.includes("long-on") || name.includes("long on") || name.includes("mid-on") || name.includes("longon")) return -112.5;
    if (name.includes("long-off") || name.includes("long off") || name.includes("mid-off") || name.includes("longoff")) return -67.5;
    if (name.includes("extra cover")) return -22.5;
    if (name.includes("point") || name.includes("gully")) return 22.5;
    if (name.includes("third man") || name.includes("slip")) return 67.5;
    if (name.includes("fine leg")) return 112.5;
    if (name.includes("square leg") || name.includes("short leg")) return 157.5;
    if (name.includes("mid-wicket") || name.includes("cow corner")) return -157.5;
    
    // Default angle: Off side for RHS
    return -45;
  };

  // Convert (angle, distance) from batsman stance into absolute coordinates
  const getCoordsFromBatter = (angle: number, distance: number) => {
    let targetAngle = angle;
    if (batterHandedness === "Left") {
      // Mirror off and leg sides
      targetAngle = angle > 0 ? 180 - angle : -180 - angle;
    }
    const rad = (targetAngle * Math.PI) / 180;
    return {
      x: CENTER + distance * Math.cos(rad),
      y: BATTER_Y + distance * Math.sin(rad),
    };
  };

  // Determine final coordinates of the simulated ball path
  const getAnimationTargetCoords = (out: BallOutcome | null) => {
    if (!out) return { x: CENTER, y: BATTER_Y };
    
    const event = out.event.toLowerCase();
    const sectorAngle = getAngleForSector(out.shotSector);
    
    // Bowled or LBW
    if (event.includes("bowled")) {
      return { x: CENTER, y: BATTER_Y + 12 }; // Hits the stumps
    }
    if (event.includes("lbw")) {
      return { x: CENTER, y: BATTER_Y - 3 }; // Strikes pads
    }
    
    // Slips Cordon
    if (event.includes("caught slips") || event.includes("caught in slips") || out.shotSector.includes("Slip Cordon")) {
      const isLHB = batterHandedness === "Left";
      const slipsX = isLHB ? CENTER - 18 : CENTER + 18;
      return { x: slipsX, y: BATTER_Y + 14 };
    }
    
    // Dot Ball missed to Wicketkeeper
    if (event.includes("dot ball") && out.commentary.toLowerCase().includes("beat")) {
      return { x: CENTER, y: CENTER + 48 }; // Keeper gathers
    }
    
    // Caught in Deep / Fielder interaction
    if (event.includes("caught") || event.includes("caught in deep")) {
      const fld = fielders.find((f) => f.sectorName.toLowerCase().includes(out.shotSector.toLowerCase()));
      if (fld) {
        return { x: fld.x, y: fld.y };
      }
      return getCoordsFromBatter(sectorAngle, 125);
    }
    
    // Boundary hits (4s & 6s)
    if (out.runs === 4) {
      return getCoordsFromBatter(sectorAngle, 168);
    }
    if (out.runs === 6) {
      return getCoordsFromBatter(sectorAngle, 182); // Flies straight over
    }
    
    // Standard runs placements
    if (out.runs === 1 || out.runs === 2) {
      const isDeep = out.runs === 2;
      return getCoordsFromBatter(sectorAngle, isDeep ? 120 : 60);
    }
    
    // Generic defensive block trickle
    return getCoordsFromBatter(sectorAngle, 18);
  };

  // Hardcoded SVG center and outer dimensions
  const SVG_SIZE = 400;
  const CENTER = SVG_SIZE / 2; // (200, 200)
  const BATTER_Y = CENTER + 15; // Batsman usually stands slightly behind deep center (200, 215)
  const INNER_RADIUS = 80; // 30-yard circle
  const BOUNDARY_RADIUS = 180; // Boundary limit

  // Sector boundaries mapping (from striker's perspective at 200, 215)
  // For right-handed output:
  // dx = x - 200, dy = y - 215
  // angle = Math.atan2(dy, dx) in degrees
  const getFielderSector = (x: number, y: number): { name: string; isDeep: boolean } => {
    const dx = x - CENTER;
    const dy = y - BATTER_Y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    let angle = (Math.atan2(dy, dx) * 180) / Math.PI; // -180 to 180

    // Adjust for left handedness by flipping off-side and leg-side
    if (batterHandedness === "Left") {
      angle = angle > 0 ? 180 - angle : -180 - angle;
    }

    const isDeep = distance > INNER_RADIUS + 10;

    // Define sectors in degrees:
    // -90 is straight down-ground (towards Bowler)
    // 0 is side (Off side for RHS batter)
    // 180 / -180 is side (Leg side for RHS batter)
    // 90 is directly behind batter (Keeper area)

    let name = "Unknown";
    if (angle >= -135 && angle < -90) {
      name = isDeep ? "Deep Long-On" : "Mid-On";
    } else if (angle >= -90 && angle < -45) {
      name = isDeep ? "Deep Long-Off" : "Mid-Off";
    } else if (angle >= -45 && angle < 0) {
      name = isDeep ? "Deep Extra Cover" : "Cover Point";
    } else if (angle >= 0 && angle < 45) {
      name = isDeep ? "Deep Point / Cover" : "Silly Point / Gully";
    } else if (angle >= 45 && angle < 90) {
      name = isDeep ? "Deep Third Man" : "Slip Cordon";
    } else if (angle >= 90 && angle < 135) {
      name = isDeep ? "Deep Fine Leg" : "Short Fine Leg";
    } else if (angle >= 135 || angle < -165) {
      name = isDeep ? "Deep Square Leg" : "Short Leg";
    } else if (angle >= -165 && angle < -135) {
      name = isDeep ? "Deep Mid-Wicket" : "Silly Mid-Wicket";
    }

    return { name, isDeep };
  };

  // Convert SVG coordinates to field relative and updates state
  const handlePointerDown = (id: string) => {
    setActiveDragId(id);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!activeDragId || !svgRef.current) return;
    
    const svgRect = svgRef.current.getBoundingClientRect();
    const clientX = e.clientX - svgRect.left;
    const clientY = e.clientY - svgRect.top;

    // Scale back to viewBox coordinates (0 to 400)
    const x = (clientX / svgRect.width) * SVG_SIZE;
    const y = (clientY / svgRect.height) * SVG_SIZE;

    // Constrain within Boundary circle
    const dx = x - CENTER;
    const dy = y - CENTER;
    const dist = Math.sqrt(dx * dx + dy * dy);

    let finalX = x;
    let finalY = y;

    // If dragged beyond boundary, pull it inside boundary with small cushion
    if (dist > BOUNDARY_RADIUS - 8) {
      const angle = Math.atan2(dy, dx);
      finalX = CENTER + Math.cos(angle) * (BOUNDARY_RADIUS - 8);
      finalY = CENTER + Math.sin(angle) * (BOUNDARY_RADIUS - 8);
    }

    // Identify sector & deep flag
    const sectorInfo = getFielderSector(finalX, finalY);

    const updatedFielders = fielders.map((f) => {
      if (f.id === activeDragId) {
        return {
          ...f,
          x: Math.round(finalX),
          y: Math.round(finalY),
          isDeep: sectorInfo.isDeep,
          sectorName: sectorInfo.name,
        };
      }
      return f;
    });

    onUpdateFielders(updatedFielders);
  };

  const handlePointerUp = () => {
    setActiveDragId(null);
  };

  // Dynamic Neon Gaps representation inside sectors
  // Sector ranges relative to CENTER for visual rendering
  const sectors = [
    { name: "Off Straight V (Long Off / Mid-Off)", start: -90, end: -45, color: "neon-cyan" },
    { name: "Extra Cover", start: -45, end: 0, color: "neon-cyan" },
    { name: "Point / Gully", start: 0, end: 45, color: "neon-cyan" },
    { name: "Third Man / Slips", start: 45, end: 90, color: "neon-cyan" },
    { name: "Fine Leg / Behind Wicket", start: 90, end: 135, color: "neon-cyan" },
    { name: "Square Leg", start: 135, end: 180, color: "neon-cyan" },
    { name: "Mid-Wicket / Cow Corner", start: -180, end: -135, color: "neon-cyan" },
    { name: "Leg Straight V (Long On / Mid-On)", start: -135, end: -90, color: "neon-cyan" },
  ];

  // Map fielder position to check which arc is guarded
  const getGuardedSectors = () => {
    const guarded = new Set<number>();
    fielders.forEach((f) => {
      if (f.isDeep) {
        const dx = f.x - CENTER;
        const dy = f.y - BATTER_Y;
        let angle = (Math.atan2(dy, dx) * 180) / Math.PI;

        if (batterHandedness === "Left") {
          angle = angle > 0 ? 180 - angle : -180 - angle;
        }

        sectors.forEach((sec, idx) => {
          if (angle >= sec.start && angle < sec.end) {
            guarded.add(idx);
          }
        });
      }
    });
    return guarded;
  };

  const guardedSectors = getGuardedSectors();

  // Draw bowling channel tunnel coordinates
  const getBowlingChannelPoints = () => {
    const startX = CENTER;
    const startY = CENTER - 42; // Bowler's start position
    let destX = CENTER;
    let destY = CENTER; // Pitch bounce spot inside the 22-yard pitch strip

    // Sync length visually: 
    // Pitch rect goes from CENTER-35 (y=165) to CENTER+35 (y=235)
    if (selectedLength === "Short Pitch") {
      destY = CENTER - 15; // bounces early (around y=185)
    } else if (selectedLength === "Good Length") {
      destY = CENTER;      // bounces mid-way (around y=200)
    } else if (selectedLength === "Full Pitch") {
      destY = CENTER + 10; // bounces full (around y=210)
    } else if (selectedLength === "Yorker") {
      destY = CENTER + 18; // bounces right at stance crease (around y=218)
    }

    // Sync line visually inside the 22-yard pitch strip width (rx scale: CENTER - 11 to CENTER + 11)
    if (selectedLine === "Outside Off") {
      destX = batterHandedness === "Right" ? CENTER + 4.5 : CENTER - 4.5;
    } else if (selectedLine === "Leg-stump") {
      destX = batterHandedness === "Right" ? CENTER - 5.0 : CENTER + 5.0;
    } else if (selectedLine === "Wide Outside Off") {
      destX = batterHandedness === "Right" ? CENTER + 9.5 : CENTER - 9.5;
    } else { // At Stumps
      destX = CENTER;
    }

    return { startX, startY, destX, destY };
  };

  const bChannel = getBowlingChannelPoints();

  // Describe visual helper for SVG sector arcs
  const describeArc = (x: number, y: number, r: number, startAngle: number, endAngle: number) => {
    const startRad = ((startAngle - 90) * Math.PI) / 180.0;
    const endRad = ((endAngle - 90) * Math.PI) / 180.0;

    const startX = x + r * Math.cos(startRad);
    const startY = y + r * Math.sin(startRad);
    const endX = x + r * Math.cos(endRad);
    const endY = y + r * Math.sin(endRad);

    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

    return `M ${startX} ${startY} A ${r} ${r} 0 ${largeArcFlag} 1 ${endX} ${endY}`;
  };

  return (
    <div className="flex flex-col items-center">
      {/* Visual Header */}
      <div className="w-full flex items-center justify-between mb-3 px-1">
        <span className="text-xs font-mono tracking-widest text-[#00f2fe] flex items-center gap-1.5 uppercase font-bold">
          <Crosshair className="w-3.5 h-3.5 text-slate-400" />
          Fielding Strategy Analyzer
        </span>
        <span className="text-[10px] font-mono text-slate-400 bg-[#0d1527] border border-[#162a45] rounded px-2 py-0.5">
          9 Fielders Positioned (Drag Pins)
        </span>
      </div>

      {/* Main interactive SVG field container */}
      <div className="relative border border-[#162a45] rounded-xl overflow-hidden bg-[#0a0f1d] p-4 shadow-[0_0_25px_rgba(0,242,254,0.03)] w-full max-w-[380px] mx-auto aspect-square">
        {/* Underlay Grid Glows */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,242,254,0.02)_0%,transparent_70%)] pointer-events-none" />

        {isSimulating && animationPhaseText && (
          <div className="absolute top-2.5 right-2.5 bg-slate-950/85 border border-blue-500/50 px-2.5 py-1 rounded font-mono text-[9px] text-[#00f2fe] flex items-center gap-1.5 shadow-lg backdrop-blur-sm z-30">
            <span className="w-1.5 h-1.5 bg-[#00f2fe] rounded-full animate-ping" />
            <span className="uppercase font-bold tracking-widest">{animationPhaseText}</span>
          </div>
        )}

        <svg
          ref={svgRef}
          viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
          className="w-full h-full select-none cursor-crosshair overflow-visible"
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          {/* Definitions for gradients and helpers */}
          <defs>
            <radialGradient id="pitch-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#c9b48b" />
              <stop offset="100%" stopColor="#a18e6a" />
            </radialGradient>
            <linearGradient id="ground-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#132742" />
              <stop offset="100%" stopColor="#080f1d" />
            </linearGradient>
          </defs>

          {/* Svg Ground Background Boundary Outer Ring */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={BOUNDARY_RADIUS}
            fill="url(#ground-grad)"
            stroke="#162a45"
            strokeWidth="3"
          />

          {/* Concentric sector boundaries at boundary ring (Gaps vs Guarded) */}
          {sectors.map((sec, idx) => {
            const isGuarded = guardedSectors.has(idx);
            const pathData = describeArc(CENTER, CENTER, BOUNDARY_RADIUS - 1.5, sec.start, sec.end);
            return (
              <path
                key={idx}
                d={pathData}
                fill="none"
                stroke={isGuarded ? "#00f2fe" : "#ef4444"}
                strokeWidth="3.5"
                className="transition-all duration-300 opacity-90"
                strokeDasharray={isGuarded ? "none" : "3 3"}
              />
            );
          })}

          {/* 30-yard Inner ring (Classic White Turf Ring) */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={INNER_RADIUS}
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            className="opacity-30"
          />

          {/* Grid radiating sector lines */}
          {sectors.map((sec, idx) => {
            const angleRad = ((sec.start - 90) * Math.PI) / 180;
            const targetX = CENTER + BOUNDARY_RADIUS * Math.cos(angleRad);
            const targetY = CENTER + BOUNDARY_RADIUS * Math.sin(angleRad);
            return (
              <line
                key={idx}
                x1={CENTER}
                y1={CENTER}
                x2={targetX}
                y2={targetY}
                stroke="#0d2342"
                strokeWidth="0.5"
                strokeDasharray="2 4"
                className="opacity-40"
              />
            );
          })}

          {/* Visual pitch strip rectangle */}
          <rect
            x={CENTER - 11}
            y={CENTER - 35}
            width="22"
            height="70"
            rx="1.5"
            fill="url(#pitch-grad)"
            stroke="#8b7355"
            strokeWidth="1"
            className="opacity-90"
          />

          {/* Bowling Crease Lines */}
          {/* Bowler End crease line */}
          <line
            x1={CENTER - 16}
            y1={CENTER - 28}
            x2={CENTER + 16}
            y2={CENTER - 28}
            stroke="#ffffff"
            strokeWidth="0.8"
            className="opacity-70"
          />
          {/* Bowler End Stumps */}
          <g>
            <line x1={CENTER - 3} y1={CENTER - 30} x2={CENTER - 3} y2={CENTER - 26} stroke="#ffffff" strokeWidth="1" />
            <line x1={CENTER} y1={CENTER - 30} x2={CENTER} y2={CENTER - 26} stroke="#ffffff" strokeWidth="1" />
            <line x1={CENTER + 3} y1={CENTER - 30} x2={CENTER + 3} y2={CENTER - 26} stroke="#ffffff" strokeWidth="1" />
            {/* Bowler Dot marker */}
            <circle cx={CENTER} cy={CENTER - 42} r="3.5" fill="#e11d48" />
          </g>

          {/* Batter End crease line */}
          <line
            x1={CENTER - 16}
            y1={CENTER + 20}
            x2={CENTER + 16}
            y2={CENTER + 20}
            stroke="#ffffff"
            strokeWidth="0.8"
            className="opacity-70"
          />
          {/* Striker End Stumps with crash collapse animation on clean-bowled */}
          <motion.g
            animate={isSimulating && outcome?.event.toLowerCase().includes("bowled") 
              ? { y: [0, -12], rotate: [0, 45], opacity: [1, 0.6, 1] } 
              : { y: 0, rotate: 0, opacity: 1 }
            }
            transition={{ delay: 1.04, duration: 0.6 }}
          >
            <line x1={CENTER - 3} y1={CENTER + 14} x2={CENTER - 3} y2={CENTER + 18} stroke="#ffffff" strokeWidth="1" />
            <line x1={CENTER} y1={CENTER + 14} x2={CENTER} y2={CENTER + 18} stroke="#ffffff" strokeWidth="1" />
            <line x1={CENTER + 3} y1={CENTER + 14} x2={CENTER + 3} y2={CENTER + 18} stroke="#ffffff" strokeWidth="1" />
          </motion.g>

          {/* Dynamic Classic Bowling Channel/Trajectory Line */}
          <line
            x1={bChannel.startX}
            y1={bChannel.startY}
            x2={bChannel.destX}
            y2={bChannel.destY}
            stroke="#facc15"
            strokeWidth={selectedLength === "Yorker" ? "2.5" : "1.8"}
            strokeDasharray={selectedLength === "Short Pitch" ? "3 3" : "none"}
            className="opacity-90 transition-all duration-300"
          />

          {/* Flat Leather Cricket Ball Pitch Landing-point Indicator (Aesthetic static design - eliminates flickering) */}
          <circle
            cx={bChannel.destX}
            cy={bChannel.destY}
            r="4.5"
            fill="#e11d48"
            stroke="#ffffff"
            strokeWidth="1.2"
            className="transition-all duration-300"
          />

          {/* Fixed Player 1: Wicket Keeper */}
          <g className="opacity-90">
            <circle cx={CENTER} cy={CENTER + 48} r="6.5" fill="#1e293b" stroke="#ffffff" strokeWidth="1.2" />
            <text x={CENTER} y={CENTER + 50.5} fontSize="7.2" fill="#ffffff" fontWeight="bold" textAnchor="middle" pointerEvents="none">
              WK
            </text>
          </g>

          {/* Interactive Player Pins (Drag and Drop 9 Fielders) */}
          {fielders.map((f) => {
            const isActive = activeDragId === f.id;
            
            // Fielder dynamic real-time slide interception towards ball flight
            const isTargetFielder = isSimulating && outcome && !isActive && f.isDeep && outcome.shotSector.toLowerCase().includes(f.sectorName.toLowerCase());
            let animateProps: any = {};
            let transitionProps: any = undefined;
            if (isTargetFielder) {
              const ballStop = getAnimationTargetCoords(outcome);
              const dx = ballStop.x - f.x;
              const dy = ballStop.y - f.y;
              animateProps = {
                x: [0, dx * 0.45, 0],
                y: [0, dy * 0.45, 0]
              };
              transitionProps = {
                delay: 1.04,
                duration: 1.26,
                ease: "easeInOut"
              };
            }

            return (
              <motion.g
                key={f.id}
                onPointerDown={() => handlePointerDown(f.id)}
                className="cursor-pointer group select-none touch-none"
                animate={animateProps}
                transition={transitionProps}
              >
                {/* Visual drag glow halo */}
                <circle
                  cx={f.x}
                  cy={f.y}
                  r="13"
                  fill="transparent"
                  className="hover:fill-blue-500/10 pointer-events-auto"
                />
                <circle
                  cx={f.x}
                  cy={f.y}
                  r="7.5"
                  fill={f.isDeep ? "#1e3a8a" : "#1e293b"}
                  stroke={isActive ? "#facc15" : f.isDeep ? "#00f2fe" : "#ffffff"}
                  strokeWidth={isActive ? "2" : "1.2"}
                  className="transition-all duration-100"
                />
                
                {/* Small indicator number */}
                <text
                  x={f.x}
                  y={f.y + 2.5}
                  fontSize="7.5"
                  fill="#ffffff"
                  fontWeight="black"
                  textAnchor="middle"
                  className="pointer-events-none"
                >
                  F
                </text>

                {/* Micro tooltip label on hover or drag */}
                {isActive && (
                  <g pointerEvents="none" className="opacity-100 transition-opacity">
                    <rect
                      x={f.x - 38}
                      y={f.y - 23}
                      width="76"
                      height="12"
                      rx="2"
                      fill="#0f172a"
                      stroke="#facc15"
                      strokeWidth="1.2"
                    />
                    <text
                      x={f.x}
                      y={f.y - 14}
                      fontSize="6.5"
                      fill="#facc15"
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      {f.name} ({f.isDeep ? "Deep" : "Inner"})
                    </text>
                  </g>
                )}
              </motion.g>
            );
          })}

          {/* Real-time Bounce Pulse Shockwave Ring */}
          {isSimulating && (
            <motion.circle
              cx={bChannel.destX}
              cy={bChannel.destY}
              initial={{ r: 0, opacity: 0 }}
              animate={{ r: [0, 24], opacity: [0.95, 0] }}
              transition={{ delay: 0.58, duration: 0.45 }}
              fill="none"
              stroke="#facc15"
              strokeWidth="2.2"
              pointerEvents="none"
            />
          )}

          {/* Real-time Bat Impact Spark concentric ring */}
          {isSimulating && outcome && !outcome.event.toLowerCase().includes("bowled") && !outcome.event.toLowerCase().includes("lbw") && (
            <motion.circle
              cx={CENTER}
              cy={BATTER_Y}
              initial={{ r: 0, opacity: 0 }}
              animate={{ r: [0, 22], opacity: [0, 0.95, 0] }}
              transition={{ delay: 1.04, duration: 0.4 }}
              fill="none"
              stroke={outcome.runs >= 4 ? "#00f2fe" : "#ffffff"}
              strokeWidth="2.2"
              pointerEvents="none"
            />
          )}

          {/* Real-time animated ball itself */}
          {isSimulating && outcome && (
            <motion.circle
              animate={{
                cx: [CENTER, bChannel.destX, CENTER, getAnimationTargetCoords(outcome).x],
                cy: [CENTER - 42, bChannel.destY, BATTER_Y, getAnimationTargetCoords(outcome).y],
                scale: [1, 1.35, 0.85, 1.25, 1],
                opacity: [1, 1, 1, 1, 0.4]
              }}
              transition={{
                duration: 2.3,
                times: [0, 0.25, 0.45, 1],
                ease: "easeInOut"
              }}
              r="4.2"
              fill="#ef4444"
              stroke="#ffffff"
              strokeWidth="1.2"
              className="z-40 drop-shadow-[0_0_6px_rgba(239,68,68,0.9)]"
              pointerEvents="none"
            />
          )}

          {/* Boundary flash effect for boundaries (Four or Six) */}
          {isSimulating && outcome && (outcome.runs === 4 || outcome.runs === 6) && (
            <motion.circle
              cx={CENTER}
              cy={CENTER}
              r={BOUNDARY_RADIUS}
              fill="none"
              stroke="#00f2fe"
              strokeWidth="4"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0, 1, 0] }}
              transition={{ delay: 1.3, duration: 1.2 }}
              pointerEvents="none"
            />
          )}

          {/* Red flash effect on wicket fallen */}
          {isSimulating && outcome && outcome.event.toLowerCase().includes("wicket") && (
            <motion.circle
              cx={CENTER}
              cy={CENTER}
              r={BOUNDARY_RADIUS}
              fill="none"
              stroke="#ef4444"
              strokeWidth="4"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0, 1, 0] }}
              transition={{ delay: 1.1, duration: 1.2 }}
              pointerEvents="none"
            />
          )}

          {/* Batsman indicator avatar (RH/LH) with real-time bat swing animation */}
          <g transform={`translate(${CENTER}, ${BATTER_Y})`}>
            {/* Batsman stance */}
            <motion.g
              animate={isSimulating ? { rotate: [0, -25, 60, 0] } : { rotate: 0 }}
              transition={{ duration: 0.75, delay: 0.85, ease: "easeInOut" }}
            >
              <circle cx="0" cy="0" r="8" fill="#1e293b" stroke="#00f2fe" strokeWidth="1.5" />
              <text x="0" y="3.5" fontSize="8" fill="#00f2fe" fontWeight="bold" textAnchor="middle" className="font-sans">
                🏏
              </text>
            </motion.g>
            <rect x="-18" y="-14" width="36" height="8" rx="2" fill="#0d1527" stroke="#162a45" strokeWidth="1" />
            <text x="0" y="-8" fontSize="6.5" fill="#00f2fe" fontWeight="bold" textAnchor="middle" className="font-mono">
              {batterHandedness === "Right" ? "RH-B" : "LH-B"}
            </text>
          </g>
        </svg>
      </div>

      {/* Live sector indicator listing */}
      <div className="w-full mt-3 grid grid-cols-2 lg:grid-cols-4 gap-1.5 p-1 text-[10px]">
        {sectors.map((sec, idx) => {
          const isGuarded = guardedSectors.has(idx);
          return (
            <div
              key={idx}
              className={`flex items-center justify-between p-1 px-1.5 rounded border ${
                isGuarded
                  ? "bg-blue-950/20 border-blue-900/40 text-blue-400"
                  : "bg-rose-950/10 border-rose-900/30 text-rose-400"
              }`}
            >
              <span className="truncate max-w-[85px] leading-tight font-sans font-medium" title={sec.name}>
                {sec.name.split(" ")[0]}
              </span>
              <span className="flex items-center gap-0.5 text-[9px] font-mono shrink-0 uppercase font-bold">
                {isGuarded ? (
                  <>
                    <Shield className="w-2.5 h-2.5 text-blue-500" />
                    Guarded
                  </>
                ) : (
                  <>
                    <ShieldAlert className="w-2.5 h-2.5 text-rose-500" />
                    Gap
                  </>
                )}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
