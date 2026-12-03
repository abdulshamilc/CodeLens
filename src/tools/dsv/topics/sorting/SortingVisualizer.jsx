// src/tools/dsv/topics/sorting/SortingVisualizer.jsx
// Interactive, ChatGPT-style Sorting Algorithm Visualizer card

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  generateBubbleSortSteps,
  generateSelectionSortSteps,
  generateInsertionSortSteps,
  generateMergeSortSteps,
  generateQuickSortSteps,
} from "./sortingEngine";

const DEFAULT_ARRAY_VALUES = [45, 18, 76, 32, 89, 24, 63, 12];

const SPEED_OPTIONS = [
  { label: "0.25x", multiplier: 0.25, ms: 2000 },
  { label: "0.5x", multiplier: 0.5, ms: 1100 },
  { label: "1x", multiplier: 1, ms: 600 },
  { label: "1.5x", multiplier: 1.5, ms: 380 },
  { label: "2x", multiplier: 2, ms: 240 },
];

const ALGO_META = {
  bubble: { name: "Bubble Sort", complexity: "O(n²)" },
  selection: { name: "Selection Sort", complexity: "O(n²)" },
  insertion: { name: "Insertion Sort", complexity: "O(n²)" },
  merge: { name: "Merge Sort", complexity: "O(n log n)" },
  quick: { name: "Quick Sort", complexity: "O(n log n)" },
};

function makeItems(values) {
  return values.map((val, idx) => ({
    id: `item-${val}-${idx}-${Math.random().toString(36).substring(2, 6)}`,
    val,
  }));
}

function makeRandomValues(count = 8) {
  const pool = [];
  while (pool.length < count) {
    const num = Math.floor(Math.random() * 84) + 12; // 12..95
    if (!pool.includes(num)) pool.push(num);
  }
  return pool;
}

function buildStepsForAlgorithm(type, items) {
  if (type === "selection") return generateSelectionSortSteps(items);
  if (type === "insertion") return generateInsertionSortSteps(items);
  if (type === "merge") return generateMergeSortSteps(items);
  if (type === "quick") return generateQuickSortSteps(items);
  return generateBubbleSortSteps(items);
}

function getBarVisuals(status, isLeftSwapper, isRightSwapper) {
  if (isLeftSwapper) {
    return {
      barBg: "bg-orange-500/85",
      barBorder: "border-orange-400",
      text: "text-orange-200",
      yOffset: -18,
      scale: 1.05,
      zIndex: 10,
      shadow: "0 6px 18px rgba(249, 115, 22, 0.35)",
      tag: null,
    };
  }
  if (isRightSwapper) {
    return {
      barBg: "bg-orange-500/85",
      barBorder: "border-orange-400",
      text: "text-orange-200",
      yOffset: 8,
      scale: 1.02,
      zIndex: 9,
      shadow: "0 4px 14px rgba(249, 115, 22, 0.25)",
      tag: null,
    };
  }
  if (status === "comparing") {
    return {
      barBg: "bg-amber-500/70",
      barBorder: "border-amber-400",
      text: "text-amber-300",
      yOffset: -6,
      scale: 1.03,
      zIndex: 5,
      shadow: "none",
      tag: null,
    };
  }
  if (status === "shifting") {
    return {
      barBg: "bg-sky-500/75",
      barBorder: "border-sky-400",
      text: "text-sky-200",
      yOffset: -8,
      scale: 1.03,
      zIndex: 6,
      shadow: "0 4px 12px rgba(56, 189, 248, 0.25)",
      tag: null,
    };
  }
  if (status === "key") {
    return {
      barBg: "bg-indigo-500/80",
      barBorder: "border-indigo-400",
      text: "text-indigo-200",
      yOffset: -10,
      scale: 1.04,
      zIndex: 7,
      shadow: "0 4px 14px rgba(99, 102, 241, 0.3)",
      tag: "KEY",
    };
  }
  if (status === "pivot") {
    return {
      barBg: "bg-fuchsia-500/80",
      barBorder: "border-fuchsia-400",
      text: "text-fuchsia-200",
      yOffset: -10,
      scale: 1.04,
      zIndex: 8,
      shadow: "0 4px 14px rgba(217, 70, 239, 0.3)",
      tag: "PIVOT",
    };
  }
  if (status === "min") {
    return {
      barBg: "bg-cyan-500/75",
      barBorder: "border-cyan-400",
      text: "text-cyan-200",
      yOffset: -6,
      scale: 1.03,
      zIndex: 6,
      shadow: "none",
      tag: "MIN",
    };
  }
  if (status === "left") {
    return {
      barBg: "bg-sky-500/35",
      barBorder: "border-sky-400/70",
      text: "text-sky-300",
      yOffset: 0,
      scale: 1,
      zIndex: 2,
      shadow: "none",
      tag: null,
    };
  }
  if (status === "right") {
    return {
      barBg: "bg-violet-500/35",
      barBorder: "border-violet-400/70",
      text: "text-violet-300",
      yOffset: 0,
      scale: 1,
      zIndex: 2,
      shadow: "none",
      tag: null,
    };
  }
  if (status === "found") {
    return {
      barBg: "bg-emerald-500/65",
      barBorder: "border-emerald-400",
      text: "text-emerald-300",
      yOffset: 0,
      scale: 1,
      zIndex: 2,
      shadow: "none",
      tag: null,
    };
  }
  if (status === "active") {
    return {
      barBg: "bg-sky-500/50",
      barBorder: "border-sky-400",
      text: "text-sky-200",
      yOffset: -4,
      scale: 1.02,
      zIndex: 3,
      shadow: "none",
      tag: null,
    };
  }
  return {
    barBg: "bg-slate-700/75",
    barBorder: "border-slate-600",
    text: "text-slate-300",
    yOffset: 0,
    scale: 1,
    zIndex: 1,
    shadow: "none",
    tag: null,
  };
}

export function SortingVisualizer({ type = "bubble" }) {
  const safeType = type && ALGO_META[type] ? type : "bubble";
  const meta = ALGO_META[safeType];

  const [baseItems, setBaseItems] = useState(() => makeItems(DEFAULT_ARRAY_VALUES));
  const [prevType, setPrevType] = useState(safeType);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);

  if (prevType !== safeType) {
    setPrevType(safeType);
    setIsPlaying(false);
    setStepIdx(0);
  }

  const steps = useMemo(
    () => buildStepsForAlgorithm(safeType, baseItems),
    [safeType, baseItems]
  );

  const speedMs = useMemo(() => {
    const found = SPEED_OPTIONS.find((opt) => opt.multiplier === speedMultiplier);
    return found ? found.ms : 600;
  }, [speedMultiplier]);

  const totalSteps = steps.length;
  const clampedIdx = Math.min(stepIdx, Math.max(0, totalSteps - 1));
  const effectiveIsPlaying = isPlaying && clampedIdx < totalSteps - 1;

  // Single clean playback timer — never spawns duplicate loops
  useEffect(() => {
    if (!effectiveIsPlaying) return;

    const timer = setTimeout(() => {
      setStepIdx((prev) => {
        const next = Math.min(totalSteps - 1, prev + 1);
        if (next >= totalSteps - 1) {
          setIsPlaying(false);
        }
        return next;
      });
    }, speedMs);

    return () => clearTimeout(timer);
  }, [effectiveIsPlaying, clampedIdx, totalSteps, speedMs]);

  const activeStep = steps[clampedIdx] || steps[0] || {};
  const currentArray = activeStep.array || baseItems;
  const isComplete = totalSteps > 0 && clampedIdx >= totalSteps - 1 && activeStep.status === "complete";
  const progressPercent = totalSteps > 1 ? Math.round((clampedIdx / (totalSteps - 1)) * 100) : 100;

  const handlePlayPause = useCallback(() => {
    if (totalSteps <= 1) return;
    if (clampedIdx >= totalSteps - 1) {
      setStepIdx(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  }, [clampedIdx, totalSteps]);

  const handlePrev = useCallback(() => {
    setIsPlaying(false);
    setStepIdx((prev) => Math.max(0, prev - 1));
  }, []);

  const handleNext = useCallback(() => {
    setIsPlaying(false);
    setStepIdx((prev) => Math.min(totalSteps - 1, prev + 1));
  }, [totalSteps]);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setStepIdx(0);
  }, []);

  const handleShuffle = useCallback(() => {
    setIsPlaying(false);
    setBaseItems(makeItems(makeRandomValues(8)));
    setStepIdx(0);
  }, []);

  const maxVal = useMemo(
    () => Math.max(...currentArray.map((it) => (typeof it === "object" ? it.val : it)), 100),
    [currentArray]
  );

  const swapIndices = activeStep.swapIndices || null;
  const isSwapping = Boolean(swapIndices && swapIndices.length === 2);

  const statusLabel = isComplete
    ? "Complete"
    : effectiveIsPlaying
    ? "Running"
    : clampedIdx > 0
    ? "Paused"
    : "Ready";

  const statusBadgeClass = isComplete
    ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
    : effectiveIsPlaying
    ? "bg-indigo-500/15 text-indigo-300 border-indigo-500/30"
    : clampedIdx > 0
    ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
    : "bg-slate-800 text-slate-300 border-slate-700";

  const layoutDuration = Math.min(0.45, Math.max(0.14, speedMs / 1000 * 0.65));

  return (
    <div className="w-full max-w-[850px] mx-auto rounded-2xl border border-slate-800/90 bg-slate-900/95 shadow-xl overflow-hidden select-none">
      {/* ── 1. COMPACT HEADER & LIVE EXECUTION MESSAGE ── */}
      <div className="px-4 py-3 sm:px-5 border-b border-slate-800/80 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-100">{meta.name}</span>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 border border-slate-700/70">
              {meta.complexity}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className={`px-2 py-0.5 rounded-full border text-[11px] font-medium ${statusBadgeClass}`}>
              {statusLabel}
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              Step <strong className="text-slate-200">{clampedIdx + 1}</strong> / {totalSteps}
            </span>
          </div>
        </div>

        {/* Live Operation Narration */}
        <div
          className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs sm:text-[13px] transition-colors ${
            isComplete
              ? "bg-emerald-950/35 border-emerald-800/50 text-emerald-200"
              : "bg-slate-950/60 border-slate-800/80 text-slate-200"
          }`}
        >
          <span
            className={`shrink-0 px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold uppercase tracking-wide ${
              isComplete
                ? "bg-emerald-500/20 text-emerald-300"
                : isSwapping
                ? "bg-orange-500/20 text-orange-300"
                : activeStep.operation === "Compare"
                ? "bg-amber-500/20 text-amber-300"
                : activeStep.operation === "Shift" || activeStep.operation === "Merge"
                ? "bg-sky-500/20 text-sky-300"
                : activeStep.operation === "Pivot"
                ? "bg-fuchsia-500/20 text-fuchsia-300"
                : "bg-slate-800 text-slate-300"
            }`}
          >
            {activeStep.operation || "Ready"}
          </span>
          <span className="leading-snug">{activeStep.message}</span>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-200 rounded-full ${
              isComplete ? "bg-emerald-500" : "bg-indigo-500"
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* ── 2. VISUALIZATION STAGE ── */}
      <div className="px-4 pt-5 pb-3 sm:px-6 bg-slate-950/60 relative">
        {/* Partition / Subarray Hint Bar (Quick Sort & Merge Sort) */}
        <div className="h-5 mb-1 flex items-center justify-center gap-3 text-[11px] font-mono">
          <AnimatePresence mode="wait">
            {isSwapping && (
              <motion.span
                key="swap-pill"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="px-2.5 py-0.5 rounded-full bg-orange-500/15 border border-orange-500/35 text-orange-300"
              >
                ⇄ Swapping [{swapIndices[0]}] &amp; [{swapIndices[1]}]
              </motion.span>
            )}
            {!isSwapping && (activeStep.leftRange || activeStep.rightRange) && (
              <motion.div
                key="partition-pill"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-3 text-[11px]"
              >
                {activeStep.leftRange && (
                  <span className="text-sky-300">
                    ● Left [{activeStep.leftRange[0]}..{activeStep.leftRange[1]}]
                  </span>
                )}
                {activeStep.rightRange && (
                  <span className="text-violet-300">
                    ● Right [{activeStep.rightRange[0]}..{activeStep.rightRange[1]}]
                  </span>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bars Container */}
        <div className="flex items-end justify-center gap-1.5 sm:gap-2.5 w-full h-[185px] pt-6">
          {currentArray.map((item, idx) => {
            const val = typeof item === "object" ? item.val : item;
            const itemId = typeof item === "object" ? item.id : `bar-${val}-${idx}`;
            const barHeight = Math.max(22, Math.round((val / maxVal) * 132));
            const status = activeStep.highlights?.[idx] || "default";

            const isLeftSwapper = isSwapping && swapIndices[0] === idx;
            const isRightSwapper = isSwapping && swapIndices[1] === idx;
            const visuals = getBarVisuals(status, isLeftSwapper, isRightSwapper);

            return (
              <motion.div
                key={itemId}
                layout
                transition={{
                  layout: { duration: layoutDuration, ease: [0.22, 1, 0.36, 1] },
                  y: { duration: Math.min(0.25, layoutDuration) },
                  scale: { duration: Math.min(0.25, layoutDuration) },
                }}
                animate={{
                  y: visuals.yOffset,
                  scale: visuals.scale,
                }}
                style={{ zIndex: visuals.zIndex }}
                className="flex flex-col items-center gap-1 flex-1 max-w-[56px] min-w-[26px] relative"
              >
                {/* Role Tag (PIVOT / KEY / MIN) */}
                {visuals.tag && (
                  <span className="absolute -top-5 px-1.5 py-0.2 rounded text-[9px] font-mono font-bold tracking-wider bg-slate-800 border border-slate-700 text-slate-200">
                    {visuals.tag}
                  </span>
                )}

                {/* Numeric Value */}
                <span className={`text-xs font-mono font-semibold transition-colors ${visuals.text}`}>
                  {val}
                </span>

                {/* Vertical Bar */}
                <div
                  className={`w-full rounded-t-lg border-t-2 border-x transition-colors duration-200 ${visuals.barBg} ${visuals.barBorder}`}
                  style={{
                    height: `${barHeight}px`,
                    boxShadow: visuals.shadow,
                  }}
                />

                {/* Index */}
                <span className="text-[10px] font-mono text-slate-500">{idx}</span>
              </motion.div>
            );
          })}
        </div>

        {/* Compact Legend */}
        <div className="mt-3 pt-2.5 border-t border-slate-800/60 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[10px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-xs bg-amber-400" /> Comparing
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-xs bg-orange-500" /> Swapping
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-xs bg-sky-400" /> Shifting / Left
          </span>
          {(safeType === "quick" || safeType === "merge") && (
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-xs bg-violet-400" /> Right Partition
            </span>
          )}
          {safeType === "quick" && (
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-xs bg-fuchsia-400" /> Pivot
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-xs bg-emerald-400" /> Sorted
          </span>
        </div>
      </div>

      {/* ── 3. COMPACT STATISTICS BAR ── */}
      <div className="px-4 py-2.5 sm:px-5 border-t border-slate-800/80 bg-slate-900/70 grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
        <div className="px-2 py-1 rounded-lg bg-slate-950/60 border border-slate-800/70">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider">Pass</div>
          <div className="text-xs font-mono font-semibold text-slate-200">{activeStep.pass ?? 0}</div>
        </div>
        <div className="px-2 py-1 rounded-lg bg-slate-950/60 border border-slate-800/70">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider">Comparing</div>
          <div className="text-xs font-mono font-semibold text-amber-300">
            {activeStep.currentComparison
              ? `${activeStep.currentComparison[0]} vs ${activeStep.currentComparison[1]}`
              : "—"}
          </div>
        </div>
        <div className="px-2 py-1 rounded-lg bg-slate-950/60 border border-slate-800/70">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider">Comparisons</div>
          <div className="text-xs font-mono font-semibold text-slate-200">
            {activeStep.comparisons ?? 0}
          </div>
        </div>
        <div className="px-2 py-1 rounded-lg bg-slate-950/60 border border-slate-800/70">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider">Swaps</div>
          <div className="text-xs font-mono font-semibold text-orange-300">{activeStep.swaps ?? 0}</div>
        </div>
        <div className="px-2 py-1 rounded-lg bg-slate-950/60 border border-slate-800/70">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider">Shifts</div>
          <div className="text-xs font-mono font-semibold text-sky-300">{activeStep.shifts ?? 0}</div>
        </div>
        <div className="px-2 py-1 rounded-lg bg-slate-950/60 border border-slate-800/70">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider">Length</div>
          <div className="text-xs font-mono font-semibold text-slate-200">{currentArray.length}</div>
        </div>
      </div>

      {/* ── 4. CONTROLS & SPEED BAR ── */}
      <div className="px-4 py-3 sm:px-5 border-t border-slate-800/80 bg-slate-900 flex flex-wrap items-center justify-between gap-3">
        {/* Playback & Array Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handlePrev}
            disabled={clampedIdx <= 0}
            aria-label="Previous step"
            title="Previous step"
            className="h-8 px-2.5 rounded-lg border border-slate-700 bg-slate-800/90 hover:bg-slate-700 text-slate-200 text-xs font-medium transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
          >
            <span>⏮</span>
            <span className="hidden sm:inline">Previous</span>
          </button>

          <button
            type="button"
            onClick={handlePlayPause}
            disabled={totalSteps <= 1}
            aria-label={effectiveIsPlaying ? "Pause" : "Play"}
            title={effectiveIsPlaying ? "Pause" : isComplete ? "Replay" : "Play"}
            className={`h-8 px-4 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 shadow-sm disabled:opacity-40 disabled:cursor-not-allowed ${
              effectiveIsPlaying
                ? "bg-amber-600 hover:bg-amber-500 text-white"
                : isComplete
                ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                : "bg-indigo-600 hover:bg-indigo-500 text-white"
            }`}
          >
            <span>{effectiveIsPlaying ? "⏸" : isComplete ? "↺" : "▶"}</span>
            <span>{effectiveIsPlaying ? "Pause" : isComplete ? "Replay" : "Play"}</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={clampedIdx >= totalSteps - 1}
            aria-label="Next step"
            title="Next step"
            className="h-8 px-2.5 rounded-lg border border-slate-700 bg-slate-800/90 hover:bg-slate-700 text-slate-200 text-xs font-medium transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
          >
            <span className="hidden sm:inline">Next</span>
            <span>⏭</span>
          </button>

          <div className="w-px h-5 bg-slate-800 mx-0.5 hidden sm:block" />

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset"
            title="Restore original array and reset counters"
            className="h-8 px-2.5 rounded-lg border border-slate-700/80 bg-slate-800/60 hover:bg-slate-700 text-slate-300 text-xs font-medium transition cursor-pointer flex items-center gap-1"
          >
            <span>↺</span>
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={handleShuffle}
            aria-label="Shuffle"
            title="Generate a new random array"
            className="h-8 px-2.5 rounded-lg border border-slate-700/80 bg-slate-800/60 hover:bg-slate-700 text-slate-300 text-xs font-medium transition cursor-pointer flex items-center gap-1"
          >
            <span>🔀</span>
            <span>Shuffle</span>
          </button>
        </div>

        {/* Speed Selector */}
        <div className="flex items-center gap-1 bg-slate-950/70 p-1 rounded-lg border border-slate-800">
          <span className="text-[11px] text-slate-500 px-1.5 hidden sm:inline">Speed</span>
          {SPEED_OPTIONS.map((opt) => {
            const active = speedMultiplier === opt.multiplier;
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => setSpeedMultiplier(opt.multiplier)}
                className={`h-6 px-2 rounded-md text-[11px] font-mono transition cursor-pointer ${
                  active
                    ? "bg-indigo-600 text-white font-semibold shadow-xs"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/70"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default SortingVisualizer;
