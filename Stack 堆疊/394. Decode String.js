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
