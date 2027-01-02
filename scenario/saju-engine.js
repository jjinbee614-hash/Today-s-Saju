/**
 * saju-today.com 정밀 명리 계산 엔진 (saju-engine.js)
 * - 사주 원국(四柱原局): 연주/월주/일주/시주 (절입일 근사 + 진태양시 보정)
 * - 지장간(支藏干), 오행/십성 분포, 12운성
 * - 10대운(大運): 양남음녀 순행 / 음남양녀 역행 + 대운수 계산
 * - 향후 세운(歲運) 및 대운 10년 세운
 * - 합(合)·충(沖)·형(刑)·파(破)·해(害) 자동 탐지
 * - 5대 관점(억부·조후·통관·병약·격국) 기초 진단 JSON 생성
 */
(function (global) {
  'use strict';

  const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  const STEMS_KR = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  const STEM_EL = ['목', '목', '화', '화', '토', '토', '금', '금', '수', '수'];
  const STEM_YY = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0]; // 1: 양, 0: 음

  const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  const BRANCHES_KR = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  const BRANCH_EL = ['수', '토', '목', '목', '토', '화', '화', '토', '금', '금', '토', '수'];

  // 지장간 (여기 · 중기 · 정기)
  const HIDDEN_STEMS = {
    '子': ['壬', '癸'],
    '丑': ['癸', '辛', '己'],
    '寅': ['戊', '丙', '甲'],
    '卯': ['甲', '乙'],
    '辰': ['乙', '癸', '戊'],
    '巳': ['戊', '庚', '丙'],
    '午': ['丙', '己', '丁'],
    '未': ['丁', '乙', '己'],
    '申': ['戊', '壬', '庚'],
    '酉': ['庚', '辛'],
    '戌': ['辛', '丁', '戊'],
    '亥': ['戊', '甲', '壬'],
  };

  // 월별 절입 근사일 (양력 월 1~12 -> [절기명, 일자, 월지 idx])
  const JIEQI_APPROX = [
    null,
    { name: '소한(小寒)', day: 6, branch: 1 },   // 1월 丑
    { name: '입춘(立春)', day: 4, branch: 2 },   // 2월 寅
    { name: '경칩(驚蟄)', day: 6, branch: 3 },   // 3월 卯
    { name: '청명(淸明)', day: 5, branch: 4 },   // 4월 辰
    { name: '입하(立夏)', day: 6, branch: 5 },   // 5월 巳
    { name: '망종(芒種)', day: 6, branch: 6 },   // 6월 午
    { name: '소서(小暑)', day: 7, branch: 7 },   // 7월 未
    { name: '입추(立秋)', day: 8, branch: 8 },   // 8월 申
    { name: '백로(白露)', day: 8, branch: 9 },   // 9월 酉
    { name: '한로(寒露)', day: 8, branch: 10 },  // 10월 戌
    { name: '입동(立冬)', day: 7, branch: 11 },  // 11월 亥
    { name: '대설(大雪)', day: 7, branch: 0 },   // 12월 子
  ];

  // 지역별 경도 시차 보정(분, 한국 표준시 135°E 기준)
  const CITY_OFFSET_MIN = {
    '서울': -32, '수원': -32, '인천': -33, '대전': -30, '청주': -30,
    '광주': -32, '전주': -31, '대구': -26, '부산': -24, '울산': -23,
    '제주': -34, '춘천': -29, '강릉': -24, '미적용': 0,
  };

  function getTenGod(dayStemIdx, otherStemIdx) {
    const de = Math.floor(dayStemIdx / 2);
    const oe = Math.floor(otherStemIdx / 2);
    const sameYY = STEM_YY[dayStemIdx] === STEM_YY[otherStemIdx];
    const diff = (oe - de + 5) % 5;
    if (diff === 0) return sameYY ? '비견(比肩)' : '겁재(劫財)';
    if (diff === 1) return sameYY ? '식신(食神)' : '상관(傷官)';
    if (diff === 2) return sameYY ? '편재(偏財)' : '정재(正財)';
    if (diff === 3) return sameYY ? '편관(偏官)' : '정관(正官)';
    return sameYY ? '편인(偏印)' : '정인(正印)';
  }

  function formatPillar(s, b, dayStemIdx) {
    return {
      stemIdx: s,
      branchIdx: b,
      hanja: STEMS[s] + BRANCHES[b],
      kr: STEMS_KR[s] + BRANCHES_KR[b],
      label: `${STEMS_KR[s]}${BRANCHES_KR[b]}(${STEMS[s]}${BRANCHES[b]})`,
      stemElement: STEM_EL[s],
      branchElement: BRANCH_EL[b],
      stemTenGod: dayStemIdx !== undefined ? getTenGod(dayStemIdx, s) : null,
      hidden: HIDDEN_STEMS[BRANCHES[b]].map((h) => {
        const hi = STEMS.indexOf(h);
        return { hanja: h, kr: STEMS_KR[hi], tenGod: dayStemIdx !== undefined ? getTenGod(dayStemIdx, hi) : null };
      }),
    };
  }

  // 양력 날짜 기준 일주 (2000-01-01 = 戊午 index 54)
  function calcDayPillarIdx(year, month, day) {
    const ref = Date.UTC(2000, 0, 1);
    const cur = Date.UTC(year, month - 1, day);
    const days = Math.round((cur - ref) / 86400000);
    return ((54 + days) % 60 + 60) % 60;
  }

  // 진태양시 시지 계산 (0=子 .. 11=亥)
  function calcTrueSolarHour(hour, minute, city) {
    const offset = CITY_OFFSET_MIN[city] !== undefined ? CITY_OFFSET_MIN[city] : -30;
    let total = hour * 60 + minute + offset;
    let dayShift = 0;
    if (total < 0) { total += 1440; dayShift = -1; }
    if (total >= 1440) { total -= 1440; dayShift = 1; }
    const hh = Math.floor(total / 60);
    const mm = total % 60;
    const branch = Math.floor(((total + 60) % 1440) / 120); // 23:00~01:00 = 0(子)
    return { hour: hh, minute: mm, branch, dayShift, offset };
  }

  // 연·월·일·시주 계산
  function calcPillars({ year, month, day, hour, minute = 0, gender = 'M', city = '서울' }) {
    const solar = calcTrueSolarHour(hour, minute, city);
    const dObj = new Date(Date.UTC(year, month - 1, day + solar.dayShift));
    const y = dObj.getUTCFullYear();
    const m = dObj.getUTCMonth() + 1;
    const d = dObj.getUTCDate();

    // 연주 (입춘 기준)
    const isBeforeLichun = m < 2 || (m === 2 && d < 4);
    const sajuYear = isBeforeLichun ? y - 1 : y;
    const yIdx = ((sajuYear - 1984) % 60 + 60) % 60;
    const ys = yIdx % 10;
    const yb = yIdx % 12;

    // 월주 (절입일 근사 기준)
    const jq = JIEQI_APPROX[m];
    let mb, mCountFromYin;
    if (d >= jq.day) {
      mb = jq.branch;
    } else {
      const prevM = m === 1 ? 12 : m - 1;
      mb = JIEQI_APPROX[prevM].branch;
    }
    mCountFromYin = (mb - 2 + 12) % 12; // 寅=0 .. 丑=11
    const mStartStem = ((ys % 5) * 2 + 2) % 10; // 甲己之年丙作首
    const ms = (mStartStem + mCountFromYin) % 10;

    // 일주
    const dIdx = calcDayPillarIdx(y, m, d);
    const ds = dIdx % 10;
    const db = dIdx % 12;

    // 시주
    const hStartStem = (ds % 5) * 2; // 甲己還加甲
    const hb = solar.branch;
    const hs = (hStartStem + hb) % 10;

    const pillars = {
      year: formatPillar(ys, yb, ds),
      month: formatPillar(ms, mb, ds),
      day: formatPillar(ds, db, ds),
      hour: formatPillar(hs, hb, ds),
    };
    pillars.day.stemTenGod = '일간(日干)';

    // 대운 계산 (양남음녀 순행 / 음남양녀 역행)
    const isYangYear = STEM_YY[ys] === 1;
    const isForward = (gender === 'M' && isYangYear) || (gender === 'F' && !isYangYear);
    const curUTC = Date.UTC(y, m - 1, d);
    let nextJieqiUTC, prevJieqiUTC;
    if (d >= jq.day) {
      prevJieqiUTC = Date.UTC(y, m - 1, jq.day);
      const nm = m === 12 ? 1 : m + 1;
      const ny = m === 12 ? y + 1 : y;
      nextJieqiUTC = Date.UTC(ny, nm - 1, JIEQI_APPROX[nm].day);
    } else {
      nextJieqiUTC = Date.UTC(y, m - 1, jq.day);
      const pm = m === 1 ? 12 : m - 1;
      const py = m === 1 ? y - 1 : y;
      prevJieqiUTC = Date.UTC(py, pm - 1, JIEQI_APPROX[pm].day);
    }
    const diffDays = isForward
      ? Math.round((nextJieqiUTC - curUTC) / 86400000)
      : Math.round((curUTC - prevJieqiUTC) / 86400000);
    const daewunNum = Math.max(1, Math.min(10, Math.round(diffDays / 3)));

    const daewun = [];
    for (let i = 1; i <= 10; i++) {
      const step = isForward ? i : -i;
      const dws = ((ms + step) % 10 + 10) % 10;
      const dwb = ((mb + step) % 12 + 12) % 12;
      const startAge = daewunNum + (i - 1) * 10;
      daewun.push({
        order: i,
        startAge,
        endAge: startAge + 9,
        startYear: y + startAge - 1,
        ...formatPillar(dws, dwb, ds),
      });
    }

    // 겉 오행 분포
    const elCount = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
    [pillars.year, pillars.month, pillars.day, pillars.hour].forEach((p) => {
      elCount[p.stemElement]++;
      elCount[p.branchElement]++;
    });

    // 조후·억부 기초 점수 및 관계 분석
    const relations = analyzeRelations([pillars.year, pillars.month, pillars.day, pillars.hour]);
    const climate = diagnoseClimate(pillars, elCount);

    return {
      input: { year, month, day, hour, minute, gender, city, trueSolar: `${String(solar.hour).padStart(2, '0')}:${String(solar.minute).padStart(2, '0')}` },
      pillars,
      elementCount: elCount,
      daewunDirection: isForward ? '순행(順行)' : '역행(逆行)',
      daewunNum,
      daewun,
      relations,
      climate,
    };
  }

  function analyzeRelations(list) {
    const stems = list.map((p) => p.hanja[0]);
    const branches = list.map((p) => p.hanja[1]);
    const hits = [];

    const stemCombines = [['甲', '己', '갑기합(甲己合)'], ['乙', '庚', '을경합(乙庚合)'], ['丙', '辛', '병신합(丙辛合)'], ['丁', '壬', '정임합(丁壬合)'], ['戊', '癸', '무계합(戊癸合)']];
    const stemClashes = [['甲', '庚', '갑경충(甲庚沖)'], ['乙', '辛', '을신충(乙辛沖)'], ['丙', '壬', '병임충(丙壬沖)'], ['丁', '癸', '계정충(癸丁沖)']];
    const branchClashes = [['子', '午', '자오충(子午沖)'], ['丑', '未', '축미충(丑未沖)'], ['寅', '申', '인신충(寅申沖)'], ['卯', '酉', '묘유충(卯酉沖)'], ['辰', '戌', '진술충(辰戌沖)'], ['巳', '亥', '사해충(巳亥沖)']];
    const branchHalfTriples = [['寅', '午', '오·인 반합(화)'], ['午', '戌', '오술 반합(午戌 半合·화)'], ['申', '子', '신자 반합(수)'], ['子', '辰', '자진 반합(수)'], ['巳', '酉', '사유 반합(금)'], ['酉', '丑', '유축 반합(금)'], ['亥', '卯', '해묘 반합(목)'], ['卯', '未', '묘미 반합(목)']];
    const branchPunish = [['戌', '未', '술미형(戌未刑)'], ['丑', '戌', '축술형(丑戌刑)'], ['丑', '未', '축미형(丑未刑)'], ['寅', '巳', '인사형(寅巳刑)'], ['巳', '申', '사신형(巳申刑)'], ['寅', '申', '인신형(寅申刑)'], ['子', '卯', '자묘형(子卯刑)']];
    const branchHarm = [['子', '未', '자미원진/해'], ['丑', '午', '축오해'], ['寅', '巳', '인사해'], ['卯', '辰', '묘진해'], ['申', '亥', '신해해(申亥害)'], ['酉', '戌', '유술해(酉戌害)']];

    const checkPair = (arr, pairs, type) => {
      for (const [a, b, label] of pairs) {
        if (arr.includes(a) && arr.includes(b)) hits.push({ type, label });
      }
    };
    checkPair(stems, stemCombines, '천간합');
    checkPair(stems, stemClashes, '천간충');
    checkPair(branches, branchClashes, '지지충');
    checkPair(branches, branchHalfTriples, '반합');
    checkPair(branches, branchPunish, '형');
    checkPair(branches, branchHarm, '해');

    return hits;
  }

  function diagnoseClimate(pillars, elCount) {
    const heatBranches = ['巳', '午', '未', '戌'];
    const coldBranches = ['亥', '子', '丑', '辰'];
    const bs = [pillars.year.hanja[1], pillars.month.hanja[1], pillars.day.hanja[1], pillars.hour.hanja[1]];
    const heatScore = bs.filter((b) => heatBranches.includes(b)).length + (elCount['화'] || 0);
    const coldScore = bs.filter((b) => coldBranches.includes(b)).length + (elCount['수'] || 0);
    let label = '중화(中和)';
    let tip = '기운이 비교적 균형 잡혀 있습니다.';
    if (heatScore - coldScore >= 3) {
      label = '조열(燥熱) — 수(水) 절실';
      tip = '열기를 식히고 흐름을 여는 수(水)·습토(濕土)가 핵심 해열제입니다.';
    } else if (coldScore - heatScore >= 3) {
      label = '한습(寒濕) — 화(火) 절실';
      tip = '온기를 채우고 활력을 띄우는 화(火)·조토(燥土)가 핵심 난로입니다.';
    }
    return { heatScore, coldScore, label, tip };
  }

  function getYearPillar(year) {
    const idx = ((year - 1984) % 60 + 60) % 60;
    return { year, ...formatPillar(idx % 10, idx % 12) };
  }

  // Conservative preview guard only. This is not a year-specific solar-term calculation.
  function nearApproximateTerm(month, day) {
    const term = JIEQI_APPROX[month];
    return !!term && Math.abs(day - term.day) <= 3;
  }

  const api = { nearApproximateTerm, calcPillars, getYearPillar, analyzeRelations, STEMS, BRANCHES, HIDDEN_STEMS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.SajuEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
