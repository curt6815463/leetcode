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
