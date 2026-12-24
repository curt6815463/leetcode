/**
 * 【題目】
 * prices[i] 是第 i 天的股價，只能買一次、賣一次（必須先買後賣），求最大獲利。
 * 無法獲利則回傳 0。
 *
 * 【測資】
 * prices = [7, 1, 5, 3, 6, 4]    → 5   （1 買進、6 賣出）
 * prices = [7, 6, 4, 3, 1]       → 0   （一路下跌）
 * prices = [1, 2]                → 1
 * prices = [5]                   → 0
 *
 * 【思路】
 * 掃一遍，維護「到目前為止的最低價」。
 * 每天都假設今天賣：今天價格 - 最低價，跟 maxProfit 比。
 * 買一定在賣之前，所以只要看左邊的最低點。
 *
 * 【標籤】#一次遍歷 #前方最佳值
 */

/**
 * @param {number[]} prices
 * @return {number}
 */
var maxProfit = function (prices) {
  if(!prices || prices.length === 0) return 0
  let maxProfit = 0;
  let minPrice = prices[0];
  for(let i = 0; i < prices.length; i++){
    if(prices[i] < minPrice) {
      minPrice = prices[i]
    }

    if((prices[i] - minPrice) > maxProfit){
      maxProfit = prices[i] - minPrice;
    }
  }
  return maxProfit
};

