(function (root) {
  const names = ['쥐','소','호랑이','토끼','용','뱀','말','양','원숭이','닭','개','돼지'];
  const harmony = [1,0,11,10,9,8,7,6,5,4,3,2];
  const scores = { '육합': 5, '같은 삼합 그룹': 4, '같은 지지': 3, '별도 관계 없음': 2, '육충': 0 };

  function rankZodiac(targetDate, dayPillar) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(targetDate) || !Number.isInteger(dayPillar?.eb) ||
        dayPillar.eb < 0 || dayPillar.eb >= names.length) throw new RangeError('유효한 날짜와 일진이 필요해요.');
    const dayBranch = dayPillar.eb;
    const entries = names.map((name, index) => {
      let reason = '별도 관계 없음';
      if (harmony[index] === dayBranch) reason = '육합';
      else if (Math.abs(index - dayBranch) === 6) reason = '육충';
      else if (index === dayBranch) reason = '같은 지지';
      else if (index % 4 === dayBranch % 4) reason = '같은 삼합 그룹';
      return { index, name, score: scores[reason], reason };
    }).sort((a, b) => b.score - a.score || a.index - b.index);
    for (const entry of entries) {
      entry.rank = entries.findIndex(other => other.score === entry.score) + 1;
      entry.tieSize = entries.filter(other => other.score === entry.score).length;
      entry.tied = entry.tieSize > 1;
    }
    return {
      targetDate, timezone: 'Asia/Seoul', ruleVersion: 'daily-zodiac-v1', dayPillar: dayPillar.hangul,
      criteria: {
        basis: '오늘 일진의 지지와 12띠 각각의 지지 관계를 비교해요.',
        scores, tiePolicy: '같은 점수는 공동 순위이며, 공동 순위 안에서는 자축인묘 순서로 모두 보여줘요.',
      },
      entries,
    };
  }

  if (typeof module === 'object' && module.exports) module.exports = rankZodiac;
  else root.rankSajuZodiac = rankZodiac;
})(globalThis);
