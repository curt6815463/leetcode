/**
 * 【題目】
 * cost[i] 是踩上第 i 階要付的錢，付完可以往上爬 1 階或 2 階。可以從第 0 階或第 1 階開始。
 * 樓頂在最後一階的「再上面」，回傳爬到樓頂的最小花費。
 *
 * 【測資】
 * cost = [10, 15, 20]                              → 15   （從第 1 階開始，付 15 直接爬 2 階到頂）
 * cost = [1, 100, 1, 1, 1, 100, 1, 1, 100, 1]      → 6
 * cost = [5, 10]                                   → 5    （從第 0 階付 5，爬 2 階到頂）
 * cost = [10, 1, 10, 1, 10]                        → 2    （只踩兩個 1）
 * cost = [0, 0, 0, 0]                              → 0
 *
 * 【思路】
 * dp[i] = 踩到第 i 階的最小花費（包含這階的 cost）。
 * 從 i-1 或 i-2 上來：dp[i] = min(dp[i-1], dp[i-2]) + cost[i]。
 * 在 cost 尾巴推一個 0 當「樓頂」，答案就是最後一格。
 *
 * 【標籤】#動態規劃 #一維dp
 */

/**
 * @param {number[]} cost
 * @return {number}
 */
var minCostClimbingStairs = function (cost) {
  cost.push(0);
  let map = new Map();
  map.set(0, cost[0]);
  map.set(1, cost[1]);
  for (let i = 2; i < cost.length; i++) {
    let step1 = map.get(i - 1) + cost[i]
    let step2 = map.get(i - 2) + cost[i];
    map.set(i, Math.min(step1,step2))
  }
  return map.get(cost.length - 1)
};

console.log(minCostClimbingStairs([1, 100, 1, 1, 1, 100, 1, 1, 100, 1]));
console.log(minCostClimbingStairs([10, 15, 20]));
