/**
 * 【題目】
 * 判斷字串是否為回文：只看英文字母和數字，忽略大小寫與其他符號，正著讀和反著讀要一樣。
 *
 * 【測資】
 * s = "A man, a plan, a canal: Panama"    → true
 * s = "race a car"                        → false
 * s = " "                                 → true   （沒有任何字母數字）
 * s = "0P"                                → false
 *
 * 【思路】
 * 左右指針往中間走。
 * 遇到不是字母數字的就跳過（left++ 或 right--，continue）。
 * 兩邊都是合法字元時轉小寫比較，不同就 false。
 *
 * 【標籤】#easy #雙指針 #左右指針
 */

/**
 * @param {string} s
 * @return {boolean}
 */

var isLegal = (char) => /[a-zA-Z0-9]/.test(char);
var isPalindrome = function (s) {
  let left = 0;
  let right = s.length - 1;

  while (left < right) {
    if (!isLegal(s[left])) {
      left++;
      continue;
    }
    if (!isLegal(s[right])) {
      right--;
      continue;
    }

    if (s[left].toLowerCase() !== s[right].toLowerCase()) {
      return false;
    }

    left++;
    right--;
  }
  return true;
};
