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
