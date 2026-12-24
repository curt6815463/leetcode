/**
 * 【題目】
 * 給一個總金額 amount 和一組面額不重複的硬幣 coins，回傳「剛好湊出 amount」的組合有幾種。
 * 每種硬幣可以無限次使用；只看用了哪些硬幣，順序不同算同一種。湊不出來回傳 0。
 *
 * 【測資】
 * amount = 5,  coins = [1, 2, 5]    → 4   （5、2+2+1、2+1+1+1、1+1+1+1+1）
 * amount = 3,  coins = [2]          → 0   （只有 2 湊不出 3）
 * amount = 10, coins = [10]         → 1
 * amount = 4,  coins = [3, 1]       → 2   （3+1、1+1+1+1；3+1 和 1+3 算同一種）
 * amount = 0,  coins = [7]          → 1   （什麼都不拿也算一種）
 *
 * 【思路】
 * 完全背包求組合數：dp[i] = 湊出金額 i 的組合數，dp[0] = 1。
 * 硬幣放外層迴圈、金額放內層：dp[i] += dp[i - coin]。
 * 硬幣在外層，同一組硬幣只會依固定順序被算一次，所以算的是「組合」不是「排列」。
 * （金額放外層會變成排列數，是 377 Combination Sum IV。）
 *
 * 【標籤】#medium #動態規劃 #一維dp
 */

/**
 * @param {number} amount
 * @param {number[]} coins
 * @return {number}
 */
// 先建立一個 dp[coins.length - 1] 紀錄前次
// coins loop 外層
// amount loop 內層
// 每個 coin 階段計算當前的 amount 組合數
// 邏輯是 amount - coin（等於我最後一個一定用那個 coin ） 加上
// dp[amount] (也就是“之前”最後一筆不用 coin 的時候，我有幾種)
var change = function (amount, coins) {
  let dp = new Array(amount + 1).fill(0);
  dp[0] = 1;

  for (let coin of coins) {
    for (let i = 1; i <= amount; i++) {
      if (i - coin < 0) continue;
      dp[i] = dp[i] + dp[i - coin];
    }
  }
  return dp[amount]
};
// review
// 1. i 可以改 coin 這樣就不用 continue
