/**
 * 【題目】
 * 給一個合法的算式字串 s，只包含數字、'+'、'-'、'('、')' 和空白，回傳計算結果。
 * '-' 可以當負號用（例如 "-1"、"-(2+3)"），'+' 不會當正號用。不能使用 eval() 之類的內建求值函式。
 * 數字可能是多位數，計算過程和結果都在 32-bit 整數範圍內。
 *
 * 【測資】
 * s = "1 + 1"                  → 2
 * s = " 2-1 + 2 "              → 3
 * s = "(1+(4+5+2)-3)+(6+8)"    → 23
 * s = "-(2+3)"                 → -5   （開頭的 '-' 是負號，作用在整個括號上）
 * s = "1-(     -2)"            → 3    （1 - (-2)）
 * s = "10 - (12 - 3)"          → 1    （多位數，10 - 9）
 *
 * 【思路】
 * 只有 + - 和括號，所以維護 sum（目前的總和）、sign（下一個數字的正負）、num（正在讀的數字）。
 * 遇到 + / -：把 num * sign 加進 sum，更新 sign，num 歸 0。
 * 遇到 (：把目前的 { sum, sign } 推進 stack，在括號裡從 0 重新算。
 * 遇到 )：算完括號內的 sum，pop 出外層，sum = 外層 sum + 括號結果 × 外層 sign。
 * 最後回傳 sum + num * sign。
 *
 * 【標籤】#hard #堆疊 #巢狀括號
 */

/**
 * @param {string} s
 * @return {number}
 */
var calculate = function (s) {
  let num = 0;
  let sign = 1;
  let sum = 0;
  let stack = []
  for (let char of s) {
    if (char === " ") continue;
    if (char === "+") {
      sum = sum + num * sign;
      sign = 1;
      num = 0;
      continue;
    }
    if (char === "-") {
      sum = sum + num * sign;
      sign = -1;
      num = 0;
      continue;
    }

    if(char === '(') {
      stack.push({ sum, sign })
      num = 0
      sum = 0
      sign = 1
      continue
    }

    if(char === ')') {
      let prev = stack.pop()
      sum = sum + num * sign
      sum = prev.sum + sum * prev.sign
      num = 0
      sign = 1
      continue
    }

    num = num * 10 + Number(char);
  }
  return sum + num * sign;
};
