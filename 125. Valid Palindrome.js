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
