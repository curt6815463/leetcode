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
 * 遇到 [：把目前的字串和次數推進 stack，清空重來。
 * 遇到 ]：pop 出外層字串和次數，currentStr = 外層字串 + currentStr.repeat(次數)。
 * 巢狀括號自然由 stack 一層層處理。
 *
 * 【標籤】#medium #堆疊 #雙堆疊 #巢狀括號
 */

/**
 * @param {string} s
 * @return {string}
 */

// 3[a]2[bc]
var isNumber = (char) => /[0-9]/.test(char);
var isAlpha = (char) => /[a-zA-Z]/.test(char);

var decodeString = function (strs) {
  let currentStr = "";
  let currentCount = "";
  const countStack = [];
  const strsStacks = [];
  for (let i = 0; i < strs.length; i++) {
    const char = strs[i];

    if (isNumber(char)) {
      currentCount += char;
    }

    if (isAlpha(char)) {
      currentStr += char;
    }

    if(char === '[') {
      strsStacks.push(currentStr);
      currentStr = "";
      countStack.push(currentCount)
      currentCount = ""
    }

    if(char === ']') {
      const count = Number(countStack.pop());
      const prevStr = strsStacks.pop();
      currentStr = prevStr + currentStr.repeat(count);
    }
  }
  return currentStr;
};
