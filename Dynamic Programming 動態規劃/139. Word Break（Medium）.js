/**
 * 【題目】
 * 給一個字串 s 和一個字典 wordDict，判斷 s 能不能被切成一個或多個字典裡的單字（用空格分開後每段都在字典裡）。
 * 字典裡的單字可以重複使用，字典裡的單字彼此不重複。
 *
 * 【測資】
 * s = "leetcode",      wordDict = ["leet", "code"]                       → true    （"leet" + "code"）
 * s = "applepenapple", wordDict = ["apple", "pen"]                       → true    （"apple" 用了兩次）
 * s = "catsandog",     wordDict = ["cats", "dog", "sand", "and", "cat"]  → false   （怎麼切都會剩下 "og" 或其他不在字典的片段）
 * s = "aaaaaaa",       wordDict = ["aaaa", "aaa"]                        → true    （"aaa" + "aaaa"）
 * s = "a",             wordDict = ["b"]                                  → false
 *
 * 【標籤】#medium #動態規劃 #一維dp
 */

/**
 * @param {string} s
 * @param {string[]} wordDict
 * @return {boolean}
 */
var wordBreak = function (s, wordDict) {
  let dp = new Array(s.length + 1).fill(false);
  dp[0] = true;

  for (let i = 1; i <= s.length; i++) {
    let chars = s.slice(0, i);
    for (let word of wordDict) {
      if (chars.endsWith(word) && dp[i - word.length]) {
        dp[i] = true;
        break;
      }
    }
  }
  return dp[s.length];
};
