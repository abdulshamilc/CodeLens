import React, { act } from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "framer-motion";

import { SortingVisualizer } from "../topics/sorting/SortingVisualizer";
import {
  generateBubbleSortSteps,
  generateSelectionSortSteps,
  generateInsertionSortSteps,
  generateMergeSortSteps,
  generateQuickSortSteps,
} from "../topics/sorting/sortingEngine";

function makeTestItems(values) {
  return values.map((val, idx) => ({ id: `id-${idx}-${val}`, val }));
}

describe("Sorting Engine & SortingVisualizer", () => {
  describe("Engine step invariants across all 5 algorithms", () => {
    const generators = [
      ["bubble", generateBubbleSortSteps],
      ["selection", generateSelectionSortSteps],
      ["insertion", generateInsertionSortSteps],
      ["merge", generateMergeSortSteps],
      ["quick", generateQuickSortSteps],
    ];

    it.each(generators)(
      "%s sort preserves unique item IDs at every step and sorts {id, val} items",
      (_name, gen) => {
        const items = makeTestItems([45, 18, 76, 32, 89, 24, 63, 12]);
        const steps = gen(items);

        expect(steps.length).toBeGreaterThan(2);
        for (const step of steps) {
          const ids = step.array.map((it) => it.id);
          expect(new Set(ids).size).toBe(items.length);
        }

        const last = steps[steps.length - 1];
        expect(last.status).toBe("complete");
        expect(last.message).toContain("Sorting complete.");
        expect(last.message).toContain("All positions fixed.");
        expect(last.array.map((it) => it.val)).toEqual([12, 18, 24, 32, 45, 63, 76, 89]);
      }
    );

    it.each(generators)(
      "%s sort reports no swaps or shifts needed for already-sorted arrays",
      (_name, gen) => {
        const sortedItems = makeTestItems([10, 20, 30, 40, 50]);
        const steps = gen(sortedItems);
        const last = steps[steps.length - 1];

        expect(last.swaps).toBe(0);
        expect(last.shifts).toBe(0);
        expect(last.message).toContain("already sorted");
        expect(last.array.map((it) => it.val)).toEqual([10, 20, 30, 40, 50]);
      }
    );

    it("emits algorithm-specific metadata for selection, insertion, merge, and quick sort", () => {
      const items = makeTestItems([30, 10, 40, 20]);

      const selSteps = generateSelectionSortSteps(items);
      expect(selSteps.some((s) => s.minIdx !== null)).toBe(true);

      const insSteps = generateInsertionSortSteps(items);
      expect(insSteps.some((s) => s.keyIdx !== null)).toBe(true);
      expect(insSteps.some((s) => s.shifts > 0)).toBe(true);

      const mergeSteps = generateMergeSortSteps(items);
      expect(mergeSteps.some((s) => s.operation === "Divide" && s.leftRange && s.rightRange)).toBe(true);
      expect(mergeSteps.some((s) => s.operation === "Merge")).toBe(true);

      const quickSteps = generateQuickSortSteps(items);
      expect(quickSteps.some((s) => s.pivotIdx !== null)).toBe(true);
    });
  });

  describe("SortingVisualizer UI controls and playback", () => {
    let container = null;
    let root = null;
    let origAnimate = null;

    beforeEach(() => {
      vi.useFakeTimers();
      origAnimate = Element.prototype.animate;
      Element.prototype.animate = () => ({
        finished: Promise.resolve(),
        cancel: () => {},
        play: () => {},
        pause: () => {},
        finish: () => {},
        onfinish: null,
        oncancel: null,
        currentTime: 0,
        playState: "finished",
      });
      container = document.createElement("div");
      document.body.appendChild(container);
      root = createRoot(container);
    });

    afterEach(() => {
      act(() => {
        root.unmount();
      });
      container.remove();
      container = null;
      Element.prototype.animate = origAnimate;
      vi.useRealTimers();
    });

    it("supports Next, Previous, Play, Pause, Reset, Shuffle, and Speed controls", () => {
      act(() => {
        root.render(
          <MotionConfig reducedMotion="always">
            <SortingVisualizer type="bubble" />
          </MotionConfig>
        );
      });

      const getButton = (label) =>
        Array.from(container.querySelectorAll("button")).find(
          (b) => b.getAttribute("aria-label") === label || b.textContent?.trim() === label
        );

      // Speed presets exist
      for (const speedLabel of ["0.25x", "0.5x", "1x", "1.5x", "2x"]) {
        expect(getButton(speedLabel)).toBeTruthy();
      }

      // Initial state: Previous is disabled
      const prevBtn = getButton("Previous step");
      const nextBtn = getButton("Next step");
      expect(prevBtn.disabled).toBe(true);
      expect(nextBtn.disabled).toBe(false);
      expect(container.textContent).toContain("Step 1 /");

      // Next advances to Step 2
      act(() => {
        nextBtn.click();
      });
      expect(container.textContent).toContain("Step 2 /");
      expect(prevBtn.disabled).toBe(false);

      // Previous goes back to Step 1
      act(() => {
        prevBtn.click();
      });
      expect(container.textContent).toContain("Step 1 /");

      // Select 2x speed (240ms) and Play
      act(() => {
        getButton("2x").click();
      });
      act(() => {
        getButton("Play").click();
      });
      expect(getButton("Pause")).toBeTruthy();

      // Advance timer by 250ms -> should step forward
      act(() => {
        vi.advanceTimersByTime(250);
      });
      expect(container.textContent).toContain("Step 2 /");

      // Pause stops execution without losing progress
      act(() => {
        getButton("Pause").click();
      });
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(container.textContent).toContain("Step 2 /");

      // Reset restores Step 1
      act(() => {
        getButton("Reset").click();
      });
      expect(container.textContent).toContain("Step 1 /");

      // Shuffle resets to Step 1
      act(() => {
        nextBtn.click();
      });
      expect(container.textContent).toContain("Step 2 /");
      act(() => {
        getButton("Shuffle").click();
      });
      expect(container.textContent).toContain("Step 1 /");
    });

    it.each(["bubble", "selection", "insertion", "merge", "quick"])(
      "renders %s sort mode without errors",
      (algoType) => {
        act(() => {
          root.render(<SortingVisualizer type={algoType} />);
        });
        expect(container.textContent).toContain("Sort");
      }
    );
  });
});
