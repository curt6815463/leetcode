/**
 * 【題目】
 * 給一個整數陣列 nums 和整數 k，回傳「總和剛好等於 k」的 subarray 有幾個。
 * subarray 是陣列中連續且非空的一段；nums 裡的數字可能是負數或 0。
 *
 * 【測資】
 * nums = [1, 1, 1], k = 2      → 2   （[1,1] 出現在兩個位置，各算一次）
 * nums = [1, 2, 3], k = 3      → 2   （[1,2] 和 [3]）
 * nums = [1, -1, 0], k = 0     → 3   （[1,-1]、[0]、[1,-1,0]）
 * nums = [0, 0, 0], k = 0      → 6   （長度 1 有 3 個、長度 2 有 2 個、長度 3 有 1 個）
 * nums = [1], k = 0            → 0   （subarray 不能是空的）
 * nums = [3, -1, 2, 1, -2], k = 2
 * nums = [3, 2, 4, 5, 3], k = 2
 *
 * 【思路】
 * 前綴和 + Map 計數。
 * 子陣列 (j, i] 的和 = prefix[i] - prefix[j]，要等於 k，就是找之前出現過幾次 prefix[i] - k。
 * 掃的時候用 Map 記每個前綴和出現的次數；Map 先放 {0: 1}，代表從頭開始的子陣列。
 * 先查 prefix - k 的次數加進答案，再把目前的 prefix 記進 Map。
 *
 * 【標籤】#前綴和 #Map計數
 */
/**
 * @param {number[]} nums
 * @param {number} k
 * @return {number}
 */
var subarraySum = function (nums, k) {
  let hashMap = new Map();
  hashMap.set(0, 1)

  let prefixSum = 0;
  let count = 0;
  for (let i = 0; i < nums.length; i++) {
    prefixSum += nums[i];
    const target = prefixSum - k;

    const targetCount = hashMap.get(target);
    if (targetCount) {
      count += targetCount;
    }

    const prefixSumCount = hashMap.get(prefixSum);
    if(!prefixSumCount) {
      hashMap.set(prefixSum, 1);
    } else{
      hashMap.set(prefixSum, prefixSumCount + 1);
    }
  }
  return count;
};
