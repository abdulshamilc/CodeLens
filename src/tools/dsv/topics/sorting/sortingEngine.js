// src/tools/dsv/topics/sorting/sortingEngine.js
// Pure step-recorder algorithms for Bubble, Selection, Insertion, Merge, and Quick Sort
// Supports both primitive numbers and objects with { id, val } for Framer Motion layout animations.

function getVal(item) {
  return typeof item === "object" && item !== null && "val" in item ? item.val : item;
}

function withSortedHighlights(baseHighlights, sortedSet) {
  const merged = {};
  for (const idx of sortedSet) {
    merged[idx] = "found";
  }
  return { ...merged, ...baseHighlights };
}

function makeAllSortedHighlights(length) {
  const all = {};
  for (let i = 0; i < length; i++) {
    all[i] = "found";
  }
  return all;
}

function makeCompletionMessage(name, comparisons, swaps, shifts, extra = "") {
  if (swaps === 0 && shifts === 0) {
    return `Sorting complete. Array was already sorted — no swaps or shifts were needed. All positions fixed.`;
  }
  return `Sorting complete. All positions fixed. (${name}: ${comparisons} comparisons${extra})`;
}

export function generateBubbleSortSteps(initial) {
  const steps = [];
  const arr = [...initial];
  const n = arr.length;
  const sortedSet = new Set();
  let comparisons = 0;
  let swaps = 0;
  let pass = 0;

  if (n <= 1) {
    return [
      {
        array: [...arr],
        highlights: makeAllSortedHighlights(n),
        sortedIndices: n === 1 ? [0] : [],
        comparisons: 0,
        swaps: 0,
        shifts: 0,
        pass: 0,
        currentComparison: null,
        swapIndices: null,
        shiftIndices: null,
        pivotIdx: null,
        minIdx: null,
        keyIdx: null,
        leftRange: null,
        rightRange: null,
        activeRange: null,
        status: "complete",
        operation: "Complete",
        message: "Sorting complete. All positions fixed.",
      },
    ];
  }

  steps.push({
    array: [...arr],
    highlights: {},
    sortedIndices: [],
    comparisons,
    swaps,
    shifts: 0,
    pass: 0,
    currentComparison: null,
    swapIndices: null,
    shiftIndices: null,
    pivotIdx: null,
    minIdx: null,
    keyIdx: null,
    leftRange: null,
    rightRange: null,
    activeRange: [0, n - 1],
    status: "ready",
    operation: "Ready",
    message: "Bubble Sort ready. Press Play or Next to compare adjacent elements.",
  });

  for (let i = 0; i < n - 1; i++) {
    pass = i + 1;
    let swappedAny = false;

    for (let j = 0; j < n - i - 1; j++) {
      comparisons++;
      const valA = getVal(arr[j]);
      const valB = getVal(arr[j + 1]);

      steps.push({
        array: [...arr],
        highlights: withSortedHighlights({ [j]: "comparing", [j + 1]: "comparing" }, sortedSet),
        sortedIndices: [...sortedSet],
        comparisons,
        swaps,
        shifts: 0,
        pass,
        currentComparison: [valA, valB],
        swapIndices: null,
        shiftIndices: null,
        pivotIdx: null,
        minIdx: null,
        keyIdx: null,
        leftRange: null,
        rightRange: null,
        activeRange: [0, n - i - 1],
        status: "running",
        operation: "Compare",
        message: `Comparing ${valA} and ${valB}.`,
      });

      if (valA > valB) {
        swaps++;
        swappedAny = true;
        const temp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;

        steps.push({
          array: [...arr],
          highlights: withSortedHighlights({ [j]: "swapping", [j + 1]: "swapping" }, sortedSet),
          sortedIndices: [...sortedSet],
          comparisons,
          swaps,
          shifts: 0,
          pass,
          currentComparison: [valA, valB],
          swapIndices: [j, j + 1],
          shiftIndices: null,
          pivotIdx: null,
          minIdx: null,
          keyIdx: null,
          leftRange: null,
          rightRange: null,
          activeRange: [0, n - i - 1],
          status: "running",
          operation: "Swap",
          message: `${valA} is greater than ${valB}. Swapping positions.`,
        });
      }
    }

    const sortedIdx = n - 1 - i;
    sortedSet.add(sortedIdx);

    if (!swappedAny) {
      for (let k = 0; k < n; k++) sortedSet.add(k);
      steps.push({
        array: [...arr],
        highlights: makeAllSortedHighlights(n),
        sortedIndices: [...sortedSet],
        comparisons,
        swaps,
        shifts: 0,
        pass,
        currentComparison: null,
        swapIndices: null,
        shiftIndices: null,
        pivotIdx: null,
        minIdx: null,
        keyIdx: null,
        leftRange: null,
        rightRange: null,
        activeRange: null,
        status: "running",
        operation: "Pass Done",
        message: `Pass ${pass} completed with no swaps. Remaining elements are already sorted.`,
      });
      break;
    }

    steps.push({
      array: [...arr],
      highlights: withSortedHighlights({}, sortedSet),
      sortedIndices: [...sortedSet],
      comparisons,
      swaps,
      shifts: 0,
      pass,
      currentComparison: null,
      swapIndices: null,
      shiftIndices: null,
      pivotIdx: null,
      minIdx: null,
      keyIdx: null,
      leftRange: null,
      rightRange: null,
      activeRange: [0, sortedIdx - 1],
      status: "running",
      operation: "Pass Done",
      message: `Pass ${pass} completed. ${getVal(arr[sortedIdx])} is fixed at index [${sortedIdx}].`,
    });
  }

  for (let k = 0; k < n; k++) sortedSet.add(k);

  steps.push({
    array: [...arr],
    highlights: makeAllSortedHighlights(n),
    sortedIndices: [...sortedSet],
    comparisons,
    swaps,
    shifts: 0,
    pass,
    currentComparison: null,
    swapIndices: null,
    shiftIndices: null,
    pivotIdx: null,
    minIdx: null,
    keyIdx: null,
    leftRange: null,
    rightRange: null,
    activeRange: null,
    status: "complete",
    operation: "Complete",
    message: makeCompletionMessage("Bubble Sort", comparisons, swaps, 0, `, ${swaps} swaps`),
  });

  return steps;
}

export function generateSelectionSortSteps(initial) {
  const steps = [];
  const arr = [...initial];
  const n = arr.length;
  const sortedSet = new Set();
  let comparisons = 0;
  let swaps = 0;
  let pass = 0;

  if (n <= 1) {
    return [
      {
        array: [...arr],
        highlights: makeAllSortedHighlights(n),
        sortedIndices: n === 1 ? [0] : [],
        comparisons: 0,
        swaps: 0,
        shifts: 0,
        pass: 0,
        currentComparison: null,
        swapIndices: null,
        shiftIndices: null,
        pivotIdx: null,
        minIdx: null,
        keyIdx: null,
        leftRange: null,
        rightRange: null,
        activeRange: null,
        status: "complete",
        operation: "Complete",
        message: "Sorting complete. All positions fixed.",
      },
    ];
  }

  steps.push({
    array: [...arr],
    highlights: {},
    sortedIndices: [],
    comparisons,
    swaps,
    shifts: 0,
    pass: 0,
    currentComparison: null,
    swapIndices: null,
    shiftIndices: null,
    pivotIdx: null,
    minIdx: null,
    keyIdx: null,
    leftRange: null,
    rightRange: null,
    activeRange: [0, n - 1],
    status: "ready",
    operation: "Ready",
    message: "Selection Sort ready. Press Play or Next to find the minimum in each pass.",
  });

  for (let i = 0; i < n - 1; i++) {
    pass = i + 1;
    let minIdx = i;

    steps.push({
      array: [...arr],
      highlights: withSortedHighlights({ [i]: "min" }, sortedSet),
      sortedIndices: [...sortedSet],
      comparisons,
      swaps,
      shifts: 0,
      pass,
      currentComparison: null,
      swapIndices: null,
      shiftIndices: null,
      pivotIdx: null,
      minIdx,
      keyIdx: null,
      leftRange: null,
      rightRange: null,
      activeRange: [i, n - 1],
      status: "running",
      operation: "Select Min",
      message: `Pass ${pass}: Starting at index [${i}]. Current minimum is ${getVal(arr[minIdx])}.`,
    });

    for (let j = i + 1; j < n; j++) {
      comparisons++;
      const minVal = getVal(arr[minIdx]);
      const currVal = getVal(arr[j]);

      steps.push({
        array: [...arr],
        highlights: withSortedHighlights({ [minIdx]: "min", [j]: "comparing" }, sortedSet),
        sortedIndices: [...sortedSet],
        comparisons,
        swaps,
        shifts: 0,
        pass,
        currentComparison: [currVal, minVal],
        swapIndices: null,
        shiftIndices: null,
        pivotIdx: null,
        minIdx,
        keyIdx: null,
        leftRange: null,
        rightRange: null,
        activeRange: [i, n - 1],
        status: "running",
        operation: "Compare",
        message: `Comparing ${currVal} with current minimum ${minVal}.`,
      });

      if (currVal < minVal) {
        minIdx = j;
        steps.push({
          array: [...arr],
          highlights: withSortedHighlights({ [minIdx]: "min", [i]: "active" }, sortedSet),
          sortedIndices: [...sortedSet],
          comparisons,
          swaps,
          shifts: 0,
          pass,
          currentComparison: [currVal, minVal],
          swapIndices: null,
          shiftIndices: null,
          pivotIdx: null,
          minIdx,
          keyIdx: null,
          leftRange: null,
          rightRange: null,
          activeRange: [i, n - 1],
          status: "running",
          operation: "New Min",
          message: `New minimum found: ${currVal} at index [${minIdx}].`,
        });
      }
    }

    if (minIdx !== i) {
      swaps++;
      const valI = getVal(arr[i]);
      const valMin = getVal(arr[minIdx]);
      const temp = arr[i];
      arr[i] = arr[minIdx];
      arr[minIdx] = temp;

      steps.push({
        array: [...arr],
        highlights: withSortedHighlights({ [i]: "swapping", [minIdx]: "swapping" }, sortedSet),
        sortedIndices: [...sortedSet],
        comparisons,
        swaps,
        shifts: 0,
        pass,
        currentComparison: [valMin, valI],
        swapIndices: [i, minIdx],
        shiftIndices: null,
        pivotIdx: null,
        minIdx: i,
        keyIdx: null,
        leftRange: null,
        rightRange: null,
        activeRange: [i, n - 1],
        status: "running",
        operation: "Swap",
        message: `Swapping minimum ${valMin} with ${valI} into position [${i}].`,
      });
    }

    sortedSet.add(i);
    steps.push({
      array: [...arr],
      highlights: withSortedHighlights({}, sortedSet),
      sortedIndices: [...sortedSet],
      comparisons,
      swaps,
      shifts: 0,
      pass,
      currentComparison: null,
      swapIndices: null,
      shiftIndices: null,
      pivotIdx: null,
      minIdx: null,
      keyIdx: null,
      leftRange: null,
      rightRange: null,
      activeRange: [i + 1, n - 1],
      status: "running",
      operation: "Pass Done",
      message: `Pass ${pass} completed. ${getVal(arr[i])} placed at index [${i}].`,
    });
  }

  for (let k = 0; k < n; k++) sortedSet.add(k);

  steps.push({
    array: [...arr],
    highlights: makeAllSortedHighlights(n),
    sortedIndices: [...sortedSet],
    comparisons,
    swaps,
    shifts: 0,
    pass,
    currentComparison: null,
    swapIndices: null,
    shiftIndices: null,
    pivotIdx: null,
    minIdx: null,
    keyIdx: null,
    leftRange: null,
    rightRange: null,
    activeRange: null,
    status: "complete",
    operation: "Complete",
    message: makeCompletionMessage("Selection Sort", comparisons, swaps, 0, `, ${swaps} swaps`),
  });

  return steps;
}

export function generateInsertionSortSteps(initial) {
  const steps = [];
  const arr = [...initial];
  const n = arr.length;
  const sortedSet = new Set(n > 0 ? [0] : []);
  let comparisons = 0;
  let shifts = 0;
  let pass = 0;

  if (n <= 1) {
    return [
      {
        array: [...arr],
        highlights: makeAllSortedHighlights(n),
        sortedIndices: n === 1 ? [0] : [],
        comparisons: 0,
        swaps: 0,
        shifts: 0,
        pass: 0,
        currentComparison: null,
        swapIndices: null,
        shiftIndices: null,
        pivotIdx: null,
        minIdx: null,
        keyIdx: null,
        leftRange: null,
        rightRange: null,
        activeRange: null,
        status: "complete",
        operation: "Complete",
        message: "Sorting complete. All positions fixed.",
      },
    ];
  }

  steps.push({
    array: [...arr],
    highlights: { 0: "found" },
    sortedIndices: [0],
    comparisons,
    swaps: 0,
    shifts,
    pass: 0,
    currentComparison: null,
    swapIndices: null,
    shiftIndices: null,
    pivotIdx: null,
    minIdx: null,
    keyIdx: null,
    leftRange: [0, 0],
    rightRange: null,
    activeRange: [0, n - 1],
    status: "ready",
    operation: "Ready",
    message: "Insertion Sort ready. Element [0] forms the initial sorted prefix.",
  });

  for (let i = 1; i < n; i++) {
    pass = i;
    const keyVal = getVal(arr[i]);
    let j = i - 1;

    steps.push({
      array: [...arr],
      highlights: withSortedHighlights({ [i]: "key" }, sortedSet),
      sortedIndices: [...sortedSet],
      comparisons,
      swaps: 0,
      shifts,
      pass,
      currentComparison: null,
      swapIndices: null,
      shiftIndices: null,
      pivotIdx: null,
      minIdx: null,
      keyIdx: i,
      leftRange: [0, i - 1],
      rightRange: null,
      activeRange: [0, i],
      status: "running",
      operation: "Select Key",
      message: `Selected key: ${keyVal} at index [${i}].`,
    });

    while (j >= 0) {
      comparisons++;
      const compVal = getVal(arr[j]);

      steps.push({
        array: [...arr],
        highlights: withSortedHighlights({ [j]: "comparing", [j + 1]: "key" }, sortedSet),
        sortedIndices: [...sortedSet],
        comparisons,
        swaps: 0,
        shifts,
        pass,
        currentComparison: [compVal, keyVal],
        swapIndices: null,
        shiftIndices: null,
        pivotIdx: null,
        minIdx: null,
        keyIdx: j + 1,
        leftRange: [0, i],
        rightRange: null,
        activeRange: [0, i],
        status: "running",
        operation: "Compare",
        message: `Comparing ${compVal} with key ${keyVal}.`,
      });

      if (compVal > keyVal) {
        shifts++;
        // Swap arr[j] and arr[j + 1] so every item retains a unique id for smooth layout animation
        const temp = arr[j + 1];
        arr[j + 1] = arr[j];
        arr[j] = temp;

        steps.push({
          array: [...arr],
          highlights: withSortedHighlights({ [j]: "key", [j + 1]: "shifting" }, sortedSet),
          sortedIndices: [...sortedSet],
          comparisons,
          swaps: 0,
          shifts,
          pass,
          currentComparison: [compVal, keyVal],
          swapIndices: null,
          shiftIndices: [j, j + 1],
          pivotIdx: null,
          minIdx: null,
          keyIdx: j,
          leftRange: [0, i],
          rightRange: null,
          activeRange: [0, i],
          status: "running",
          operation: "Shift",
          message: `Shifting ${compVal} to the right.`,
        });
        j--;
      } else {
        break;
      }
    }

    sortedSet.add(i);
    steps.push({
      array: [...arr],
      highlights: withSortedHighlights({}, sortedSet),
      sortedIndices: [...sortedSet],
      comparisons,
      swaps: 0,
      shifts,
      pass,
      currentComparison: null,
      swapIndices: null,
      shiftIndices: null,
      pivotIdx: null,
      minIdx: null,
      keyIdx: null,
      leftRange: [0, i],
      rightRange: null,
      activeRange: [0, i],
      status: "running",
      operation: "Insert",
      message: `Inserted ${keyVal} at index [${j + 1}]. Pass ${pass} completed.`,
    });
  }

  steps.push({
    array: [...arr],
    highlights: makeAllSortedHighlights(n),
    sortedIndices: [...sortedSet],
    comparisons,
    swaps: 0,
    shifts,
    pass,
    currentComparison: null,
    swapIndices: null,
    shiftIndices: null,
    pivotIdx: null,
    minIdx: null,
    keyIdx: null,
    leftRange: null,
    rightRange: null,
    activeRange: null,
    status: "complete",
    operation: "Complete",
    message: makeCompletionMessage("Insertion Sort", comparisons, 0, shifts, `, ${shifts} shifts`),
  });

  return steps;
}

export function generateMergeSortSteps(initial) {
  const steps = [];
  const arr = [...initial];
  const n = arr.length;
  let comparisons = 0;
  let shifts = 0;
  let pass = 0;

  if (n <= 1) {
    return [
      {
        array: [...arr],
        highlights: makeAllSortedHighlights(n),
        sortedIndices: n === 1 ? [0] : [],
        comparisons: 0,
        swaps: 0,
        shifts: 0,
        pass: 0,
        currentComparison: null,
        swapIndices: null,
        shiftIndices: null,
        pivotIdx: null,
        minIdx: null,
        keyIdx: null,
        leftRange: null,
        rightRange: null,
        activeRange: null,
        status: "complete",
        operation: "Complete",
        message: "Sorting complete. All positions fixed.",
      },
    ];
  }

  steps.push({
    array: [...arr],
    highlights: {},
    sortedIndices: [],
    comparisons,
    swaps: 0,
    shifts,
    pass: 0,
    currentComparison: null,
    swapIndices: null,
    shiftIndices: null,
    pivotIdx: null,
    minIdx: null,
    keyIdx: null,
    leftRange: null,
    rightRange: null,
    activeRange: [0, n - 1],
    status: "ready",
    operation: "Ready",
    message: "Merge Sort ready. Press Play or Next to divide and merge subarrays.",
  });

  function bringItemToIndex(targetIdx, item) {
    const sourceIdx = arr.indexOf(item);
    if (sourceIdx === -1 || sourceIdx === targetIdx) return false;
    const [picked] = arr.splice(sourceIdx, 1);
    arr.splice(targetIdx, 0, picked);
    return true;
  }

  function mergeSortHelper(start, end) {
    if (start >= end) return;
    const mid = Math.floor((start + end) / 2);

    const divideHighlights = {};
    for (let x = start; x <= mid; x++) divideHighlights[x] = "left";
    for (let x = mid + 1; x <= end; x++) divideHighlights[x] = "right";

    steps.push({
      array: [...arr],
      highlights: divideHighlights,
      sortedIndices: [],
      comparisons,
      swaps: 0,
      shifts,
      pass,
      currentComparison: null,
      swapIndices: null,
      shiftIndices: null,
      pivotIdx: null,
      minIdx: null,
      keyIdx: null,
      leftRange: [start, mid],
      rightRange: [mid + 1, end],
      activeRange: [start, end],
      status: "running",
      operation: "Divide",
      message: `Dividing array [${start}..${end}] into left [${start}..${mid}] and right [${mid + 1}..${end}].`,
    });

    mergeSortHelper(start, mid);
    mergeSortHelper(mid + 1, end);

    pass++;
    const left = arr.slice(start, mid + 1);
    const right = arr.slice(mid + 1, end + 1);
    let i = 0;
    let j = 0;
    let k = start;

    while (i < left.length && j < right.length) {
      comparisons++;
      const valL = getVal(left[i]);
      const valR = getVal(right[j]);
      const leftPos = arr.indexOf(left[i]);
      const rightPos = arr.indexOf(right[j]);

      const cmpHighlights = {};
      for (let x = start; x < k; x++) cmpHighlights[x] = "found";
      if (leftPos !== -1) cmpHighlights[leftPos] = "comparing";
      if (rightPos !== -1) cmpHighlights[rightPos] = "comparing";

      steps.push({
        array: [...arr],
        highlights: cmpHighlights,
        sortedIndices: [],
        comparisons,
        swaps: 0,
        shifts,
        pass,
        currentComparison: [valL, valR],
        swapIndices: null,
        shiftIndices: null,
        pivotIdx: null,
        minIdx: null,
        keyIdx: null,
        leftRange: [k, mid],
        rightRange: [mid + 1, end],
        activeRange: [start, end],
        status: "running",
        operation: "Compare",
        message: `Comparing elements from left (${valL}) and right (${valR}) subarrays.`,
      });

      let chosen;
      if (valL <= valR) {
        chosen = left[i];
        i++;
      } else {
        chosen = right[j];
        j++;
      }

      const moved = bringItemToIndex(k, chosen);
      if (moved) shifts++;

      const mergeHighlights = {};
      for (let x = start; x <= k; x++) mergeHighlights[x] = x === k ? "shifting" : "found";

      steps.push({
        array: [...arr],
        highlights: mergeHighlights,
        sortedIndices: [],
        comparisons,
        swaps: 0,
        shifts,
        pass,
        currentComparison: [valL, valR],
        swapIndices: null,
        shiftIndices: moved ? [k, k] : null,
        pivotIdx: null,
        minIdx: null,
        keyIdx: null,
        leftRange: [start, mid],
        rightRange: [mid + 1, end],
        activeRange: [start, end],
        status: "running",
        operation: "Merge",
        message: `Merged smaller value ${getVal(chosen)} into position [${k}].`,
      });
      k++;
    }

    while (i < left.length) {
      const moved = bringItemToIndex(k, left[i]);
      if (moved) shifts++;
      const remHighlights = {};
      for (let x = start; x <= k; x++) remHighlights[x] = x === k ? "shifting" : "found";

      steps.push({
        array: [...arr],
        highlights: remHighlights,
        sortedIndices: [],
        comparisons,
        swaps: 0,
        shifts,
        pass,
        currentComparison: null,
        swapIndices: null,
        shiftIndices: moved ? [k, k] : null,
        pivotIdx: null,
        minIdx: null,
        keyIdx: null,
        leftRange: [start, mid],
        rightRange: [mid + 1, end],
        activeRange: [start, end],
        status: "running",
        operation: "Merge",
        message: `Placed remaining left element ${getVal(arr[k])} at index [${k}].`,
      });
      i++;
      k++;
    }

    while (j < right.length) {
      const moved = bringItemToIndex(k, right[j]);
      if (moved) shifts++;
      const remHighlights = {};
      for (let x = start; x <= k; x++) remHighlights[x] = x === k ? "shifting" : "found";

      steps.push({
        array: [...arr],
        highlights: remHighlights,
        sortedIndices: [],
        comparisons,
        swaps: 0,
        shifts,
        pass,
        currentComparison: null,
        swapIndices: null,
        shiftIndices: moved ? [k, k] : null,
        pivotIdx: null,
        minIdx: null,
        keyIdx: null,
        leftRange: [start, mid],
        rightRange: [mid + 1, end],
        activeRange: [start, end],
        status: "running",
        operation: "Merge",
        message: `Placed remaining right element ${getVal(arr[k])} at index [${k}].`,
      });
      j++;
      k++;
    }
  }

  mergeSortHelper(0, n - 1);

  const allSortedIndices = arr.map((_, idx) => idx);
  steps.push({
    array: [...arr],
    highlights: makeAllSortedHighlights(n),
    sortedIndices: allSortedIndices,
    comparisons,
    swaps: 0,
    shifts,
    pass,
    currentComparison: null,
    swapIndices: null,
    shiftIndices: null,
    pivotIdx: null,
    minIdx: null,
    keyIdx: null,
    leftRange: null,
    rightRange: null,
    activeRange: null,
    status: "complete",
    operation: "Complete",
    message: makeCompletionMessage("Merge Sort", comparisons, 0, shifts, `, ${shifts} placements`),
  });

  return steps;
}

export function generateQuickSortSteps(initial) {
  const steps = [];
  const arr = [...initial];
  const n = arr.length;
  const sortedSet = new Set();
  let comparisons = 0;
  let swaps = 0;
  let pass = 0;

  if (n <= 1) {
    return [
      {
        array: [...arr],
        highlights: makeAllSortedHighlights(n),
        sortedIndices: n === 1 ? [0] : [],
        comparisons: 0,
        swaps: 0,
        shifts: 0,
        pass: 0,
        currentComparison: null,
        swapIndices: null,
        shiftIndices: null,
        pivotIdx: null,
        minIdx: null,
        keyIdx: null,
        leftRange: null,
        rightRange: null,
        activeRange: null,
        status: "complete",
        operation: "Complete",
        message: "Sorting complete. All positions fixed.",
      },
    ];
  }

  steps.push({
    array: [...arr],
    highlights: {},
    sortedIndices: [],
    comparisons,
    swaps,
    shifts: 0,
    pass: 0,
    currentComparison: null,
    swapIndices: null,
    shiftIndices: null,
    pivotIdx: null,
    minIdx: null,
    keyIdx: null,
    leftRange: null,
    rightRange: null,
    activeRange: [0, n - 1],
    status: "ready",
    operation: "Ready",
    message: "Quick Sort ready. Press Play or Next to select a pivot and partition.",
  });

  function quickSortHelper(low, high) {
    if (low >= high) {
      if (low >= 0 && low < arr.length) {
        sortedSet.add(low);
        steps.push({
          array: [...arr],
          highlights: withSortedHighlights({}, sortedSet),
          sortedIndices: [...sortedSet],
          comparisons,
          swaps,
          shifts: 0,
          pass,
          currentComparison: null,
          swapIndices: null,
          shiftIndices: null,
          pivotIdx: null,
          minIdx: null,
          keyIdx: null,
          leftRange: null,
          rightRange: null,
          activeRange: [low, low],
          status: "running",
          operation: "Fixed",
          message: `Single element ${getVal(arr[low])} at index [${low}] is in sorted position.`,
        });
      }
      return;
    }

    pass++;
    const pivotVal = getVal(arr[high]);

    steps.push({
      array: [...arr],
      highlights: withSortedHighlights({ [high]: "pivot" }, sortedSet),
      sortedIndices: [...sortedSet],
      comparisons,
      swaps,
      shifts: 0,
      pass,
      currentComparison: null,
      swapIndices: null,
      shiftIndices: null,
      pivotIdx: high,
      minIdx: null,
      keyIdx: null,
      leftRange: null,
      rightRange: [low, high - 1],
      activeRange: [low, high],
      status: "running",
      operation: "Pivot",
      message: `Selected pivot: ${pivotVal} at index [${high}]. Partitioning [${low}..${high}].`,
    });

    let i = low - 1;

    for (let j = low; j < high; j++) {
      comparisons++;
      const currVal = getVal(arr[j]);

      const partHighlights = { [j]: "comparing", [high]: "pivot" };
      for (let x = low; x <= i; x++) partHighlights[x] = "left";
      for (let x = i + 1; x < j; x++) partHighlights[x] = "right";

      steps.push({
        array: [...arr],
        highlights: withSortedHighlights(partHighlights, sortedSet),
        sortedIndices: [...sortedSet],
        comparisons,
        swaps,
        shifts: 0,
        pass,
        currentComparison: [currVal, pivotVal],
        swapIndices: null,
        shiftIndices: null,
        pivotIdx: high,
        minIdx: null,
        keyIdx: null,
        leftRange: i >= low ? [low, i] : null,
        rightRange: j - 1 >= i + 1 ? [i + 1, j - 1] : null,
        activeRange: [low, high],
        status: "running",
        operation: "Compare",
        message: `Comparing ${currVal} with pivot ${pivotVal}.`,
      });

      if (currVal < pivotVal) {
        i++;
        if (i !== j) {
          swaps++;
          const temp = arr[i];
          arr[i] = arr[j];
          arr[j] = temp;

          const swapHighlights = { [i]: "swapping", [j]: "swapping", [high]: "pivot" };
          for (let x = low; x < i; x++) swapHighlights[x] = "left";
          for (let x = i + 1; x < j; x++) swapHighlights[x] = "right";

          steps.push({
            array: [...arr],
            highlights: withSortedHighlights(swapHighlights, sortedSet),
            sortedIndices: [...sortedSet],
            comparisons,
            swaps,
            shifts: 0,
            pass,
            currentComparison: [currVal, pivotVal],
            swapIndices: [i, j],
            shiftIndices: null,
            pivotIdx: high,
            minIdx: null,
            keyIdx: null,
            leftRange: [low, i],
            rightRange: j >= i + 1 ? [i + 1, j] : null,
            activeRange: [low, high],
            status: "running",
            operation: "Swap",
            message: `${currVal} < pivot ${pivotVal}. Swapping [${i}] and [${j}] into left partition.`,
          });
        }
      }
    }

    const pivotIdx = i + 1;
    if (pivotIdx !== high) {
      swaps++;
      const temp = arr[pivotIdx];
      arr[pivotIdx] = arr[high];
      arr[high] = temp;

      steps.push({
        array: [...arr],
        highlights: withSortedHighlights({ [pivotIdx]: "swapping", [high]: "swapping" }, sortedSet),
        sortedIndices: [...sortedSet],
        comparisons,
        swaps,
        shifts: 0,
        pass,
        currentComparison: null,
        swapIndices: [pivotIdx, high],
        shiftIndices: null,
        pivotIdx,
        minIdx: null,
        keyIdx: null,
        leftRange: pivotIdx - 1 >= low ? [low, pivotIdx - 1] : null,
        rightRange: high >= pivotIdx + 1 ? [pivotIdx + 1, high] : null,
        activeRange: [low, high],
        status: "running",
        operation: "Swap",
        message: `Moving pivot ${pivotVal} into its partition position [${pivotIdx}].`,
      });
    }

    sortedSet.add(pivotIdx);
    const placedHighlights = {};
    for (let x = low; x < pivotIdx; x++) placedHighlights[x] = "left";
    for (let x = pivotIdx + 1; x <= high; x++) placedHighlights[x] = "right";
    placedHighlights[pivotIdx] = "found";

    steps.push({
      array: [...arr],
      highlights: withSortedHighlights(placedHighlights, sortedSet),
      sortedIndices: [...sortedSet],
      comparisons,
      swaps,
      shifts: 0,
      pass,
      currentComparison: null,
      swapIndices: null,
      shiftIndices: null,
      pivotIdx: null,
      minIdx: null,
      keyIdx: null,
      leftRange: pivotIdx - 1 >= low ? [low, pivotIdx - 1] : null,
      rightRange: high >= pivotIdx + 1 ? [pivotIdx + 1, high] : null,
      activeRange: [low, high],
      status: "running",
      operation: "Pass Done",
      message: `Pivot ${pivotVal} fixed at [${pivotIdx}]. Pass ${pass} completed.`,
    });

    quickSortHelper(low, pivotIdx - 1);
    quickSortHelper(pivotIdx + 1, high);
  }

  quickSortHelper(0, n - 1);

  for (let k = 0; k < n; k++) sortedSet.add(k);

  steps.push({
    array: [...arr],
    highlights: makeAllSortedHighlights(n),
    sortedIndices: [...sortedSet],
    comparisons,
    swaps,
    shifts: 0,
    pass,
    currentComparison: null,
    swapIndices: null,
    shiftIndices: null,
    pivotIdx: null,
    minIdx: null,
    keyIdx: null,
    leftRange: null,
    rightRange: null,
    activeRange: null,
    status: "complete",
    operation: "Complete",
    message: makeCompletionMessage("Quick Sort", comparisons, swaps, 0, `, ${swaps} swaps`),
  });

  return steps;
}
