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
