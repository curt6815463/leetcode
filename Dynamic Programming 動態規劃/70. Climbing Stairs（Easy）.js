/**
 * 【題目】
 * 爬一段有 n 階的樓梯，每次可以爬 1 階或 2 階，回傳爬到頂端總共有幾種不同的爬法。
 * （1 <= n <= 45）
 *
 * 【測資】
 * n = 2     → 2            （1+1、2）
 * n = 3     → 3            （1+1+1、1+2、2+1）
 * n = 1     → 1
 * n = 5     → 8
 * n = 45    → 1836311903   （n 的上限）
 *
 * 【思路】
 * 到第 n 階 = 從 n-1 跨一步 + 從 n-2 跨兩步，所以 f(n) = f(n-1) + f(n-2)（費氏數列）。
 * 只需要前兩個值，用 prevPrev、prev 兩個變數往前滾，O(1) 空間。
 * f(1) = 1、f(2) = 2。
 *
 * 【標籤】#動態規劃 #一維dp #滾動變數
 */

// 1 -> 1
// 2 -> 2
// 3 -> 3
// 4 -> 5
/**
 * @param {number} n
 * @return {number}
 */

var climbStairs = (n) => {
  if (n === 1) return 1;
  if (n === 2) return 2;

  let prevPrev = 1
  let prev = 2
  for(let i = 3; i <= n; i++) {
    let temp = prev
    prev = prev + prevPrev
    prevPrev = temp;
  }
  return prev
}

// var climbStairs = function (n) {
//   if (n === 1) return 1;
//   if (n === 2) return 2;

//   let map = new Map();
//   map.set(1, 1);
//   map.set(2, 2);

//   const recursive = (n) => {
//     if (n === 1) return 1;
//     if (n === 2) return 2;
//     let step1 = map.get(n - 1);
//     if (!step1) {
//       step1 = recursive(n - 1);
//       map.set(n - 1, step1);
//     }
//     let step2 = map.get(n - 2);
//     if (!step2) {
//       step2 = recursive(n - 2);
//       map.set(n - 2, step2);
//     }

//     return step1 + step2;
//   };
//   return recursive(n);
// };

// console.log(climbStairs(2));
console.log(climbStairs(3));
console.log(climbStairs(4));
console.log(climbStairs(5));
