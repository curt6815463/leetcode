/**
 * 【題目】
 * values[i] 是第 i 個景點的分數。一對景點 (i < j) 的得分為
 * values[i] + values[j] + i - j（兩個景點分數相加，再扣掉距離）。回傳最高得分。
 *
 * 【測資】
 * values = [8, 1, 5, 2, 6]    → 11  （i = 0, j = 2：8 + 5 + 0 - 2）
 * values = [1, 2]             → 2
 * values = [1, 1, 1]          → 1
 * values = [10, 1, 1, 10]     → 17  （i = 0, j = 3：10 + 10 + 0 - 3）
 *
 * 【思路】
 * 分數 = values[i] + i + values[j] - j（i < j），拆成兩半。
 * 掃 j 的時候，維護左邊最好的 values[i] + i（bestI）。
 * 每個 j 的分數 = bestI + values[j] - j，更新答案；再用 values[j] + j 更新 bestI。
 * 跟 121 買賣股票同一招：左邊記最佳，右邊逐一配對。
 *
 * 【標籤】#medium #一次遍歷 #前方最佳值
 */

/**
 * @param {number[]} values
 * @return {number}
 */

var maxScoreSightseeingPair = function (values) {
  let bestI = values[0];
  let maxScore = 0;
  for (let j = 1; j < values.length; j++) {
    let score = values[j] - j + bestI
    if(score > maxScore) maxScore = score
    if((values[j] + j) > bestI) bestI = values[j] + j;
  }
  return maxScore
};
