// src/tools/dsv/components/DSVStepController.jsx
// Interactive playback controller for DSV visualizers: Previous, Play/Pause/Replay, Next, Progress, and Speed

import React, { useEffect } from "react";

const SPEED_PRESETS = [
  { label: "0.5x", ms: 900 },
  { label: "1x", ms: 500 },
  { label: "1.5x", ms: 330 },
  { label: "2x", ms: 220 },
];

export function DSVStepController({
  currentStep = 0,
  totalSteps = 1,
  isPlaying = false,
  onPlayPause,
  onStepChange,
  speed = 500,
  onSpeedChange,
  disabled = false,
}) {
  const isFinished = totalSteps > 1 && currentStep >= totalSteps - 1;
  const effectiveIsPlaying = isPlaying && currentStep < totalSteps - 1;
  const progressPercent =
    totalSteps > 1 ? Math.round((currentStep / (totalSteps - 1)) * 100) : 100;

  // Single clean auto-play timer
  useEffect(() => {
    if (!effectiveIsPlaying) return;

    const timer = setTimeout(() => {
      onStepChange?.((prev) => {
        const next = Math.min(totalSteps - 1, prev + 1);
        if (next >= totalSteps - 1) {
          onPlayPause?.(false);
        }
        return next;
      });
    }, speed);

    return () => clearTimeout(timer);
  }, [effectiveIsPlaying, currentStep, totalSteps, speed, onStepChange, onPlayPause]);

  const handleTogglePlay = () => {
    if (disabled || totalSteps <= 1) return;
    if (isFinished) {
      onStepChange?.(0);
      onPlayPause?.(true);
    } else {
      onPlayPause?.(!effectiveIsPlaying);
    }
  };

  const handlePrev = () => {
    if (disabled || currentStep <= 0) return;
    onPlayPause?.(false);
    onStepChange?.((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    if (disabled || currentStep >= totalSteps - 1) return;
    onPlayPause?.(false);
    onStepChange?.((prev) => Math.min(totalSteps - 1, prev + 1));
  };

  return (
    <div className="w-full rounded-xl border border-slate-800 bg-slate-900/75 select-none text-xs overflow-hidden">
      {/* Progress bar */}
      <div className="w-full h-1 bg-slate-800/90 overflow-hidden">
        <div
          className={`h-full transition-all duration-200 ${
            isFinished ? "bg-emerald-500" : "bg-indigo-500"
          }`}
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 py-2 px-3">
        {/* Playback Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handlePrev}
            disabled={disabled || currentStep <= 0}
            aria-label="Previous step"
            title="Previous step"
            className="h-7 px-2 rounded-lg border border-slate-700/80 bg-slate-800/90 hover:bg-slate-700 text-slate-200 font-medium transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
          >
            <span>⏮</span>
            <span className="hidden sm:inline">Prev</span>
          </button>

          <button
            type="button"
            onClick={handleTogglePlay}
            disabled={disabled || totalSteps <= 1}
            title={
              effectiveIsPlaying
                ? "Pause animation"
                : isFinished
                ? "Replay animation"
                : "Play animation"
            }
            className={`h-7 px-3.5 rounded-lg font-semibold transition cursor-pointer flex items-center gap-1.5 shadow-sm text-xs ${
              effectiveIsPlaying
                ? "bg-amber-600 hover:bg-amber-500 text-white"
                : isFinished
                ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                : "bg-indigo-600 hover:bg-indigo-500 text-white"
            } disabled:opacity-40 disabled:cursor-not-allowed`}
          >
            <span>{effectiveIsPlaying ? "⏸" : isFinished ? "↺" : "▶"}</span>
            <span>{effectiveIsPlaying ? "Pause" : isFinished ? "Replay" : "Play"}</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={disabled || currentStep >= totalSteps - 1}
            aria-label="Next step"
            title="Next step"
            className="h-7 px-2 rounded-lg border border-slate-700/80 bg-slate-800/90 hover:bg-slate-700 text-slate-200 font-medium transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
          >
            <span className="hidden sm:inline">Next</span>
            <span>⏭</span>
          </button>

          <span className="font-mono text-slate-400 text-[11px] ml-1.5">
            Step <strong className="text-slate-200">{totalSteps > 0 ? currentStep + 1 : 0}</strong> /{" "}
            <strong className="text-slate-200">{totalSteps}</strong>
          </span>
        </div>

        {/* Speed Selector */}
        <div className="flex items-center gap-1 bg-slate-950/60 p-0.5 rounded-lg border border-slate-800">
          <span className="text-slate-500 text-[10px] px-1.5 hidden sm:inline">Speed</span>
          {SPEED_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => onSpeedChange?.(p.ms)}
              className={`h-6 px-2 rounded-md text-[10px] font-mono transition cursor-pointer ${
                speed === p.ms
                  ? "bg-indigo-600 text-white font-semibold"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/70"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default DSVStepController;
