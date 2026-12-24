/**
 * 【題目】
 * 給一個未排序的整數陣列 nums，找出「數字連續」的最長序列長度（例如 1,2,3,4）。
 * 元素在陣列中不需要相鄰，重複的數字只算一次。要求時間複雜度 O(n)。
 *
 * 【測資】
 * nums = [100, 4, 200, 1, 3, 2]            → 4   （1,2,3,4）
 * nums = [0, 3, 7, 2, 5, 8, 4, 6, 0, 1]    → 9
 * nums = [1, 2, 0, 1]                      → 3   （重複的 1 只算一次）
 * nums = []                                → 0
 *
 * 【思路】
 * 全部丟進 Set，查詢 O(1)。
 * 只從「序列的起點」開始數：num - 1 不在 Set 裡才是起點，不然跳過。
 * 從起點一直往上 num+1、num+2… 數長度，更新 max。
 * 每個數最多被數一次，總共 O(n)。
 *
 * 【標籤】#雜湊表 #Set
 */

/**
 * @param {number[]} nums
 * @return {number}
 */

var longestConsecutive = function (nums) {
  const hashMap = new Set(nums);
  let max = 0;
  for (let num of hashMap) {
    let prev = num - 1;
    if (hashMap.has(prev)) {
      continue;
    }
    let current = num + 1
    let count = 1
    while(hashMap.has(current)){
      count++
      current++
    }
    if(count > max) max = count
  }
  return max
};
console.log(longestConsecutive([
  0, 3, 7, 2, 5, 8, 4, 6, 0, 1
]))

console.log(longestConsecutive([100, 4, 200, 1, 3, 2]))
