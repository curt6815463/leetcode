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
