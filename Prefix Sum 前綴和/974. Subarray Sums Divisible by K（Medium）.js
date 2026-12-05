/**
 * 【題目】
 * 給一個整數陣列 nums 和整數 k，回傳「總和可以被 k 整除」的非空 subarray 有幾個。
 * subarray 是陣列中連續的一段。nums 可能有負數，k >= 2。
 *
 * 【測資】
 * nums = [4, 5, 0, -2, -3, 1], k = 5    → 7
 * nums = [5], k = 9                     → 0
 * nums = [5], k = 5                     → 1
 * nums = [0, 0, 0], k = 3               → 6   （總和為 0 也算被整除，6 個 subarray 全中）
 * nums = [-1, 2, 9], k = 2              → 2   （[2] 和 [-1, 2, 9]）
 *
 * 【標籤】#前綴和 #Map計數
 */

/**
 * @param {number[]} nums
 * @param {number} k
 * @return {number}
 */


var subarraysDivByK = function (nums, k) {
  let prefix = 0
  let count = 0
  let hashMap = new Map()
  hashMap.set(0, 1)

  for(let j = 0; j < nums.length; j++) {
    prefix = prefix + nums[j]
    
    const mod = prefix % k;
    const currentCount = hashMap.get(mod);
    if (currentCount) {
      count = count + currentCount;
    }

    if (!currentCount){
      hashMap.set(mod, 1);
    } else{
      hashMap.set(mod, currentCount + 1);
    }
  }
  return count
};

// [0,1,4]
/**
 {
  0: 1
  1: 1
  5: 1
  }
 */

// (y - x) / 5 = z ... 0
// y - x = 5z
// y - 5z = x
// z (1 ~ Infinite)
// x 
