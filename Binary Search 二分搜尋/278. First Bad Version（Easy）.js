/**
 * 【題目】
 * 版本 1 ~ n 中，從某一版開始之後全部都是壞的。
 * 用 isBadVersion(version) 找出第一個壞掉的版本，並盡量減少呼叫次數。
 *
 * 【測資】
 * n = 5,  第一個壞版本 = 4    → 4
 * n = 1,  第一個壞版本 = 1    → 1
 * n = 10, 第一個壞版本 = 1    → 1   （全部都是壞的）
 * n = 10, 第一個壞版本 = 10   → 10  （只有最後一版是壞的）
 *
 * 【思路】
 * 找左邊界的二分：找第一個 isBadVersion 為 true 的版本。
 * middle 是壞的 → 答案在左邊或就是它，right = middle - 1；好的 → left = middle + 1。
 * 結束時 left 就是第一個壞版本。
 *
 * 【標籤】#二分搜尋 #找左邊界
 */

/**
 * Definition for isBadVersion()
 *
 * @param {integer} version number
 * @return {boolean} whether the version is bad
 * isBadVersion = function(version) {
 *     ...
 * };
 */

/**
 * @param {function} isBadVersion()
 * @return {function}
 */

var solution = function (isBadVersion) {
  /**
   * @param {integer} n Total versions
   * @return {integer} The first bad version
   */
  return function (n) {
    let left = 1;
    let right = n;

    while (right >= left) {
      const middle = Math.floor((left + right) / 2);
      if(isBadVersion(middle)) {
        right = middle - 1
      } else{
        left = middle + 1
      }
    }
    return left
  };
};
