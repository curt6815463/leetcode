/**
 * 【題目】
 * 給一個區間陣列 intervals，每個區間是 [start, end]。把所有重疊的區間合併，
 * 回傳合併後彼此不重疊、且能涵蓋所有輸入區間的陣列。輸入的區間不保證有排序。
 *
 * 【測資】
 * intervals = [[1,3],[2,6],[8,10],[15,18]]    → [[1,6],[8,10],[15,18]]
 * intervals = [[1,4],[4,5]]                    → [[1,5]]   （端點相接也算重疊）
 * intervals = [[4,7],[1,4]]                    → [[1,7]]
 * intervals = [[1,4],[2,3]]                    → [[1,4]]   （[2,3] 整個落在 [1,4] 裡面）
 * intervals = [[1,1]]                          → [[1,1]]
 *
 * 【思路】
 * 先依起點排序。
 * 結果陣列先放第一個區間，之後每個區間跟結果的最後一個比：
 * 起點 <= 最後一個的終點 → 重疊，終點取兩者較大；否則直接 push。
 *
 * 【標籤】#medium #區間 #排序 #合併區間
 */

/**
 * @param {number[][]} intervals
 * @return {number[][]}
 */
var merge = function (intervals) {
  let sortedIntervals = intervals.sort((a, b) => a[0] - b[0]);
  let result = [[sortedIntervals[0][0], sortedIntervals[0][1]]];

  for (let i = 1; i < sortedIntervals.length; i++) {
    let last = result.length - 1;

    if (sortedIntervals[i][0] <= result[last][1]) {
      result[last][1] = Math.max(result[last][1], sortedIntervals[i][1]);
      continue;
    }

    result.push(sortedIntervals[i]);
  }
  return result;
};
