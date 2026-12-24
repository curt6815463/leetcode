/**
 * 【題目】
 * 給兩個已經由小到大排序的 linked list：list1 和 list2，把它們合併成一條同樣由小到大排序的 list，
 * 回傳合併後的頭節點。新的 list 要由原本兩條 list 的節點接起來，不是複製新的節點。
 *
 * 【測資】
 * list1 = [1,2,4], list2 = [1,3,4]    → [1,1,2,3,4,4]
 * list1 = [],      list2 = []         → []
 * list1 = [],      list2 = [0]        → [0]
 * list1 = [1,2,3], list2 = [4,5]      → [1,2,3,4,5]   （list1 全部比 list2 小）
 * list1 = [5],     list2 = [1,2,4]    → [1,2,4,5]     （5 排在最後）
 * （linked list 以陣列表示，由 head 依序往後）
 *
 * 【思路】
 * dummy 節點 + current 指針，像拉拉鍊。
 * 每次比較 list1、list2 的頭，小的接到 current 後面，那條往前走一格。
 * 其中一條走完，就把另一條剩下的直接接上。
 * 回傳 dummy.next。
 *
 * 【標籤】#鏈結串列 #dummy節點
 */

/**
 * Definition for singly-linked list.
 * function ListNode(val, next) {
 *     this.val = (val===undefined ? 0 : val)
 *     this.next = (next===undefined ? null : next)
 * }
 */
/**
 * @param {ListNode} list1
 * @param {ListNode} list2
 * @return {ListNode}
 */



var mergeTwoLists = function (list1, list2) {
  let dummy = new ListNode(0);
  let current = dummy;

  while (list1 || list2) {
    if (!list1) {
      current.next = list2;
      current = list2
      list2 = list2.next;
      continue;
    }
    if (!list2) {
      current.next = list1;
      current = list1;
      list1 = list1.next;
      continue;
    }
    if (list1.val < list2.val) {
      current.next = list1;
      current = list1;
      list1 = list1.next;
    } else {
      current.next = list2;
      current = list2;
      list2 = list2.next;
    }
  }
  return dummy.next
};
function ListNode(val, next) {
  this.val = val === undefined ? 0 : val;
  this.next = next === undefined ? null : next;
}

// const test = mergeTwoLists(
//   new ListNode(1, new ListNode(2, new ListNode(4))),
//   new ListNode(1, new ListNode(3, new ListNode(4))),
// );
const test2 = mergeTwoLists(
  new ListNode(-9, new ListNode(3)),
  new ListNode(5, new ListNode(7)),
);
// console.dir(test2, { depth: null });
// var mergeTwoLists = function (list1, list2) {
//   if (!list1 && !list2) return null;
//   let list1Current = list1;
//   let list2Current = list2;
//   let result;
//   let currentResult;
//   if (list1Current && list2Current) {
//     if (list1Current.val < list2Current.val) {
//       result = list1Current;
//       list1Current = list1Current.next;
//     } else {
//       result = list2Current;
//       list2Current = list2Current.next;
//     }
//   } else {
//     return list1Current || list2Current;
//   }
//   currentResult = result;

//   while (list1Current || list2Current) {
//     if (!list1Current) {
//       currentResult.next = list2Current;
//       currentResult = list2Current;
//       list2Current = list2Current.next;
//       continue;
//     }
//     if (!list2Current) {
//       currentResult.next = list1Current;
//       currentResult = list1Current;
//       list1Current = list1Current.next;
//       continue;
//     }
//     if (list1Current.val < list2Current.val) {
//       currentResult.next = list1Current;
//       currentResult = list1Current;
//       list1Current = list1Current.next;
//     } else {
//       currentResult.next = list2Current;
//       currentResult = list2Current;
//       list2Current = list2Current.next;
//     }
//   }
//   return result;
// };

// var mergeTwoLists = function (list1, list2) {
//   let list1Current = list1;
//   let list2Current = list2;
//   let result = null;
//   let currentResult = null;
//   while (list1Current || list2Current) {
//     if (!list1Current) {
//       if (!result) {
//         result = list2Current;
//         currentResult = list2Current;
//       }
//       currentResult.next = list2Current;
//       list2Current = list2Current.next;
//       continue;
//     }

//     if (!list2Current) {
//       if (!result) {
//         result = list1Current;
//         currentResult = list2Current;
//       }
//       currentResult = list1Current;
//       list1Current = list1Current.next;
//       continue;
//     }

//     if (list1Current.val > list2Current.val) {
//       if (!result) {
//         result = list1Current;
//         currentResult = list1Current;
//       }
//       currentResult.next = list1Current;
//       list1Current = list1Current.next;
//       currentResult = list1Current;
//       continue;
//     }

//     if (list1Current.val < list2Current.val) {
//       if (!result) {
//         result = list2Current;
//         currentResult = list2Current;
//       }
//       currentResult.next = list2Current;
//       list2Current = list2Current.next;
//       currentResult = list2Current;
//       continue;
//     }
//   }
//   return result;
// };
