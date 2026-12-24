/**
 * 【題目】
 * 給一個字串陣列，把互為 anagram（字母組成相同、只是順序不同）的字串分到同一組。
 * 組的順序與組內順序不限。
 *
 * 【測資】
 * strs = ["eat", "tea", "tan", "ate", "nat", "bat"]
 *      → [["eat", "tea", "ate"], ["tan", "nat"], ["bat"]]
 * strs = [""]              → [[""]]
 * strs = ["a"]             → [["a"]]
 * strs = ["ab", "ba", "abc"] → [["ab", "ba"], ["abc"]]
 *
 * 【思路】
 * 異位詞排序後會長得一樣，拿「排序後的字串」當 Map 的 key。
 * 每個字串算出 key，丟進對應的陣列。
 * 最後回傳 [...map.values()]。
 *
 * 【標籤】#雜湊表 #Map分組
 */

/**
 * @param {string[]} strs
 * @return {string[][]}
 */

var groupAnagrams = function (strs) {
  let groups = new Map();
  for (str of strs) {
    let key = str.split("").sort().join("");
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key).push(str);
  }
  return [...groups.values()]
};

// var groupAnagrams = function (strs) {
//   let groupOrder = 1;
//   const hashMap = {};
//   let result = [];
//   for (let i = 0; i < strs.length; i++) {
//     const str = strs[i];
//     const key = str.split("").sort().join("");
//     if (!hashMap[key]) {
//       hashMap[key] = groupOrder;
//       groupOrder++;
//     }

//     if (!result[hashMap[key]]) {
//       result[hashMap[key]] = [];
//     }
//     result[hashMap[key]].push(str);
//   }
//   return result;
// };

console.log(groupAnagrams(["eat", "tea", "tan", "ate", "nat", "bat"]));
