/**
 * 【題目】
 * 給不同面額的硬幣 coins 和目標金額 amount，每種硬幣數量無限。
 * 回傳湊出 amount 所需的最少硬幣數；湊不出來就回傳 -1。
 *
 * 【測資】
 * coins = [1, 2, 5],       amount = 11    → 3    （5 + 5 + 1）
 * coins = [2],             amount = 3     → -1   （湊不出奇數）
 * coins = [1],             amount = 0     → 0    （金額 0 不用任何硬幣）
 * coins = [1, 3, 4],       amount = 6     → 2    （3 + 3）
 * coins = [2, 5, 10, 1],   amount = 27    → 4    （10 + 10 + 5 + 2）
 *
 * 【思路】
 * dp[i] = 湊出金額 i 最少要幾枚硬幣。
 * 對每個金額 i，試每種硬幣：從 dp[i - coin] 再加一枚，取最小。
 * 湊不出來的金額沒有值；最後 dp[amount] 沒有值就回 -1。
 * （常見寫法：dp 填 Infinity，dp[0] = 0。）
 *
 * 【標籤】#動態規劃 #一維dp
 */

/**
 * @param {number[]} coins
 * @param {number} amount
 * @return {number}
 */
var coinChange = function (coins, amount) {
  if(amount === 0) return 0
  let dp = new Map()
  coins.forEach((coin) => {
    dp.set(coin, 1)
  })

  for(let i = 1; i <= amount; i++){
    if(dp.get(i)) continue
    let candidates = []
    for(let j = 0; j < coins.length; j++){
      let prevIndex = i - coins[j]
      if(!dp.get(prevIndex)) continue
      candidates.push(dp.get(prevIndex));
    }
    if(candidates.length > 0) {
      dp.set(i, Math.min(...candidates) + 1);
    }
  }

  return dp.get(amount) ? dp.get(amount) : -1;
};

