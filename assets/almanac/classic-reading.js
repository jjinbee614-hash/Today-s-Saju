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
function timingReading(birth,pair,background,age){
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
    let reason;
    if(level===3)reason=pair+' 안에 '+themeWords[a]+'의 기운과 '+themeWords[b]+'의 기운이 함께 들어옵니다.';
    if(level===2)reason=pair+'에서 읽히는 주제는 '+themeWords[a]+'이고, '+background+' 대운이 보태는 쪽은 '+themeWords[b]+'입니다.';
    if(level===1){
     const [place,p]=natal.find(([,p])=>group(day,p.hs)===b||group(day,main(p))===b);
     reason=pair+'에서 읽히는 '+themeWords[a]+'의 기운이 태어날 때의 '+place+' '+p.hangul+'에 있는 '+themeWords[b]+'의 기운과 만납니다.';
    }
    return {level,reason};
   }
  }
  return {level:0,reason:''};
 }
 const earning=pathway(1,2), career=pathway(4,3), competition=pathway(0,2);
 const label=['내 판단과 동료 관계','내 솜씨를 보여줄 기회','재물의 기회와 내 몫','직장에서 인정받을 기회','공부와 전문성을 쌓는 시기'][moving[0]];
 let title=label, prose='';
 if(age<18){
  title=['친구 사이에서 내 자리를 찾는 시기','배운 것을 보여주는 재미','내 손으로 끝내며 자신감이 붙는 시기','선발과 시험에 눈길이 가는 시기','좋은 설명을 만나 실력이 자라는 시기'][moving[0]];
  prose=scene(age,moving[0])+' '+(career.level?'배운 내용이 시험이나 발표에서 어떻게 평가되는지 경험하기 좋은 흐름입니다. '+career.reason:moving[0]===moving[1]?toneForPair():scene(age,moving[1]));
 }else if(earning.level && earning.level>=career.level){
  title='익힌 기술이 수입으로 이어지는 시기';
  prose=earning.reason+' 명리에서는 만드는 힘과 값을 받고 주고받는 힘이 이어질 때 재물 기회가 구체화된다고 읽어요. '+(age<28?'첫 유급 의뢰를 받거나 실습에서 익힌 기술로 일자리를 얻는 장면이 가깝습니다.':'예전에 맡긴 사람이 다시 찾아와 같은 일을 정기적으로 부탁한다면, 일회성 보수가 꾸준한 수입으로 바뀌는 모습이에요.');
  if(competition.level)prose+=' 함께 맡는 일이라면 주문이 늘어도 여러 사람이 나눌 몫까지 커져 내게 남는 돈은 다를 수 있어요.';
 }else if(career.level){
  title=age<28?'배운 것이 선발의 근거가 되는 시기':'전문성이 직책으로 이어지기 쉬운 시기';
  prose=career.reason+' 배운 것에 공식적인 평가가 따라붙는 조합이에요. '+(age<28?'원하던 과정의 선발이나 첫 채용에서 익힌 기술을 직접 보여줄 자리가 여기에 해당해요.':'어려운 일을 해결한 경험이 다음 책임자를 고르는 근거가 될 때 승진운이 살아납니다. 대신 결원만 메우는 자리라면 업무만 늘고 직함이 따라오는 데 시간이 걸릴 수 있어요.');
 }else if(competition.level){
  title='함께 벌 기회와 몫을 나눌 일이 겹치는 시기';
  prose=competition.reason+' 사람을 통해 일이 들어오는 만큼 보상도 여럿에게 나뉘기 쉽다고 읽어요. 공동 작업이 커지는 것과 내 자산이 늘어나는 것 사이에 차이가 생기는 시기입니다.';
 }else{
  prose=scene(age,moving[0])+' '+toneForPair();
 }
 function toneForPair(){return pair+'의 첫 글자는 '+themeWords[moving[0]]+', 뒤 글자의 중심 기운은 '+themeWords[moving[1]]+' 쪽으로 읽습니다.';}
 const branch=branches.indexOf(pair[1]);
 if(age>=18 && earning.level && career.level){
  prose+=earning.level>=career.level?' 일터에서도 쌓아 둔 전문성을 평가받을 여지가 있습니다. '+career.reason:' 재물 쪽에서는 직접 해낸 일에 대가가 붙는 흐름도 겹칩니다. '+earning.reason;
 }
 const contact=[['가까운 관계',birth.day],['학교나 일터',birth.month],['오래 이어온 인연',birth.year],['내가 마무리하는 일',birth.hour]].find(([,p])=>p&&Math.abs(branch-p.eb)===6);
 if(contact)prose+=' '+contact[1].hangul+'의 '+contact[1].earthly+' 자리와 이번 '+pair+'의 지지는 서로 마주 보는 글자예요. '+contact[0]+'에서 익숙한 방식이 바뀔 때는 새 기회에 적응하는 부담도 함께 읽습니다.';
 if(birth.month){
  const season=birth.month.eb, summer=[5,6,7].includes(season),winter=[11,0,1].includes(season);
  const incoming=[stems.indexOf(pair[0]),main({eb:branch})].map(i=>Math.floor(i/2));
  if((summer&&incoming.includes(4))||(winter&&incoming.includes(1))){
   prose+=' '+seasons[season]+'의 '+birth.month.hangul+'월에 태어난 이 원국에서는 계절도 함께 살펴요. '+(summer?'이번 물 기운은 여름의 열기를 식히는 글자여서, 서둘러 마쳐야 했던 일을 다시 다듬고 보여줄 여유로 풀이합니다.':'이번 불 기운은 겨울에 온기를 더하는 글자여서, 조용히 준비해 온 일을 밖으로 꺼낼 계기로 풀이합니다.');
  }else if(!contact){
   const echoed=natal.find(([,p])=>p.eb===branch);
   if(echoed)prose+=' 이번 '+pair+'의 뒷글자는 원국의 '+echoed[0]+' '+echoed[1].hangul+'에도 있어요. 이 자리에서 읽는 '+themeWords[group(day,main(echoed[1]))]+' 문제가 다시 관심의 중심에 서기 쉽습니다.';
  }
 }
 return {title,prose,earning:earning.level,career:career.level,age};
}
function strongestWindows(rows,key){
 const adult=rows.filter(row=>row.age>=18);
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
 const decades=periods.map(p=>({...timingReading(birth,p.pair,null,p.a),label:p.a+'~'+p.b+'세 '+p.pair}));
 const years=cycle.annual.split('\n').filter(l=>Number(l.slice(0,4))>=year).slice(0,11).map(line=>{
  const [y,pair]=line.split(' '),age=Number(y)-birthYear;
  const current=periods.find(p=>p.a<=age&&age<=p.b);
  const reading=timingReading(birth,pair,current?.pair,age);
  const sign=tenGod(day,stems.indexOf(pair[0])).name;
  const context=current?current.pair+' 대운'+(age===current.a?'으로 넘어가는 무렵':' 안에서 읽는 해')+'입니다. ':'세운과 확인된 원국을 기준으로 읽었습니다. ';
  const officeYear=group(day,stems.indexOf(pair[0]))===3&&age>=28;
  const title=current?.g===1&&officeYear?'내가 만든 성과가 승진 심사에 오르는 해':
   current?.g===2&&officeYear?'맡은 사업이나 예산의 성과로 평가받는 해':reading.title;
  return {...reading,title,label:y+'년 '+pair,prose:context+reading.prose+' '+tone[sign]};
 });
 function showWindows(rows){
  for(const [key,label] of [['earning','재물운이 두드러지는 때'],['career','선발·승진운이 두드러지는 때']]){
   const windows=strongestWindows(rows,key);
   if(windows)put(label,windows+'. '+(key==='earning'?'표시된 성인 시기 가운데 솜씨를 결과물로 내놓는 힘과 그 대가를 받는 힘이 가장 가깝게 만나는 구간입니다. 실제 자산 규모와 수익은 일과 생활 여건에 따라 달라져요.':'배운 것이 자격이나 공적인 평가로 이어지는 연결이 가장 뚜렷한 구간입니다. 선발이나 승진 자리가 열릴 때 이 흐름이 드러나기 쉬워요.'));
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
