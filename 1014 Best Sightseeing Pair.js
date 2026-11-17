/**
 * @param {number[]} values
 * @return {number}
 */

var maxScoreSightseeingPair = function (values) {
  let bestI = values[0];
  let maxScore = 0;
  for (let j = 1; j < values.length; j++) {
    let score = values[j] - j + bestI
    if(score > maxScore) maxScore = score
    if((values[j] + j) > bestI) bestI = values[j] + j;
  }
  return maxScore
};
