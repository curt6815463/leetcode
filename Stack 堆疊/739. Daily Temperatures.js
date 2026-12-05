/**
 * 【題目】
 * 給每天的氣溫，對每一天算出「要再等幾天才會遇到更高的氣溫」。
 * 之後都沒有更高的氣溫則填 0。
 *
 * 【測資】
 * temperatures = [73, 74, 75, 71, 69, 72, 76, 73]    → [1, 1, 4, 2, 1, 1, 0, 0]
 * temperatures = [30, 40, 50, 60]                    → [1, 1, 1, 0]
 * temperatures = [30, 60, 90]                        → [1, 1, 0]
 * temperatures = [90, 80, 70]                        → [0, 0, 0]
 *
 * 【標籤】#medium #堆疊 #單調堆疊
 */

/**
 * @param {number[]} temperatures
 * @return {number[]}
 */
var dailyTemperatures = function (temperatures) {
  const stack = [];
  const result = new Array(temperatures.length).fill(0);

  for(let i = 0; i < temperatures.length; i++) {

    let stackTop = stack.length - 1
    while(stackTop >= 0 && temperatures[stack[stackTop]] < temperatures[i]){
      const index = stack.pop()
      result[index] = i - index;
      stackTop = stack.length - 1
    }

    stack.push(i)
  }
  return result
};
