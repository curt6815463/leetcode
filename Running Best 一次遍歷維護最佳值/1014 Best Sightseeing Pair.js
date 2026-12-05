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
