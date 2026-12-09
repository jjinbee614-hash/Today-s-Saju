export const cities = {서울:126.98,부산:129.08,인천:126.71,대구:128.60,광주:126.85,대전:127.38,울산:129.31,세종:127.29,수원:127.03,춘천:127.73,강릉:128.88,청주:127.49,전주:127.15,목포:126.39,창원:128.68,제주:126.53};
export function cityClock(birth,city){
 if(!birth.time||!Object.hasOwn(cities,city))return '';
 const ms=Date.parse(birth.solarDate+'T'+birth.time+'Z');
 const d=new Date(ms), y=d.getUTCFullYear(),start=Date.UTC(y,0,1);
 const days=(Date.UTC(y+1,0,1)-start)/86400000;
 const g=2*Math.PI*((ms-start)/86400000-0.5)/days;
 const eq=229.18*(0.000075+0.001868*Math.cos(g)-0.032077*Math.sin(g)-0.014615*Math.cos(2*g)-0.040849*Math.sin(2*g));
 const local=new Date(ms+Math.round(eq+4*(cities[city]-135))*60000);
 return local.toISOString().slice(0,16).replace('T',' ');
}

const stems='갑을병정무기경신임계';
const han='甲乙丙丁戊己庚辛壬癸';
const branches='자축인묘진사오미신유술해';
const elements='목화토금수';
const hidden=['癸','己癸辛','甲丙戊','乙','戊乙癸','丙戊庚','丁己','己丁乙','庚壬戊','辛','戊辛丁','壬甲'];
const names=['내 선택과 동료','표현과 결과물','생활을 꾸리는 힘','책임과 평가','배움과 뒷받침'];
const seasons=['한겨울','늦겨울','초봄','한봄','늦봄','초여름','한여름','늦여름','초가을','한가을','늦가을','초겨울'];
const group=(day,stem)=>(Math.floor(stem/2)-Math.floor(day/2)+5)%5;
const main=p=>han.indexOf(hidden[p.eb][0]);
const glyph=i=>stems[i]+'('+han[i]+')';
const character=[
 '남의 속도에 끌려가기보다 내 판단으로 고른 일에 오래 힘을 씁니다. 다만 의견이 갈릴 때 선택의 문제를 자존심 대결로 바꾸면, 가까운 사람도 경쟁자처럼 느껴질 수 있어요.',
 '생각을 말하거나 직접 만들어 보면서 답을 찾는 쪽입니다. 새 방법은 빨리 떠오르지만, 듣는 사람이 아직 질문을 끝내지 않았는데 답부터 내놓기 쉽습니다.',
 '막연한 이야기도 당장 할 수 있는 일로 바꾸는 힘이 있습니다. 주변 사람이 편해지는 만큼 내 손은 더 바빠져요. 도와주기 시작한 일이 어느새 당연한 내 일이 되는 순간이 약점입니다.',
 '어수선할수록 누가 무엇을 해야 할지 빨리 알아봅니다. 기대에 부응하는 데 익숙해지면 내 마음이 바뀐 뒤에도 이미 한 약속을 혼자 끝까지 끌고 가기 쉬워요.',
 '바로 끼어들기보다 한 걸음 물러나 사정을 읽습니다. 상황을 이해한 뒤에는 설명이 깊지만, 확실해질 때까지 말을 아끼면 주변에서는 동의한 것으로 받아들일 수 있어요.'
];
const love=[
 '자기 삶이 분명한 사람에게 끌립니다. 둘 다 자기 방식이 있을 때 의견 차이를 애정의 크기로 받아들이지 않는 사람이 오래 편합니다.',
 '함께 웃고 이야기를 이어갈 수 있는 상대에게 마음이 열립니다. 상대가 위로를 바랄 때 재미있는 해법을 내놓으면, 좋은 뜻이 가볍게 들릴 수 있어요.',
 '말보다 행동으로 챙기는 편으로 읽습니다. 데리러 가고 일정을 맞춰 주는 동안에는 다정해 보이지만, 내가 힘든 날 먼저 알아봐 주지 않으면 서운함이 커질 수 있어요. 잘 맞는 사람은 고마워하는 데서 그치지 않고 다음번 수고를 먼저 나누는 사람입니다.',
 '약속을 지키고 태도가 한결같은 사람에게 믿음이 갑니다. 가까워진 뒤에도 서로의 실수에 점수를 매기면 관계가 평가처럼 느껴질 수 있어요.',
 '내 말을 끊지 않고 들어주는 사람 앞에서 긴장이 풀립니다. 혼자 생각을 정리하는 시간이 길어질 때, 말하지 않은 기대까지 상대가 알아주길 바라면 둘 사이에 거리가 생겨요.'
];
const work=[
 '동료와 나란히 일하되 각자가 판단할 몫이 분명한 곳에서 실력이 드러납니다. 성과를 한 사람에게만 돌리는 팀에서는 협력보다 비교에 힘을 쓰기 쉬워요.',
 '생각을 시험하고 결과를 직접 보여줄 수 있는 일이 어울립니다. 낡은 방식을 고칠 권한까지 있어야 아이디어가 경력으로 남아요.',
 '사람이 원하는 것과 실제로 가능한 것을 연결하는 자리에 강점이 있습니다. 일이 늘었는데 필요한 사람과 시간이 그대로라면 성과보다 소진이 앞설 수 있어요.',
 '문제가 생겼을 때 기준을 세우고 끝까지 책임지는 자리에서 신뢰를 얻습니다. 일을 맡기는 사람과 결정을 내리는 사람이 늘 따로라면, 유능할수록 뒷수습만 더 많이 맡을 수 있어요.',
 '흩어진 정보를 익혀 다른 사람도 쓸 수 있게 정리하는 일에 힘이 실립니다. 배울 기회가 많아도 내 판단을 시험할 자리가 없다면 준비만 길어질 수 있어요.'
];
// Each column is a relationship to the day stem; each row is a life stage.
const stages=[
 ['놀이와 공부에서 친구와 다른 내 취향을 발견하는 때예요.','그림이나 이야기처럼 배운 것을 내 방식으로 보여주는 때예요.','준비물을 챙기거나 모둠에서 맡은 일을 해내며 자신감을 얻는 때예요.','선생님과 집의 기대 사이에서 실수해도 다시 해보는 경험이 중요한 때예요.','혼자 막혔던 것을 차분히 알려주는 어른에게 배우는 때예요.'],
 ['또래의 선택과 내 선택이 처음 크게 갈릴 수 있어요.','전공·동아리·첫 일터에서 내 생각을 내놓고 반응을 보는 때예요.','스스로 생활을 꾸리면서 시간과 돈을 어디에 쓸지 정하는 때예요.','시험이나 첫 조직의 평가 속에서 어느 기준을 내 것으로 삼을지 배우는 때예요.','좋은 스승이나 새 공부를 만나 진로의 선택지가 넓어질 수 있어요.'],
 ['팀이나 가족의 기대와 별개로 내 이름으로 결정할 일이 늘 수 있어요.','그동안 익힌 솜씨를 결과물로 보여주거나 가까운 사람에게 내 뜻을 밝히는 때예요.','일과 집을 오래 유지하려면 내 시간과 자원을 어디까지 나눌지 분명해져야 하는 때예요.','공적으로 맡는 자리와 가까운 사람에게 쓰는 시간 사이에 우선순위가 생겨요.','경험을 다시 배우고 정리하면서 내 전문성이나 생활 방식을 다질 때예요.'],
 ['오래 맞춰 온 사람들 사이에서도 내 생활 속도를 다시 고르는 때예요.','쌓은 경험을 글이나 가르침으로 나누는 데 즐거움을 찾을 수 있어요.','생활의 기반을 돌보면서 가족과 도움을 주고받는 방식을 조율하는 때예요.','오래 맡아 온 역할 가운데 무엇을 이어가고 무엇을 다른 사람에게 맡길지 살피는 때예요.','새 관심사를 배우거나 경험을 들려줄 상대를 만나는 일이 생활에 활력을 줄 수 있어요.']
];
function scene(age,g){return stages[age<18?0:age<28?1:age<60?2:3][g];}
const tone={
 비견:'남들이 고른 길을 따라갈 때보다 스스로 고른 일을 끝까지 해볼 때 자신감이 붙습니다.',
 겁재:'혼자라면 만나지 못할 기회가 또래나 동료를 통해 열립니다. 작은 비교가 경쟁심으로 번지는 순간도 이 관계에서 생겨요.',
 식신:'매번 새로 시작하기보다 한 가지를 반복해 익힐수록 실력이 눈에 보입니다.',
 상관:'당연하다고 여겼던 방식에 질문을 던지게 됩니다. 의견을 말할 수 있는 곳에서는 재치가 되고, 말할 틈이 없는 곳에서는 답답함이 됩니다.',
 편재:'익숙한 울타리 밖에서 사람이나 제안이 들어올 수 있어요. 반가운 제안을 모두 받아들이면 내 시간이 먼저 모자랍니다.',
 정재:'이미 나눈 약속을 꾸준히 지키며 기반을 다지는 흐름입니다. 계속 내줄 수 있는 시간인지가 오래가는 관계를 가릅니다.',
 편관:'예상 밖의 요구를 받아 빠르게 판단하는 힘을 시험하는 때입니다. 급할수록 모든 일을 혼자 떠안기 쉬워요.',
 정관:'누가 무엇을 맡을지 공식적으로 정해질 때 신뢰가 힘을 발휘합니다. 잘하는 일을 계속 맡는 것과 발언권까지 얻는 것은 다를 수 있어요.',
 편인:'다른 사람이 지나친 한 가지에 깊이 빠져들 수 있어요. 혼자 익힌 것을 실제로 써볼 상대가 생길 때 발견이 더 선명해집니다.',
 정인:'경험 있는 사람에게 배우거나 체계적으로 다시 익히면서 막혔던 부분이 풀리는 흐름입니다.'
};
// Read each known pillar relative to the day stem. The month describes the setting;
// a visible stem in another role can change how that setting plays out.
function readPattern(birth, pillars, roots, role, intimacy, tenGod) {
 const day = birth.day.hs;
 const positions = [[birth.year,'연주'],[birth.month,'월주'],[birth.hour,'시주']];
 const at = kind => positions.filter(([p]) => p && group(day,p.hs) === kind);
 const describe = entries => entries.map(([p,label]) => label+' '+p.hangul+'의 '+glyph(p.hs)).join(', ');
 const topic = entries => {
  const last = entries.at(-1)[0].hs;
  return describe(entries) + ('갑을병정경신임'.includes(stems[last]) ? '은' : '는');
 };
 const peer = at(0), money = at(2), office = at(3), teacher = at(4);
 const setting = birth.month ? '태어난 달 '+birth.month.hangul+'에서 가장 두드러지는 주제는 ‘'+names[role]+'’입니다.' : '태어난 달이 확정되지 않아 확인된 기둥만 읽었습니다.';
 const rootText = roots.length ? '나를 나타내는 '+glyph(day)+'에 해당하는 오행이 '+roots.map(p=>p.hangul).join('·')+' 안에도 있습니다.' : '확인된 지지 안에는 나와 같은 오행이 보이지 않습니다.';
 const source = money.length ? describe(money)+'에서 '+[...new Set(money.map(([p])=>tenGod(day,p.hs).name))].join('·')+'를 읽습니다.' :
  pillars.some(p=>[...hidden[p.eb]].some(h=>group(day,han.indexOf(h))===2)) ? '재물을 뜻하는 글자가 겉보다 지지 안쪽에 자리합니다.' : '확인된 기둥에서 재물을 직접 뜻하는 글자는 찾기 어렵습니다.';
 if (role===3 && teacher.length && !roots.length) {
  return {
   personality:'낯선 자리에서는 모르는 걸 잘 물어보면서도, 막상 일이 벅차면 그 말은 늦게 꺼내기 쉽습니다. '+setting+' '+topic(teacher)+' 배우고 도움받는 힘을 뜻합니다. '+rootText+' 누군가 곁에서 같이 생각해 줄 때 비로소 그동안 혼자 얼마나 무리했는지 알아차리는 모습이에요.',
   money:source+' '+(money.length?'정해진 몫이 있어도 부탁을 어디까지 들어주느냐에 따라 손에 남는 돈이 달라지는 모습입니다.':'돈을 모으는 방식은 맡은 일과 배울 기회를 함께 살펴 읽습니다.')+' 예를 들면 단골이 늘어도 매번 추가 작업을 같은 값에 해 주면, 늘어나는 건 재산보다 일하는 시간입니다. 태어난 달에 두드러진 책임감이 돈을 받는 자리에서도 작용한다고 읽은 거예요.',
   work:'누군가의 설명을 듣고 막혔던 일을 스스로 풀어낼 때 실력이 드러나는 쪽입니다. '+topic(teacher)+' 배움과 전수를 뜻하고, 태어난 달은 평가와 책임을 강조합니다. 같은 실수라도 이유를 짚어 주는 선배 밑에서는 다음번에 혼자 판단할 경험이 남지만, 뒷수습만 넘기는 상사 밑에서는 경력이 쌓여도 질문할 기회부터 줄어들 수 있어요.',
  };
 }
 if (peer.length && money.length && roots.length) {
  return {
   personality:'여럿이 함께할 때도 내 판단을 쉽게 접지 않는 쪽입니다. '+rootText+' '+topic(peer)+' 나와 나란히 서는 동료나 경쟁자를 뜻합니다. 남들이 놓친 점을 먼저 발견하는 데 이 힘을 쓰면 든든하지만, 내 의견이 채택됐는지에 매달리면 일이 잘 끝나도 마음은 개운하지 않을 수 있어요.',
   money:source+' 그 곁에서 '+topic(peer)+' 함께 일하고 몫을 나눌 사람을 뜻합니다. 혼자 마친 일은 얼마를 벌었는지 분명해도, 여럿이 키운 일은 매출이 커지는 것과 내 재산이 느는 것이 별개예요. 같은 팀에서 계속 일감을 따 오는데도 내 몫은 그대로인 장면으로 읽을 수 있습니다.',
   work:setting+' '+topic(peer)+' 동료 사이에서 자기 실력을 겨루는 힘입니다. '+(office.length?topic(office)+' 조직의 공식적인 평가를 뜻해요. 아이디어를 냈을 때 최종 결정까지 맡아 본 경험이 경력에 남는다고 읽습니다. ':'같은 오행의 뿌리도 있어 자기 판단을 밀고 갈 힘이 보입니다. ')+'그래서 여러 안을 놓고 어느 쪽이 나은지 직접 판단하는 자리에서 강점이 보입니다. 다만 함께 만든 성과를 두고 매번 누가 옳았는지부터 가리면, 다음번에는 사람들이 덜 완성된 아이디어를 당신 앞에 꺼내기 어려워져요.',
  };
 }
 const settingGroup = role ?? intimacy;
 // Prefer a second theme supported in more than one known position.
 const support = names.map((_,kind) => at(kind).length * 2 +
  pillars.filter(p => group(day,main(p)) === kind).length);
 const alternatives = [intimacy,0,1,2,3,4].filter(kind => kind !== settingGroup && support[kind]);
 const partner = alternatives.sort((a,b) => support[b]-support[a])[0] ?? settingGroup;
 const lens = [ '동료와 나란히 설 때 내 선택이 더 또렷해집니다.', '생각을 밖에 내놓고 반응을 볼 때 내 판단이 또렷해집니다.', '누군가에게 실제로 필요한 일을 맡으면 막연하던 생각이 구체적으로 바뀝니다.', '누가 어떤 기준으로 평가하는지 분명할 때 힘을 쓰기 쉽습니다.', '이유를 듣고 내 것으로 익힐 시간이 있을 때 판단이 깊어집니다.' ];
 const partnerEvidence = at(partner).length ? describe(at(partner))+'에서 ‘'+names[partner]+'’의 성격을 함께 읽습니다.' : '확인된 지지 '+pillars.filter(p=>group(day,main(p))===partner).map(p=>p.hangul).join('·')+'에서도 ‘'+names[partner]+'’의 성격을 읽습니다.';
 const moneyScenes = ['함께 벌 때는 일감이 늘어나는 속도와 내 몫이 커지는 속도가 다를 수 있습니다.', '혼자 익힌 솜씨를 누군가 다시 찾을 때, 들인 시간이 다음 일의 밑천이 되는 식입니다.', '한번 맺은 거래가 이어질 때 생활의 여유가 붙는 흐름으로 읽어요.', '일이 커졌을 때 보상도 함께 달라지는지가 손에 남는 몫을 가릅니다.', '배운 것을 반복해서 써먹을 자리가 생길 때 들인 시간과 비용이 되돌아오기 쉽습니다.'];
 return {personality:character[settingGroup]+' '+partnerEvidence+' '+lens[partner],money:source+' '+partnerEvidence+' '+moneyScenes[partner],work:work[settingGroup]+' '+setting+' '+partnerEvidence+' '+lens[partner]};
}

const themeWords=['동료와 경쟁','표현과 기술','재물과 거래','선발과 평가','배움과 자격'];
function periodSigns(day,pair){
 return [group(day,stems.indexOf(pair[0])),group(day,main({eb:branches.indexOf(pair[1])}))];
}
// Each sign describes a different way the period's leading stem acts on the natal day stem.
const adultScenes={
 비견:['내 이름으로 이어가는 일','함께 일해 온 사람들 사이에서 내가 독자적으로 맡을 몫이 선명해집니다.'],
 겁재:['공동 성과를 나누는 갈림길','사람을 모아 이룬 성과가 커질수록 누가 결정하고 누가 보상을 받는지가 민감해지는 흐름입니다.'],
 식신:['꾸준히 만든 것이 다시 팔리는 때','한 번 선보인 솜씨를 같은 사람이 다시 찾을 때 일회성 보수가 정기 수입으로 이어지기 쉬워요.'],
 상관:['새 방식에 처음 값이 붙는 때','남들이 불편해하던 방식을 고쳐 보여 주면 그 해결책 자체가 제안이나 의뢰의 계기가 되기 쉬워요.'],
 정재:['오래 이어갈 수입과 내 몫','거래가 오래갈 조건이 갖춰지는 시기예요. 매출이 늘 때 비용과 수고를 빼고도 내 몫이 커지는지가 관건입니다.'],
 편재:['새로운 거래처가 열리는 때','기존 일 밖에서 사람을 만나며 수입원이 넓어질 수 있어요. 여러 제안이 동시에 오면 실제로 소화할 수 있는 양이 변수입니다.'],
 정관:['실적이 공식 평가에 오르는 때','그동안 누가 어떤 일을 해냈는지 가리는 자리에서 이름이 오르기 쉬운 흐름입니다.'],
 편관:['어려운 자리를 맡아 이름을 알리는 때','다들 선뜻 맡지 않는 일을 수습할 때 실력이 눈에 띄기 쉬워요. 다만 빈자리만 메우고 결정권은 받지 못하면 부담이 더 큽니다.'],
 정인:['경험이 공인된 실력이 되는 때','이미 해본 일을 교육·자격·추천으로 인정받을 기회가 두드러집니다.'],
 편인:['특정 문제를 깊이 아는 사람을 찾는 때','남들이 풀지 못한 문제를 놓고 내 의견을 따로 구하는 장면에 가깝습니다. 전문성이 알려져야 그 다음 의뢰도 이어져요.']
};
const laterScenes={
 비견:['내 생활을 내가 정하는 힘','함께해 온 사람과 가까이 지내면서도 하루를 보내는 방식은 스스로 고를 때 편해지기 쉬워요.'],
 겁재:['여럿이 나누는 일과 내 몫','모임이나 가족의 일에 힘을 보태면서, 어디까지 함께 부담할지 정하는 일이 중요해질 수 있어요.'],
 식신:['익숙한 손길을 전하는 기쁨','오랫동안 즐겨 온 일을 곁의 사람에게 직접 보여주는 데서 보람을 얻기 쉬워요.'],
 상관:['내 방식이 다음 사람에게 남는 때','오래 써 온 요령을 말이나 기록으로 풀어 주면 누군가가 자기 방식으로 이어갈 수 있어요.'],
 정재:['오래 유지할 생활의 기반','들어오는 몫과 정기적으로 필요한 몫이 맞아떨어질 때 생활에 여유가 붙는 흐름이에요.'],
 편재:['자원을 나누면서 선택권을 지키는 때','누구와 무엇을 나눌지 정할 일이 생기면 내 생활에 쓸 몫부터 분명해질 때 마음이 편해져요.'],
 정관:['경험 있는 사람으로 예우받는 때','오래 지켜 온 원칙 때문에 주위에서 중요한 결정을 앞두고 의견을 듣고 싶어 할 수 있어요.'],
 편관:['남의 짐을 덜어 주는 일에도 한도가 있는 때','집안이나 모임의 어려운 일을 의논하러 오는 사람이 있을 때, 판단을 도와주는 일과 뒷수습까지 맡는 일의 차이가 커져요.'],
 정인:['내가 겪은 일을 다음 사람에게 들려주는 때','오래 익힌 것을 차분히 설명해 줄 때 경험이 살아납니다. 누군가 같은 시행착오를 피하는 것이 가장 눈에 보이는 결실이에요.'],
 편인:['내 속도에 맞는 관심사를 깊이 누리는 때','여럿과 보조를 맞추는 일보다 오래 마음에 둔 취향을 한 사람과 깊이 나눌 때 만족을 느끼기 쉬워요.']
};
function periodScene(birth,pair,background,age,tenGod){
 const day=birth.day.hs, stem=stems.indexOf(pair[0]), branch=branches.indexOf(pair[1]);
 const sign=tenGod(day,stem).name;
 const [lead,base]=periodSigns(day,pair);
 const back=background?periodSigns(day,background):[];
 const natal=[['일상과 가까운 사이',birth.day],['학교와 일터',birth.month],['오래된 인연',birth.year],['공들여 마무리하는 일',birth.hour]].filter(([,p])=>p);
 const echo=natal.find(([,p])=>p.eb===branch);
 const clash=natal.find(([,p])=>Math.abs(p.eb-branch)===6);
 const match=natal.find(([,p])=>p.hs===stem);
 let [title,opening]=(age>=60?laterScenes:adultScenes)[sign];
 if(age<28){
  const titles=age<18?['친구 사이에서 내 취향을 찾는 때','배운 것을 직접 보여주는 때','혼자 해낸 일이 자신감이 되는 때','시험과 모둠에서 인정받는 때','좋은 설명을 만나 이해가 깊어지는 때']:['동료와 내 진로가 갈라지는 때','첫 작품과 실습이 기회가 되는 때','내 생활을 스스로 꾸리는 때','첫 선발에서 역량을 보여주는 때','전공과 진로가 구체화되는 때'];
  title=titles[lead];opening=scene(age,lead);
 }else if(age<60&&lead===3&&background){
  if(back[0]===1&&sign==='정관'){title='내가 만든 결과가 승진 심사의 근거가 되는 해';opening='직접 완성한 일이 누구의 실적인지 가려질 때 직책을 얻을 기회로 읽습니다.';}
  if(back[0]===2){title='맡은 사업의 실적으로 평가받는 해';opening='새 직책을 놓고 경쟁한다면, 맡은 사업에서 실제로 얼마를 남겼는지가 중요한 평가 기준으로 떠오르는 흐름입니다.';}
 }
 // Interpret the combination before falling back to the leading stem alone.
 if(age>=28&&age<60){
  if(back[0]===1&&sign==='정인'){
   title='직접 해낸 일이 자격이나 추천으로 남는 해';
   opening='그동안 만든 결과물을 본 사람이 교육 담당이나 심사 대상자로 추천해 줄 때 경력이 한 단계 넓어지기 쉬워요. 올해 평가받는 대목은 같은 일을 다시 해도 믿을 만큼 실력이 쌓였는지입니다.';
  }else if(back[0]===1&&sign==='편인'){
   title='남들이 막힌 문제에서 내 전문성이 드러나는 해';
   opening='평소 보여준 결과물 가운데 한 가지 특기가 눈에 띄기 쉬워요. 누군가 어려운 사례를 따로 가져와 “이건 어떻게 보세요?”라고 묻는 장면입니다. 그 판단에 실제 수요가 생기면 자문으로 이어질 여지도 있어요.';
  }else if(back[0]===1&&lead===0){
   title=sign==='겁재'?'팀 성과가 커질수록 내 몫이 갈리는 해':'내 이름으로 만든 것이 다음 기회를 부르는 해';
   opening=sign==='겁재'?'여럿이 같은 결과물을 내고 공을 나누는 장면이 두드러져요. 함께하면 혼자 맡기 어려운 규모의 일도 들어오지만, 이름이 빠지면 다음 의뢰는 대표로 나선 사람에게 돌아갈 수 있습니다.':'내가 직접 완성한 일이 알려지면서 나를 지목하는 사람이 생기기 쉬워요. 전에 함께 일한 사람이 다시 찾는다면 독립적으로 맡을 기회가 됩니다.';
  }else if(back[0]===2&&lead===1){
   title=sign==='상관'?'새 해결책에 처음으로 대가가 붙는 해':'반복 의뢰가 안정된 수입으로 자리 잡는 해';
  }else if(!background&&lead===2&&base===1){
   title='솜씨와 그 값을 받을 기회가 한 시기에 들어오는 때';
   opening='내가 해줄 수 있는 일과 그것을 필요로 하는 사람이 맞물릴 때 재물운이 가장 잘 드러납니다. 이미 반복해서 해 온 일이라면 같은 시간에 더 많은 가치를 인정받는 식이에요.';
  }
 }else if(age>=60){
  if(clash&&lead===3)opening+=' 특히 '+clash[0]+'의 변화와 겹치므로, 대신 결정해 달라는 부탁을 받아도 내 생활 시간을 지킬 수 있는 관계가 편합니다.';
  if(base===2&&sign==='편인')opening+=' 취미로 모은 물건이나 자료의 쓰임을 알아보는 사람이 생긴다면 간직할 것과 나눌 것을 내 뜻대로 고르는 즐거움도 있습니다.';
  if(base===4&&lead===0)opening+=' 예전의 인연이 다시 연결되더라도, 모임을 계속 이끌지 한 사람의 조언자로 참여할지는 내가 선택할 수 있는 흐름이에요.';
 }
 const meanings={비견:'내 판단으로 선택하는 힘',겁재:'동료와 힘을 합치고 성과를 나누는 일',식신:'반복해서 솜씨를 익히고 결과를 내는 힘',상관:'익숙한 방식을 고쳐 새 결과를 만드는 힘',정재:'꾸준히 들어와 남는 몫',편재:'새 거래와 수입원을 만나는 일',정관:'공식적인 기준에 따라 인정받는 일',편관:'부담이 큰 일을 맡아 역량을 드러내는 일',정인:'익힌 지식을 검증받고 전하는 힘',편인:'한 분야의 예외와 복잡한 문제를 깊게 읽는 힘'};
 const reasons=['태어난 날의 '+glyph(day)+' 기준으로 이번 '+glyph(stem)+'의 이름은 '+sign+'입니다. 쉽게 풀면 ‘'+meanings[sign]+'’을 뜻합니다. 지지 '+pair[1]+'('+('子丑寅卯辰巳午未申酉戌亥'[branch])+')에서는 '+themeWords[base]+'도 함께 살핍니다.'];
 if(background){
  const focus=['내 몫을 정하는 일','내가 만들어 보여준 결과','거래와 실제 보상','공식적인 평가','그동안 익힌 지식'][back[0]];
  reasons.push(background+' 대운에서 중심이 되는 것은 '+focus+'입니다.');
 }
 if(background && background[1]===pair[1]){
  reasons.push('대운과 세운에 같은 지지 '+pair[1]+' 글자가 겹쳐, '+themeWords[base]+'의 주제가 평소보다 두드러지는 해로 읽어요.');
 }
 const context=clash||echo||match;
 if(clash)reasons.push('원국의 '+clash[1].hangul+' 자리와 이번 '+pair+'의 지지는 서로 마주 봅니다. '+clash[0]+'에서 익숙한 관계나 방식을 바꿔야 할 때 이 흐름을 체감하기 쉬워요.');
 else if(echo)reasons.push('원국의 '+echo[1].hangul+'에도 '+pair[1]+' 자리가 있어 '+echo[0]+'에서 이미 겪어 본 주제가 다시 부각된다고 읽습니다.');
 else if(match)reasons.push('원국의 '+match[1].hangul+'에도 같은 천간이 있어 '+match[0]+'에서 평소 보이던 성향이 두드러지는 때로 읽습니다.');
 if(!context&&birth.month)reasons.push('태어난 달 '+birth.month.hangul+'에서 중심이 되는 '+themeWords[group(day,main(birth.month))]+'의 주제 위에 이번 변화가 더해집니다.');
 return {title,prose:[opening,...reasons].join(' ')};
}

function timingReading(birth,pair,background,age,tenGod){
 const day=birth.day.hs;
 const natal=[['월주',birth.month],['연주',birth.year],['시주',birth.hour],['일주',birth.day]].filter(([,p])=>p);
 const moving=periodSigns(day,pair);
 const backdrop=background?periodSigns(day,background):[];
 // A pathway is strongest when its two different themes meet across layers.
 // 3 = both in this period, 2 = one in its decade, 1 = one in the natal chart.
 function pathway(first,second){
  for(const [level,partners] of [[3,moving],[2,backdrop],[1,natal.flatMap(([,p])=>[group(day,p.hs),group(day,main(p))])]]){
   for(const [a,b] of [[first,second],[second,first]]){
    if(!moving.includes(a)||!partners.includes(b))continue;
    return level;
   }
  }
  return 0;
 }
 const earning=pathway(1,2), career=pathway(4,3);
 const story=periodScene(birth,pair,background,age,tenGod);
 return {...story,earning,career,age};
}
function strongestWindows(rows,key){
 const adult=rows.filter(row=>row.age>=18&&(key!=='career'||row.age<60));
 const strongest=Math.max(0,...adult.map(row=>row[key]));
 if(!strongest)return '';
 return adult.filter(row=>row[key]===strongest).map(row=>row.label).join(', ');
}

export function interpret(birth,cycle,year,birthYear,tenGod){
 const rows=[];
 const put=(h,t)=>rows.push([h,t]);
 if(!birth.day){put('원국','태어난 날의 기둥이 확정되지 않아 일간을 기준으로 하는 해석을 보류합니다.');return rows;}
 const day=birth.day.hs;
 const ps=[birth.year,birth.month,birth.day,birth.hour].filter(Boolean);
 const roots=ps.filter(p=>[...hidden[p.eb]].some(c=>Math.floor(han.indexOf(c)/2)===Math.floor(day/2)));
 const role=birth.month?group(day,main(birth.month)):null;
 const intimacy=group(day,main(birth.day));
 const wealth=ps.filter(p=>group(day,p.hs)===2);
 const visible=ps.filter(p=>group(day,p.hs)===4);
 put('원국 · 무엇이 나를 밀고 무엇이 받쳐 주나','나를 나타내는 글자는 '+glyph(day)+'입니다. '+(birth.month?seasons[birth.month.eb]+'에 태어났고, 태어난 달 '+birth.month.hangul+'의 중심 기운은 ‘'+names[role]+'’입니다. ':'태어난 달은 미확정입니다. ')+(roots.length?'같은 오행의 뿌리가 '+roots.map(p=>p.hangul).join('·')+'에 있어, 바깥의 요구 속에서도 자기 방식을 지킬 받침이 보입니다.':'확인된 지지에는 나와 같은 오행의 뿌리가 보이지 않습니다. 외부의 요구가 커질 때 어디서 힘을 보충하는지가 중요합니다.')+(visible.length?' '+visible.map(p=>p.hangul).join('·')+'의 첫 글자는 나를 돕는 인성입니다. 배울 시간이나 조언해 줄 사람이 있을 때 부담을 혼자 버티지 않아도 된다는 풀이입니다.':'')+(!birth.hour?' 출생 시각을 몰라 시주는 제외했습니다.':''));
 if(role===3&&wealth.length&&visible.length){
 put('원국을 한 문장으로','해야 할 일을 알아보고 현실을 꾸리는 힘과, 남의 기대까지 내 일로 받아들이는 습관이 함께 보입니다. 재물의 글자 '+wealth.map(p=>p.heavenly).join('·')+'에서 책임을 뜻하는 기운으로, 거기서 다시 나를 가르치고 돕는 '+visible.map(p=>p.heavenly).join('·')+' 쪽으로 이어지는 흐름을 읽었어요. 같은 부탁도 모든 마무리가 내게 남으면 부담이고, 결정권과 배울 사람이 따라오면 성장할 자리가 됩니다.');
 }
 const pattern=readPattern(birth,ps,roots,role,intimacy,tenGod);
 const surface=ps.flatMap(p=>[Math.floor(p.hs/2),Math.floor(main(p)/2)]);
 const distribution=[...elements].map((e,i)=>e+' '+surface.filter(n=>n===i).length).join(' · ');
 const tucked=[...elements].filter((e,i)=>!surface.includes(i)&&ps.some(p=>[...hidden[p.eb]].some(c=>elements[Math.floor(han.indexOf(c)/2)]===e)));
 put('원국 · 겉과 속에서 다르게 보이는 힘','확인된 '+ps.length+'개 기둥의 겉글자는 '+distribution+'입니다. '+(tucked.length?'겉에 없는 '+tucked.join('·')+' 기운도 지지 안에는 숨어 있어요. 겉글자 개수만으로 그 성향이 없다고 단정하기 어려운 이유입니다.':'같은 개수라도 태어난 계절과 어느 자리에 놓였느냐에 따라 읽는 방식이 달라져요.'));
 put('성격 · 힘을 쓸 때와 지나칠 때',pattern.personality);
 if(role!==null){
  put('성격 · 밖에서 보이는 모습과 가까워진 뒤의 모습','일터나 모임을 읽는 월주 '+birth.month.hangul+'에서는 '+themeWords[role]+', 사적인 관계를 읽는 일주 '+birth.day.hangul+'에서는 '+themeWords[intimacy]+'에 눈길이 갑니다. '+(role===intimacy?'두 자리에서 같은 성향이 반복돼 처음 만났을 때와 가까워진 뒤의 모습이 이어지기 쉬워요. ':'두 자리에서 강조하는 것이 달라 익숙한 사람 앞에서야 다른 면이 드러날 수 있어요. ')+['가까운 사이일수록 스스로 결정할 여지를 주는 사람 곁에서 편안함을 느끼기 쉽습니다.','마음에 걸리는 일을 함께 이야기하고 답을 찾아갈 때 신뢰가 깊어지는 쪽이에요.','밖에서는 아무렇지 않아 보였는데 집에 와서는 누가 내 수고를 알아줬는지가 오래 마음에 남을 수 있어요.','편한 사이일수록 사소한 약속이 어긋날 때 더 크게 실망하기 쉽습니다.','익숙한 사람 앞에서는 바로 답을 정하기보다 충분히 생각할 시간을 원하기 쉬워요.'][intimacy]);
 }
 put('연애 · 가까워지면 드러나는 모습','가까운 관계를 살피는 일지 '+birth.day.earthly+'의 중심 글자는 '+glyph(main(birth.day))+'입니다. '+love[intimacy]);
 put('돈 · 재산이 쌓이는 방식',pattern.money);
 put('직업 · 어떤 환경에서 인정받나',pattern.work);
 const periods=(cycle.luck||'').split('\n').filter(Boolean).map(line=>{const [range,pair]=line.split(' '),[a,b]=range.split('-').map(Number);return {range,pair,a,b,g:group(day,stems.indexOf(pair[0]))};});
 put('대운 · 삶의 시기에 따라 달라지는 무대',periods.length?cycle.direction+'으로 약 '+cycle.startAge+'세부터 시작합니다. 교체 나이는 반올림한 값이고, 아래 장면은 전통 해석의 예시입니다.':cycle.settings.split(' · ').at(-1));
 const decades=periods.map(p=>({...timingReading(birth,p.pair,null,p.a,tenGod),label:p.a+'~'+p.b+'세 '+p.pair}));
 const years=cycle.annual.split('\n').filter(l=>Number(l.slice(0,4))>=year).slice(0,11).map(line=>{
  const [y,pair]=line.split(' '),age=Number(y)-birthYear;
  const current=periods.find(p=>p.a<=age&&age<=p.b);
  const reading=timingReading(birth,pair,current?.pair,age,tenGod);
  return {...reading,label:y+'년 '+pair};
 });
 function showWindows(rows){
  for(const [key,label] of [['earning','재물운이 두드러지는 때'],['career','학업·직업의 선발과 승진운이 두드러지는 때']]){
   const windows=strongestWindows(rows,key);
   if(windows)put(label,windows+'. '+(key==='earning'?'표시된 성인 시기 가운데 솜씨를 결과물로 내놓는 힘과 그 대가를 받는 힘이 가장 가깝게 만나는 구간입니다. 실제 자산 규모와 수익은 일과 생활 여건에 따라 달라져요.':'표시된 18~59세 시작 구간에서 배운 것이 자격이나 공적인 평가로 이어지는 연결이 가장 뚜렷합니다. 선발이나 승진 자리가 열릴 때 이 흐름이 드러나기 쉬워요.'));
  }
  for(const row of rows)put(row.label+' · '+row.title,row.prose);
 }
 showWindows(decades);
 put('세운 · 입춘부터 읽는 한 해','대운은 약 10년간 이어지는 환경이고 세운은 그 안에서 해당 연도에 들어오는 기운입니다. 아래는 '+year+'년부터 '+(year+10)+'년까지의 비교예요.');
 showWindows(years);
 if(role!==null){
 const strengths=[names[role],names[intimacy],...ps.map(p=>names[group(day,p.hs)])];
 put('마지막 평가 · 어디서 나를 소모하는가','이 명식에서 함께 살핀 축은 '+[...new Set(strengths)].slice(0,3).join(' · ')+'입니다. '+(role===3&&intimacy===2?'일터에서는 책임감으로, 가까운 사이에서는 다정함으로 남의 짐을 들어 주기 쉽습니다. 둘이 겹치면 하루 종일 남을 도왔는데 정작 내 일을 시작할 시간이 없을 수 있어요.':character[role].split('. ').at(-1)));
 }
 return rows;
}
