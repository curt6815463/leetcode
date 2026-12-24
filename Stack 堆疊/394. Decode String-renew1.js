/**
 * 【題目】
 * 解碼字串。規則為 k[內容]，代表中括號裡的內容重複 k 次；可以巢狀，k 可能是多位數。
 *
 * 【測資】
 * s = "3[a]2[bc]"        → "aaabcbc"
 * s = "3[a2[c]]"         → "accaccacc"     （巢狀）
 * s = "2[abc]3[cd]ef"    → "abcabccdcdef"
 * s = "10[a]"            → "aaaaaaaaaa"    （多位數）
 * s = "abc"              → "abc"
 *
 * 【思路】
 * 兩個 stack：一個存數字（重複次數），一個存「進括號前已經組好的字串」。
 * 讀數字累積到 currentCount，讀字母累積到 currentStr。
 * 遇到 [：把 currentCount、currentStr 推進 stack，兩個都清空，開始組括號裡的字串。
 * 遇到 ]：pop 出次數和外層字串，currentStr = 外層字串 + currentStr.repeat(次數)。
 *
 * 【標籤】#medium #堆疊 #雙堆疊 #巢狀括號
 */

/**
 * @param {string} s
 * @return {string}
 */

// 3[a2[c]]

var isNumber = (char) => /[0-9]/.test(char);
var isAlpha = (char) => /[a-zA-Z]/.test(char);

var decodeString = function (strs) {
  let currentCount = "";
  let currentStr = "";
  const countStack = [];
  const strsStack = [];
  for (let i = 0; i < strs.length; i++) {
    if (isNumber(strs[i])) {
      currentCount += strs[i];
    }
    if (isAlpha(strs[i])) {
      currentStr += strs[i];
    }

    if(strs[i] === '[') {
      countStack.push(currentCount)
      strsStack.push(currentStr);
      currentCount = ""
      currentStr = ""
    }

    if(strs[i] === ']') {
      const count = Number(countStack.pop())
      const str = strsStack.pop()
      currentStr = str + currentStr.repeat(count)
    }
  }
  return currentStr;
};
