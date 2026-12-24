/**
 * 【題目】
 * 解碼字串。規則為 k[內容]，代表中括號裡的內容重複 k 次；可以巢狀，k 可能是多位數。
 *
 * 【測資】
 * s = "3[a]2[bc]"        → "aaabcbc"
 * s = "3[a2[c]]"         → "accaccacc"     （巢狀）
 * s = "2[abc]3[cd]ef"    → "abcabccdcdef"
 * s = "10[a]"            → "aaaaaaaaaa"    （多位數）
 * s = "abc"              → "abc"
 *
 * 【思路】
 * 遞迴版：一層括號 = 一次 decode() 呼叫，用共用的 index i 往前讀。
 * 讀到數字累積 count；讀到 [ 就遞迴解內層，回來後把結果 repeat(count) 接上。
 * 讀到 ] 代表這層結束，回傳這層組好的字串。
 * 用呼叫堆疊取代手動的 stack。
 *
 * 【標籤】#medium #堆疊 #遞迴 #巢狀括號
 */

var decodeString = function (s) {
  let i = 0;

  const decode = () => {
    let str = "";
    let count = "";

    while (i < s.length) {
      const char = s[i];

      if (char >= "0" && char <= "9") {
        count += char;
        i++;
      } else if (char === "[") {
        i++; // 跳過 [
        const inner = decode(); // 解內層，回來時 i 已經在 ] 後面
        str += inner.repeat(Number(count));
        count = "";
      } else if (char === "]") {
        i++; // 跳過 ]
        return str; // 這層結束，回到外層
      } else {
        str += char;
        i++;
      }
    }

    return str; // 字串讀完，最外層結束
  };

  return decode();
};
