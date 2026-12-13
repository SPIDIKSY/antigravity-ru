/**
 * Web Worker for computing line-level diff statistics.
 *
 * Receives messages of the shape:
 *   { id: string, original: string, modified: string }
 *
 * Posts back messages of the shape:
 *   { id: string, additions: number, deletions: number }
 *   OR
 *   { id: string, error: string }
 *
 * The `id` field allows the caller to multiplex many concurrent requests
 * through a single worker instance.
 *
 * This file is intentionally self-contained (no imports) so it can be served
 * as a plain static asset.
 */

/**
 * Splits content into lines with the trailing '\n' kept attached to each line
 * (jsdiff `diffLines` tokenization). A trailing newline therefore does NOT
 * produce a phantom empty last line, and a missing trailing newline makes the
 * last line a distinct token (so 'a' vs 'a\n' counts as +1/-1, like git).
 *
 * @param {string} content
 * @returns {string[]}
 */
function splitLines(content) {
  if (content === '') return [];
  const parts = content.split('\n');
  const lines = [];
  for (let i = 0; i < parts.length - 1; i++) {
    lines.push(parts[i] + '\n');
  }
  const last = parts[parts.length - 1];
  if (last !== '') {
    lines.push(last);
  }
  return lines;
}

/**
 * Computes line-level diff statistics between two strings.
 * This is a minimal implementation that uses the LCS (Longest Common
 * Subsequence) length to derive the number of added and deleted lines.
 *
 * @param {string} original
 * @param {string} modified
 * @returns {{ additions: number, deletions: number }}
 */
function computeDiffStats(original, modified) {
  if (original === modified) {
    return {additions: 0, deletions: 0};
  }

  const originalLines = splitLines(original);
  const modifiedLines = splitLines(modified);

  const mInitial = originalLines.length;
  const nInitial = modifiedLines.length;

  // 1. Prefix Trimming: Skip identical leading lines
  let start = 0;
  while (
    start < mInitial &&
    start < nInitial &&
    originalLines[start] === modifiedLines[start]
  ) {
    start++;
  }

  // 2. Suffix Trimming: Skip identical trailing lines
  let mEnd = mInitial - 1;
  let nEnd = nInitial - 1;
  while (
    mEnd >= start &&
    nEnd >= start &&
    originalLines[mEnd] === modifiedLines[nEnd]
  ) {
    mEnd--;
    nEnd--;
  }

  const M = mEnd - start + 1;
  const N = nEnd - start + 1;

  // If either trimmed window is empty, the remainder is purely additions or deletions
  if (M === 0) {
    return {additions: N, deletions: 0};
  }
  if (N === 0) {
    return {additions: 0, deletions: M};
  }

  // 3. Myers' Diff Algorithm O(ND) on the remaining window, minus the lines
  // only one side has (see sharedLineIndices): each of those is an edit.
  const oldMid = originalLines.slice(start, mEnd + 1);
  const newMid = modifiedLines.slice(start, nEnd + 1);
  const shared = sharedLineIndices(oldMid, newMid);
  // d is the total number of differences (additions + deletions)
  // delta is the net change in line count (additions - deletions)
  let d;
  if (shared) {
    const {oldKept, newKept} = shared;
    d = (M - oldKept.length) + (N - newKept.length) +
        editDistance(
            oldKept.map((i) => oldMid[i]), newKept.map((j) => newMid[j]));
  } else {
    d = editDistance(oldMid, newMid);
  }
  const delta = N - M;
  return {additions: (d + delta) / 2, deletions: (d - delta) / 2};
}

/**
 * Myers' O(ND) edit distance (additions + deletions) between two arrays,
 * keeping only the current diagonal frontier V, with no history.
 *
 * @param {string[]} oldArr
 * @param {string[]} newArr
 * @returns {number}
 */
function editDistance(oldArr, newArr) {
  const M = oldArr.length;
  const N = newArr.length;
  if (M === 0 || N === 0) return M + N;
  const MAX = M + N;
  const V = new Int32Array(2 * MAX + 1);
  V[MAX + 1] = 0;

  for (let d = 0; d <= MAX; d++) {
    for (let k = -d; k <= d; k += 2) {
      const index = k + MAX;
      let x;

      // Decide whether to move down (insertion) or right (deletion)
      if (k === -d || (k !== d && V[index - 1] < V[index + 1])) {
        x = V[index + 1];
      } else {
        x = V[index - 1] + 1;
      }
      let y = x - k;

      // Follow diagonals (matching lines)
      while (x < M && y < N && oldArr[x] === newArr[y]) {
        x++;
        y++;
      }

      V[index] = x;

      if (x >= M && y >= N) {
        return d;
      }
    }
  }
  return MAX;
}

/**
 * A line found on only one side can't be in any longest common subsequence,
 * so dropping those lines before Myers keeps the edit script minimal while
 * shrinking D, and with it Myers' O(D^2) time and O(D * (M + N)) history, to
 * the differences among the shared lines. An edit that rewrites every line
 * (D = M + N) goes from seconds and hundreds of MB to linear time.
 *
 * Returns the indices of the lines each side shares with the other, or null
 * when every line is shared and there is nothing to drop.
 *
 * @param {string[]} oldArr
 * @param {string[]} newArr
 * @returns {?{oldKept: number[], newKept: number[]}}
 */
function sharedLineIndices(oldArr, newArr) {
  const inOld = new Set(oldArr);
  const inNew = new Set(newArr);
  const oldKept = [];
  for (let i = 0; i < oldArr.length; i++) {
    if (inNew.has(oldArr[i])) oldKept.push(i);
  }
  const newKept = [];
  for (let j = 0; j < newArr.length; j++) {
    if (inOld.has(newArr[j])) newKept.push(j);
  }
  if (oldKept.length === oldArr.length && newKept.length === newArr.length) {
    return null;
  }
  return {oldKept, newKept};
}

/**
 * myersDiff over only the lines both sides share (see sharedLineIndices),
 * mapped back to the full arrays: between two matched lines, the dropped and
 * unmatched old lines are removed, then the new ones added.
 *
 * @param {string[]} oldArr
 * @param {string[]} newArr
 */
function prunedMyersDiff(oldArr, newArr) {
  const shared = sharedLineIndices(oldArr, newArr);
  if (!shared) return myersDiff(oldArr, newArr);
  const {oldKept, newKept} = shared;
  // Either both sides share a line or neither does.
  const keptDiff = oldKept.length === 0 ?
      [] :
      myersDiff(oldKept.map((i) => oldArr[i]), newKept.map((j) => newArr[j]));

  const changes = [];
  // The first old and new lines not yet in `changes`.
  let x = 0;
  let y = 0;
  const pushEditsUpTo = (i, j) => {
    if (i > x) changes.push({type: 'remove', startOld: x, count: i - x});
    if (j > y) changes.push({type: 'add', startNew: y, count: j - y});
  };
  for (const change of keptDiff) {
    if (change.type !== 'common') continue;
    for (let c = 0; c < change.count; c++) {
      const i = oldKept[change.startOld + c];
      const j = newKept[change.startNew + c];
      pushEditsUpTo(i, j);
      const last = changes[changes.length - 1];
      if (last && last.type === 'common' && last.startOld + last.count === i &&
          last.startNew + last.count === j) {
        last.count++;
      } else {
        changes.push({type: 'common', startOld: i, startNew: j, count: 1});
      }
      x = i + 1;
      y = j + 1;
    }
  }
  pushEditsUpTo(oldArr.length, newArr.length);
  return changes;
}

function computeDiffArrays(oldArr, newArr, ignoreWhitespace) {
  const mInitial = oldArr.length;
  const nInitial = newArr.length;

  // Comparison arrays: normalized copies when ignoring whitespace (git diff -w
  // semantics). Output values are always sliced from the original arrays.
  const cmpOld =
      ignoreWhitespace ? oldArr.map((s) => s.replace(/\s+/g, '')) : oldArr;
  const cmpNew =
      ignoreWhitespace ? newArr.map((s) => s.replace(/\s+/g, '')) : newArr;

  // 1. Prefix Trimming
  let start = 0;
  while (start < mInitial && start < nInitial &&
         cmpOld[start] === cmpNew[start]) {
    start++;
  }

  // 2. Suffix Trimming
  let mEnd = mInitial - 1;
  let nEnd = nInitial - 1;
  while (mEnd >= start && nEnd >= start && cmpOld[mEnd] === cmpNew[nEnd]) {
    mEnd--;
    nEnd--;
  }

  const M = mEnd - start + 1;
  const N = nEnd - start + 1;

  const result = [];

  // Add prefix as common
  if (start > 0) {
    result.push({value: newArr.slice(0, start), count: start});
  }

  if (M === 0 && N > 0) {
    // Pure additions
    result.push({value: newArr.slice(start, start + N), count: N, added: true});
  } else if (N === 0 && M > 0) {
    // Pure deletions
    result.push(
        {value: oldArr.slice(start, start + M), count: M, removed: true});
  } else if (M > 0 && N > 0) {
    // Run Myers' on the trimmed middle
    const middleDiff = prunedMyersDiff(
        cmpOld.slice(start, mEnd + 1), cmpNew.slice(start, nEnd + 1));
    // Map middleDiff indices back and add to result
    for (let i = 0; i < middleDiff.length; i++) {
      const change = middleDiff[i];
      if (change.type === 'common') {
        result.push({
          value: newArr.slice(
              change.startNew + start, change.startNew + start + change.count),
          count: change.count
        });
      } else if (change.type === 'add') {
        result.push({
          value: newArr.slice(
              change.startNew + start, change.startNew + start + change.count),
          count: change.count,
          added: true
        });
      } else if (change.type === 'remove') {
        result.push({
          value: oldArr.slice(
              change.startOld + start, change.startOld + start + change.count),
          count: change.count,
          removed: true
        });
      }
    }
  }

  // Add suffix as common
  const suffixCount = mInitial - (mEnd + 1);
  if (suffixCount > 0) {
    result.push({value: newArr.slice(nEnd + 1), count: suffixCount});
  }

  return result;
}

function myersDiff(oldArr, newArr) {
  const M = oldArr.length;
  const N = newArr.length;
  const MAX = M + N;
  const V = new Int32Array(2 * MAX + 1);
  const history = [];

  V[MAX + 1] = 0;

  for (let d = 0; d <= MAX; d++) {
    history.push(new Int32Array(V));

    for (let k = -d; k <= d; k += 2) {
      const index = k + MAX;
      let x;
      if (k === -d || (k !== d && V[index - 1] < V[index + 1])) {
        x = V[index + 1];
      } else {
        x = V[index - 1] + 1;
      }
      let y = x - k;

      while (x < M && y < N && oldArr[x] === newArr[y]) {
        x++;
        y++;
      }

      V[index] = x;

      if (x >= M && y >= N) {
        return backtrack(history, M, N, MAX);
      }
    }
  }
  return [];
}

function backtrack(history, M, N, MAX) {
  const changes = [];
  let x = M;
  let y = N;

  for (let d = history.length - 1; d >= 0; d--) {
    const V = history[d];
    const k = x - y;
    const index = k + MAX;

    let prevK;
    if (k === -d || (k !== d && V[index - 1] < V[index + 1])) {
      prevK = k + 1;
    } else {
      prevK = k - 1;
    }

    const prevX = V[prevK + MAX];
    const prevY = prevX - prevK;

    let midX, midY;
    let type;

    if (k === -d || (k !== d && V[index - 1] < V[index + 1])) {
      midX = prevX;
      midY = prevY + 1;
      type = 'add';
    } else {
      midX = prevX + 1;
      midY = prevY;
      type = 'remove';
    }

    const commonLength = x - midX;
    if (commonLength > 0) {
      changes.push({
        type: 'common',
        startOld: midX,
        startNew: midY,
        count: commonLength
      });
    }

    if (d > 0) {
      if (type === 'add') {
        changes.push({type: 'add', startNew: prevY, count: 1});
      } else {
        changes.push({type: 'remove', startOld: prevX, count: 1});
      }
    }

    x = prevX;
    y = prevY;
  }

  changes.reverse();
  return groupReversedChanges(changes);
}

function groupReversedChanges(changes) {
  if (changes.length === 0) return [];
  const grouped = [];
  let current = changes[0];

  for (let i = 1; i < changes.length; i++) {
    const c = changes[i];
    if (c.type === current.type &&
        ((c.type === 'common' &&
          c.startOld === current.startOld + current.count &&
          c.startNew === current.startNew + current.count) ||
         (c.type === 'add' &&
          c.startNew === current.startNew + current.count) ||
         (c.type === 'remove' &&
          c.startOld === current.startOld + current.count))) {
      current.count += c.count;
    } else {
      grouped.push(current);
      current = c;
    }
  }
  grouped.push(current);
  return grouped;
}

self.onmessage = function(event) {
  const {id, type, original, modified, oldArr, newArr, ignoreWhitespace} =
      event.data;
  try {
    if (type === 'diffArrays' || (oldArr && newArr)) {
      const result = computeDiffArrays(oldArr, newArr, ignoreWhitespace);
      self.postMessage({
        id,
        type: 'diffArrays',
        changes: result,
      });
    } else if (
        type === 'diffStats' ||
        (original !== undefined && modified !== undefined)) {
      const result = computeDiffStats(original, modified);
      self.postMessage({
        id,
        type: 'diffStats',
        additions: result.additions,
        deletions: result.deletions,
      });
    } else {
      throw new Error(`Unknown or incomplete message type: ${type}`);
    }
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error(`[DiffWorker] Error in job ${id}:`, errorMsg);
    self.postMessage({
      id,
      error: errorMsg,
    });
  }
};
