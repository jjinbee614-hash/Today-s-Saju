const stems = '갑을병정무기경신임계';
const branches = '자축인묘진사오미신유술해';
const cycle = Array.from({length:60}, (_, i) => stems[i % 10] + branches[i % 12]);
const dayMs = 86400000;

function approximateStart(distance) {
  const age = ms => Math.max(1, Math.round(ms / (3 * dayMs)));
  return age(distance - 120000) === age(distance + 120000) ? age(distance) : null;
}

export function autoChart({birth, date, solarBirthDate, terms}, convention = '') {
  const birthYear = Number(solarBirthDate.slice(0, 4));
  const currentYear = Number(date.slice(0, 4));
  const settings = ['한국 기준', birth.dayBoundary === 'zi23' ? '23시 자시 경계' : '자정 경계', ...(birth.notices || []),
    '세운은 표시 연도의 입춘부터 다음 입춘 전까지입니다. 나이는 그해 생일에 도달하는 만 나이입니다.'];
  const annual = [];
  for (let y = birthYear; y < currentYear + 20; y++) {
    annual.push([y, cycle[(y - 4) % 60], y - birthYear].join(' '));
  }
  const chart = {source:'오늘의 사주 로컬 만세력', asOf:date, hourStatus:birth.hour ? '확정' : '모름', annual:annual.join('\n')};
  for (const key of ['year','month','day','hour']) chart[key] = birth[key]?.hangul || '';
  function finish(message) {
    chart.settings = [...settings, message].join(' · ');
    return chart;
  }
  if (!birth.time || !birth.year || !birth.month) return finish('대운 시작은 출생 시각과 출생 연주·월주가 확정될 때 계산합니다.');
  const stamp = Date.parse(birth.solarDate + 'T' + birth.time + 'Z');
  const year = Number(birth.solarDate.slice(0, 4));
  const instants = [year-1,year,year+1].flatMap(y => terms[y] || []).map(([, time]) => Date.parse(time + 'Z')).sort((a,b) => a-b);
  const monthIndex = cycle.indexOf(chart.month);
  function candidate(step) {
    const term = step === 1 ? instants.find(t => t > stamp) : instants.findLast(t => t < stamp);
    if (term === undefined) return null;
    const start = approximateStart(Math.abs(stamp - term));
    if (start === null) return null;
    const name = i => cycle[(monthIndex + step * i + 60) % 60];
    return {start, first:name(1), rows:Array.from({length:10}, (_, i) => (start+10*i)+'-'+(start+10*i+9)+' '+name(i+1)).join('\n')};
  }
  const maleStep = birth.year.hs % 2 === 0 ? 1 : -1;
  if (!['male','female'].includes(convention)) {
    const describe = step => {const c=candidate(step);return (step===1?'순행':'역행')+(c?' 약 '+c.start+'세부터 '+c.first:' 시작 미확정');};
    return finish('대운 기준 선택 전입니다. 남성 기준은 '+describe(maleStep)+', 여성 기준은 '+describe(-maleStep)+'입니다.');
  }
  const step = convention === 'male' ? maleStep : -maleStep;
  const c = candidate(step);
  if (!c) return finish('해당 방향의 인접 절입 자료 또는 시작 나이의 정밀도가 부족해 대운 시작을 확정하지 않았습니다.');
  Object.assign(chart,{direction:step===1?'순행':'역행',startAge:String(c.start),luck:c.rows});
  return finish('대운은 연간 음양과 선택 기준으로 방향을 정하고 인접 절입까지 3일을 1년으로 환산합니다. 시작 나이는 반올림한 근삿값(최소 1세)이며, 교체 연도에는 두 흐름이 걸칠 수 있습니다.');
}
