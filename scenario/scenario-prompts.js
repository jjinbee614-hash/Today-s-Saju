/**
 * saju-today.com 「90년 인생 시나리오북」 15챕터 × 5대 관점 프롬프트 빌더
 * - 프롤로그(무료) + 1~15챕터(개별 1콜 생성 & 캐싱)
 * - 한국어(한자) 병기 기본 + '쉽게 읽기' 모드 지원
 */
(function (global) {
  'use strict';

  const CHAPTERS = [
    { id: 0, part: '프롤로그', free: true, title: '다섯 도사의 첫인상 & 내 인생 기후 한줄평', promptFocus: '원국을 한 편의 영화 오프닝처럼 요약하고, 억부·조후·통관·병약·격국 다섯 도사의 첫인상 한 줄씩과 90년 인생 기후(건기/오아시스/전환기)를 짧고 강렬하게 정리한다.' },
    { id: 1, part: '1부 · 타고난 캐릭터', free: false, title: '어떤 팔자를 타고 났는가', promptFocus: '다섯 도사가 명식을 보자마자 느끼는 생각과 감정, 그리고 만약 이 사람이 내 손주라면 들려주고 싶은 말을 비유와 스토리텔링으로 상세히 풀이한다.' },
    { id: 2, part: '3부 · 절벽과 오아시스', free: false, title: '90년 중 가장 고단한 시절', promptFocus: '90세까지 산다고 가정했을 때 가장 고단한 대운·시기 1순위와 2순위를 짚고, 5대 관점에서 사주적 이유를 상세히 설명한다.' },
    { id: 3, part: '1부 · 타고난 캐릭터', free: false, title: '2020년대 한국에서의 감정과 습관', promptFocus: '2020년대 한국 사회의 특수성(실시간 비교, 고물가, AI/자동화, N잡 등)을 반영해 가장 자주 느끼는 감정 TOP 5와 반복하는 행동·습관 TOP 5를 5대 관점으로 분석한다.' },
    { id: 4, part: '2부 · 두 가지 결말', free: false, title: '사주팔자대로 산다면 (기본값 시나리오)', promptFocus: '의식적 개운 없이 원국과 대운의 관성 그대로 살 때 펼쳐지는 인생 타임라인(제1막~제7막)과 5대 관점별 기본값 엔딩 시나리오를 소설처럼 풀어낸다.' },
    { id: 5, part: '2부 · 두 가지 결말', free: false, title: '성찰하고 성장한다면 (최적화 엔딩)', promptFocus: '끊임없이 자신을 돌아보고 성장하는 선택을 했을 때 결국 도달하는 내면·관계·재물·사회적 정점을 5대 관점으로 묘사한다.' },
    { id: 6, part: '3부 · 절벽과 오아시스', free: false, title: '삶이 평안하다고 느끼는 시기', promptFocus: '인생에서 가장 숨통이 트이고 평안한 대운 1·2순위, 그 명리학적 이유(합·조후·통관·병약), 그리고 일상 속 작은 평안 주기(계절·시간대)를 정리한다.' },
    { id: 7, part: '4부 · 지금과 다음 10년', free: false, title: '가까운 미래 5년의 굵직한 사건들', promptFocus: '현재 시점 기준 향후 5년(예: 2027~2031년) 동안 커리어·재정·가정·문서·건강에서 일어날 굵직한 사건들을 해별·5관점별로 짚는다.' },
    { id: 8, part: '4부 · 지금과 다음 10년', free: false, title: '새 대운 10년 해별 신호등 & 필수 한 가지', promptFocus: '다가오는 새 대운의 10개 세운을 한 해씩 🟢능동/🟡변동/🟠방어/🔴최고방어 신호등으로 구분하고, 해마다 "이것 하나만은 꼭 챙겨라" 핵심 한 가지를 제시한다.' },
    { id: 9, part: '3부 · 절벽과 오아시스', free: false, title: '인생이 나락갈 때와 방아쇠', promptFocus: '진짜 크게 무너질 수 있는 위험 좌표(대운/세운) TOP 3와 잘못된 선택(방아쇠), 그리고 절대 잊지 말아야 할 나락 방지 5계명을 냉정하게 짚는다.' },
    { id: 10, part: '5부 · 에필로그 & 치트키', free: false, title: '이 사주에 대한 종합 성적표', promptFocus: '5대 관점별 별점(강점/약점/총평)과 영역별(재물·직업·대인·가정·건강) 종합 평가를 객관적으로 내린다.' },
    { id: 11, part: '4부 · 지금과 다음 10년', free: false, title: '작년 결산과 올해 상세 전망', promptFocus: '직전 연도(2026 병오년)의 결산 평가와 올해(2027 정미년)의 5관점 상세 전망 및 계절별(봄/여름/가을/겨울) 실전 전략을 정리한다.' },
    { id: 12, part: '1부 · 타고난 캐릭터', free: false, title: '한줄평과 용·희·기·구신 활용법', promptFocus: '공식 한줄평과 용신(用神)·희신(喜神)·기신(忌神)·구신(仇神)의 명리학적 근거(5관점 교차검증) 및 실생활·색상·공간·사람·돈 활용법을 안내한다.' },
    { id: 13, part: '4부 · 지금과 다음 10년', free: false, title: '힘이 되는 합과 극·형·파·충 타파법', promptFocus: '원국과 맞물리는 황금 합(챙길 것), 함정 합(조심할 것), 그리고 극·충·형·파·해 각각 어떤 일이 생기고 어떻게 타파(解沖)하는지 상세히 설명한다.' },
    { id: 14, part: '5부 · 에필로그 & 치트키', free: false, title: '묻지 않았지만 꼭 알아야 할 비밀 5편', promptFocus: '시주(말년·결과물), 화법, 돈의 진짜 원천, 지루함을 견디는 힘, 남의 기준 졸업 등 질문에 없었지만 꼭 전해야 할 5대 관점 통찰을 담는다.' },
    { id: 15, part: '5부 · 에필로그 & 치트키', free: false, title: '오늘부터 실천하는 5분 개운 리추얼', promptFocus: '미신적 부적이 아니라 5대 관점에 근거해 아침·낮·밤·주간·월간·계절별로 매일 반복할 수 있는 현실적 개운 리추얼과 최종 축복 인사를 제시한다.' },
  ];

  function buildScenarioPrompt(sajuData, chapterId, options = {}) {
    const ch = CHAPTERS.find((c) => c.id === Number(chapterId)) || CHAPTERS[0];
    const easyMode = !!options.easyMode;
    const userContext = options.userContext ? `\n[사용자 현재 상황]\n${options.userContext}` : '';
    const p = sajuData.pillars;

    const systemRule = easyMode
      ? '명리 용어는 최대한 일상어로 풀고 한자는 핵심 용어만 괄호 안에 가볍게 남긴다. 사주를 처음 보는 2030 독자도 소설처럼 술술 읽히게 쓴다.'
      : '모든 명리 핵심 용어는 반드시 한국어(한자) 형태(예: 억부(抑扶), 편관(偏官), 병신합(丙辛合))로 표기하고, 전문성과 스토리텔링을 동시에 살린다.';

    return `당신은 정통 명리학의 다섯 관점 — 억부(抑扶), 조후(調候), 통관(通關), 병약(病藥), 격국(格局) — 에 각각 통달한 다섯 명의 도사다.
아래 계산된 사주 데이터를 절대 임의로 바꾸지 말고 그대로 근거 삼아, 「90년 인생 시나리오북」의 ${ch.id === 0 ? '프롤로그' : `${ch.id}장`}을 작성하라.

[사주 원국 데이터]
- 생년월일시: ${sajuData.input.year}-${sajuData.input.month}-${sajuData.input.day} ${sajuData.input.hour}:${String(sajuData.input.minute).padStart(2, '0')} (${sajuData.input.city}, 진태양시 ${sajuData.input.trueSolar}) / 성별: ${sajuData.input.gender === 'M' ? '남자' : '여자'}
- 연주: ${p.year.label} | 천간 ${p.year.stemTenGod} | 지장간: ${p.year.hidden.map((h) => h.kr + '(' + h.hanja + ')').join(', ')}
- 월주: ${p.month.label} | 천간 ${p.month.stemTenGod} | 지장간: ${p.month.hidden.map((h) => h.kr + '(' + h.hanja + ')').join(', ')}
- 일주: ${p.day.label} | 일간(日干) | 지장간: ${p.day.hidden.map((h) => h.kr + '(' + h.hanja + ')').join(', ')}
- 시주: ${p.hour.label} | 천간 ${p.hour.stemTenGod} | 지장간: ${p.hour.hidden.map((h) => h.kr + '(' + h.hanja + ')').join(', ')}
- 겉 오행 분포: 목${sajuData.elementCount['목']} 화${sajuData.elementCount['화']} 토${sajuData.elementCount['토']} 금${sajuData.elementCount['금']} 수${sajuData.elementCount['수']}
- 기후 진단: ${sajuData.climate.label} (열기:${sajuData.climate.heatScore} / 냉기:${sajuData.climate.coldScore})
- 원국 내 합·충·형·해: ${sajuData.relations.map((r) => r.label).join(', ') || '특이 없음'}
- 대운(${sajuData.daewunDirection}, ${sajuData.daewunNum}대운): ${sajuData.daewun.slice(0, 8).map((d) => `${d.startAge}~${d.endAge}세(${d.startYear}~) ${d.label}`).join(' → ')}
${userContext}

[이번 챕터]
- 제목: ${ch.title}
- 작성 초점: ${ch.promptFocus}

[작성 원칙]
1. ${systemRule}
2. 객관적이고 전문적인 입장을 견지하되, 적절한 비유와 스토리텔링으로 몰입감 있게 작성한다.
3. 공포 조장이나 맹신적 단정은 피하고, "어떤 구조와 선택이 맞물릴 때 그런 결과가 나오는가"를 논리적으로 설명한다.
4. 출력은 반드시 아래 섹션 구조를 지킨다:
   - 오프닝 비유 요약 (3~5문장)
   - 【억부(抑扶) 도사】 ...
   - 【조후(調候) 도사】 ...
   - 【통관(通關) 도사】 ...
   - 【병약(病藥) 도사】 ...
   - 【격국(格局) 도사】 ...
   - 【핵심 정리 & 실천 한 줄】
5. 프롤로그는 공백 포함 약 900~1,200자, 정식 챕터(1~15장)는 공백 포함 약 3,500~5,500자 분량으로 밀도 높게 작성한다.`;
  }

  const api = { CHAPTERS, buildScenarioPrompt };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.ScenarioPrompts = api;
})(typeof window !== 'undefined' ? window : globalThis);
