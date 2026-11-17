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
