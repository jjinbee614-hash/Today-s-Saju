import {cachedReading,clearReadings} from './reading-cache.js?v=2';
document.getElementById('clear-readings').onclick=()=>{
 try{
  clearReadings();
  document.getElementById('reading-storage-status').textContent='이 브라우저에 저장된 풀이를 지웠어요.';
 }catch{
  document.getElementById('reading-storage-status').textContent='브라우저의 사이트 데이터 설정을 확인해 주세요.';
 }
};
import {cityClock} from './classic-reading.js?v=da8cebcb64';
import {autoChart} from './classic-cycles.js';
function readingLoader(detail){
 const box=document.createElement('div');
 box.className='reading-loader';
 box.setAttribute('role','status');
 const style=document.createElement('style');
 style.textContent=`
 .reading-loader{display:grid;grid-template-columns:1.6rem minmax(0,1fr);gap:.25rem .85rem;align-items:center;padding:1rem 1.15rem;margin:.75rem 0;border:1px solid #ddcfbb;border-radius:14px;background:#faf6ed;color:#362b25;line-height:1.5;word-break:keep-all}
 .reading-loader::before{content:"";grid-row:span 2;box-sizing:border-box;width:1.5rem;height:1.5rem;border:2px solid #d9cdbd;border-top-color:#843815;border-radius:50%;animation:reading-spin 1.2s linear infinite}
 .reading-loader strong{font-size:1rem}.reading-loader small{color:#605448;font-size:.88rem}
 @keyframes reading-spin{to{transform:rotate(360deg)}}
 @media(prefers-reduced-motion:reduce){.reading-loader::before{animation:none}}`;
 const title=document.createElement('strong');
 title.textContent='AI가 풀이를 작성하고 있어요';
 const note=document.createElement('small');
 note.textContent=detail;
 box.append(style,title,note);
 return box;
}
// Render plain model text as DOM nodes, including when an older response has no paragraphs.
const sentences=Intl.Segmenter && new Intl.Segmenter('ko',{granularity:'sentence'});
// Older cached reports may carry the rating inside the display text.
function displayText(text){
 return text.replace(/[ \t]*[〔(（\[]\s*(?:명리학 체계 내\s*)?근거\s*강도\s*[·:：]?\s*(?:높음|보통|낮음)\s*[〕)）\]]/gu,'')
  .replace(/[ \t]*[(（](?:높음|보통|낮음)[)）][ \t]*$/gmu,'').trim();
}
// Match explicit editorial labels, without breaking times or other uses of a colon.
const labelNames='해석|생활 장면|실제 장면|예상되는 실제 행동|명리학적 근거|판단 근거|현실 조언|실전 조언|대응 전략|주의할 점|매운 한마디|한 줄 ROAST|ROAST 한마디|한마디';
const sectionLabel=new RegExp(String.raw`(^|[\s.!?。])(?:\*\*)?(${labelNames})(?:\*\*)?[ \t]*[:：](?:\*\*)?[ \t]*`,'giu');
const leadingLabel=new RegExp('^('+labelNames+'):[ \\t]*','iu');
function readingSentences(line){
 const chunks=sentences?Array.from(sentences.segment(line),part=>part.segment):line.split(/(?<=[.!?。])(?=\s)/u);
 const parts=[];
 for(const chunk of chunks){
  // Sentence segmenters may break between a closing quote and its Korean particle.
  if(parts.length && /^[\s’”"']*(?:라고|이라고|하고|라며|이라며|라는|이라는|라니|랍니다)/u.test(chunk)){
   parts[parts.length-1]+=chunk;
  }else parts.push(chunk);
 }
 return parts;
}
const relationshipExamples=[
 '예를 들어 첫 만남 뒤 다음 약속을 잡을 때, 어떤 제안에 마음이 편해지는지 떠올려 보세요.',
 '예를 들어 답장이 늦어 서운할 때, 먼저 이유를 따지는지 내 기분부터 이야기하는지 살펴보세요.',
 '예를 들어 가족 모임을 준비할 때, 누가 무엇을 맡을지 이야기하는 순간 내 반응을 떠올려 보세요.',
 '예를 들어 대화가 짧아졌을 때, 혼자 결론을 내리기 전에 상대의 기분을 한 번 물어보세요.'
];
function relationshipAdvice(body,index){
 const cues=[
  [/감정 신호|기분을.{0,12}(묻|물어)|해결책을 제시|감정이 맞는지/u,'표정만 보고 짐작하기 전에 “지금 어떤 기분이야?” 하고 물어보세요.'],
  [/역할|분담|부담을 떠안/u,'혼자 떠맡기 전에 내가 맡을 일과 부탁할 일을 나눠 말해보세요.'],
  [/거리를 (두|둘)|회피|침묵|냉정히 정리/u,'혼자 있고 싶다면 다시 이야기할 시간도 함께 알려주세요.'],
  [/애정 표현|정서적 소통|감정 표현/u,'마음에 든 점이 있다면 오늘 하나만 골라 말로 전해보세요.'],
  [/약속|시간 엄수|계획/u,'다음 약속을 정할 때는 상대가 편한 방식도 물어보세요.'],
  [/비교|경쟁|자존심/u,'누가 맞는지 따지기 전에 내가 서운했던 순간을 말해보세요.'],
  [/간섭|통제|경계/u,'도와주고 싶을 때는 어디까지 도와주면 좋을지 먼저 물어보세요.']
 ];
 const advice=cues.find(([pattern])=>pattern.test(body));
 if(advice)return advice[1];
 return ['함께 있을 때 편했던 순간을 떠올려 상대에게 말해보세요.',
  '갈등이 생기면 가장 마음에 걸린 말 하나부터 꺼내보세요.',
  '서로 기대하는 점을 한 가지씩 이야기해 보세요.',
  '다음 대화에서 바꾸고 싶은 습관 하나만 골라보세요.'][index]||'상대에게 바라는 점 하나를 구체적으로 말해보세요.';
}
function relationshipText(text,title,index){
 const sections={해석:[], '생활 장면':[],한마디:[]};
 let key='해석';
 for(const line of text.replace(sectionLabel,'$1\n$2: ').split(/\n+/)){
  const value=line.trim();
  if(!value)continue;
  const match=value.match(leadingLabel);
  if(match){
   key=/장면|실제 행동/u.test(match[1])?'생활 장면':/한마디|ROAST/u.test(match[1])?'한마디':'해석';
   sections[key].push(value.slice(match[0].length));
  }else sections[key].push(value);
 }
 const body=[...sections.해석,...sections['생활 장면']].join(' ');
 if(!sections['생활 장면'].length){
  const source=sections.해석.join(' ');
  const example=/(?:^|(?<=[.!?。])\s+)(예컨대|예를 들어|가령)\s/u.exec(source);
  if(example){
   sections.해석=[source.slice(0,example.index).trim()||title];
   sections['생활 장면']=[source.slice(example.index).trim()];
  }else sections['생활 장면']=[relationshipExamples[index]||relationshipExamples[1]];
 }
 const takeaway=sections.한마디.join(' ').trim();
 if(!takeaway || takeaway===title.trim())sections.한마디=[relationshipAdvice(body,index)];
 return Object.entries(sections).map(([label,values])=>label+': '+(values.join(' ')||title)).join('\n');
}
function formatReading(node,text){
 const doc=node.ownerDocument;
 const lines=text.trim().replace(sectionLabel,'$1\n$2: ').split(/\n+/);
 node.replaceChildren();
 for(const raw of lines){
  let line=raw.trim();
  if(!line)continue;
  const label=line.match(leadingLabel);
  if(label)line=line.slice(label[0].length);
  const parts=label?[line]:readingSentences(line);
  let block;
  for(let i=0;i<Math.max(parts.length,1);i++){
   if(i===0 || (line.length>120 && i%2===0)){
    block=doc.createElement('span');
    block.className='reading-line';
    node.append(block);
   }
   if(label && i===0){
    const heading=doc.createElement('strong');
    heading.style.display='block';
    heading.textContent=label[1];
    block.append(heading);
   }
   if(!label && node.childElementCount===1 && i===0){
    const lead=doc.createElement('strong');
    lead.textContent=parts[i]||'';
    block.append(lead);
   }else block.append(parts[i]||'');
  }
 }
}
const host=document.getElementById('classic-report');
const quickForm=document.getElementById('quick-profile');
quickForm?.addEventListener('submit',event=>{
 event.preventDefault();
 const birth=document.getElementById('birth');
 birth.value=document.getElementById('quick-birth').value;
 birth.dispatchEvent(new Event('input',{bubbles:true}));
 const calendar = document.getElementById('quick-calendar').value;
 document.getElementById(calendar === 'solar' ? 'cal-solar' : 'cal-lunar').click();
 document.getElementById('leap').checked = calendar === 'leap';
 const time = document.getElementById('quick-time').value;
 document.getElementById(time ? 'time-known' : 'time-unknown').click();
 document.getElementById('clock').value = time;
 document.getElementById('classic-sex').value = document.getElementById('quick-sex').value;
 document.getElementById('preview-open-profile').click();
});
async function readAiReport(response){
 const data=await response.json().catch(()=>null);
 if(!response.ok || !data?.report || typeof data.report!=='object' || Array.isArray(data.report)){
  const error=new Error(data?.error || 'AI 풀이를 불러오지 못했습니다.');
  error.status=response.status;
  throw error;
 }
 return data.report;
}
let profileRequest;
let renderVersion=0;
async function render(){
 if(!host.readingData || document.getElementById('profile-view').hidden)return;
 const version=++renderVersion;
 const {result,terms}=host.readingData;
 const {birth,episodeDate,solarBirthDate}=result;
 const profile=document.getElementById('profile-view');
 profile.querySelector('.profile-intro').after(host);
 for(const id of ['profile-topics','age-view','chart','classic-timing','annual-view'])document.getElementById(id).hidden=true;
 profile.querySelector('.outlook-links').hidden=true;
 document.getElementById('profile-direct').hidden=true;
 document.getElementById('profile-heading').textContent='내 사주 보기';
 document.getElementById('profile-summary').textContent='';
 document.getElementById('profile-stem').textContent=birth.day?.hangul||'미확정';
 const city=document.getElementById('classic-city').value;
 const sex=document.getElementById('classic-sex').value;
 const cycle=autoChart({birth,date:episodeDate,solarBirthDate,terms},sex);
 host.replaceChildren();
 const make=(parent,tag,text)=>{const e=document.createElement(tag);e.textContent=text;parent.append(e);return e;};
 const pillars=make(host,'dl','');
 pillars.className='almanac-pillars';
 for(const [key,label] of [['year','년주'],['month','월주'],['day','일주'],['hour','시주']]){
  const column=make(pillars,'div',''), p=birth[key];
  make(column,'dt',label);
  make(column,'dd',p ? p.heavenly+p.earthly : '미확정');
  if(p)make(column,'small',p.hangul);
 }
 const {elements,known}=host.readingData.profile;
 const figure=make(host,'figure','');
 figure.className='element-chart';
 make(figure,'figcaption','내 사주의 오행 분포');
 for(const {name,count} of elements){
  const percent=known?100*count/known:0;
  const row=make(figure,'div','');
  make(row,'b',name);
  const track=make(row,'span','');
  track.setAttribute('aria-hidden','true');
  const bar=make(track,'i','');bar.dataset.element=name;bar.style.width=percent+'%';
  make(row,'small',count+'개 · '+Number(percent.toFixed(1))+'%');
 }
 make(figure,'p','확정된 '+known+'글자에서 천간과 지지의 대표 오행을 한 번씩 셌어요. '+(birth.hour?'':'시주가 미확정이라 그 두 글자는 제외했어요. ')+'지지 안에 숨어 있는 오행과 태어난 계절의 영향은 아래 풀이에서 따로 살펴요.');
 const basis=make(host,'details','');
 make(basis,'summary','입력과 만세력 계산 기준');
 const solar=cityClock(birth,city);
 make(basis,'p','계산 기준 · 양력 환산 '+solarBirthDate+' · 한국 표준시 '+(birth.time||'시각 모름')+(solar?' · '+city+' 태양시 참고값 '+solar.slice(11):''));
 if(solar&&birth.time){
  const alt=host.readingData.calendar.chart({date:solar.slice(0,10),time:solar.slice(11),dayBoundary:birth.dayBoundary});
  if(alt.hour?.hangul!==birth.hour?.hangul)make(basis,'p','표준시 시주는 '+birth.hour?.hangul+', 태양시로 바꾸면 '+alt.hour?.hangul+'입니다. 본문에는 표준시를 적용했습니다.');
 }
 if(!birth.day){make(host,'p','일주를 확정할 수 없어 AI 풀이를 요청하지 않았습니다.');return;}
 const year=Number(episodeDate.slice(0,4));
 const chart={
  pillars:['year','month','day','hour'].map(k=>birth[k]?.hangul||null),
  year,age:year-Number(solarBirthDate.slice(0,4)),direction:cycle.direction||'미확정',
  start:cycle.startAge?Number(cycle.startAge):null,
  decades:(cycle.luck||'').split('\n').filter(Boolean).map(line=>line.split(' ')[1]),
  years:cycle.annual.split('\n').filter(line=>Number(line.slice(0,4))>=year).slice(0,11).map(line=>line.split(' ')[1]),
  focus:document.getElementById('roast-focus').selectedOptions[0].textContent
 };
 const timing=make(host,'details','');
 make(timing,'summary','내 대운 흐름 · '+(chart.start ? chart.start+'세부터 '+chart.direction : '입력 확인'));
 if(chart.start){
  const list=make(timing,'ol','');
  chart.decades.forEach((name,i)=>{
   const first=chart.start+10*i;
   const active=chart.age>=first&&chart.age<first+10;
   const row=make(list,'li',first+'~'+(first+9)+'세 · '+name+(active?' · 현재 대운':''));
   const [top,bottom]=host.readingData.periodElements(name);
   const count=elements.find(el=>el.name===top).count;
   make(row,'small','천간 '+name[0]+'('+top+') · 지지 '+name[1]+'('+bottom+'). '+(top===bottom?'두 글자가 같은 오행을 보태요. ':'이 시기에는 두 오행이 함께 들어와요. ')+(count?'내 원국에 이미 있는 '+top+' 기운('+count+'글자)이 다시 드러나요.':'원국 겉글자에 없던 '+top+' 기운이 드러나요.'));

  });
  make(timing,'small','시작 나이는 절입까지의 시간으로 계산한 근삿값입니다. 교체되는 해에는 두 흐름이 걸칠 수 있어요.');
 }else{
  timing.open=true;
  make(timing,'p',cycle.settings.split(' · ').at(-1));
  const edit=make(timing,'a','출생 정보 확인하기');edit.href='#my-saju-input';
 }
 const key=JSON.stringify(chart);
 const loader=readingLoader('태어난 사주와 대운·세운을 함께 살펴보고 있어요.');
 host.append(loader);
 const status=document.createElement('p');
 status.setAttribute('role','status');
 if(profileRequest?.key!==key){
  profileRequest?.controller.abort();
  const controller=new AbortController();
  const promise=cachedReading('profile',key,()=>window.sajuVerifiedFetch('https://saju-proxy.jjinbee614.workers.dev/profile',{
   method:'POST',headers:{'Content-Type':'application/json'},body:key,
   credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal
  }).then(readAiReport),controller.signal);
  profileRequest={key,controller,promise};
 }
 let delivery;
 try{delivery=await profileRequest.promise;}
 catch(error){
  if(version!==renderVersion)return;
  profileRequest=null;loader.replaceWith(status);status.textContent=error.message==='Failed to fetch'?'네트워크 연결을 확인해 주세요.':error.message;
  if(error.name!=='AbortError')window.sajuAiFailed?.('profile',error.status,false);
  const retry=make(host,'button','AI 풀이 다시 받기');retry.type='button';retry.onclick=render;return;
 }
 if(version!==renderVersion)return;
 loader.replaceWith(status);
 status.textContent='전통 명리의 상징으로 읽은 참고용 풀이입니다.';
 const reading=delivery.report;
 const nav=make(host,'div','');
 nav.className='reading-tabs';nav.setAttribute('role','tablist');nav.setAttribute('aria-label','내 사주 풀이 주제');
 const buttons=[],panels=[];
 function select(index,focus=false){
  buttons.forEach((button,i)=>{button.setAttribute('aria-selected',String(i===index));button.tabIndex=i===index?0:-1;panels[i].hidden=i!==index;});
  if(focus)buttons[index].focus();
 }
 for(const label of ['원국','성격','연애','재물·직업','대운','세운','매운 분석','학설 비교','마지막 평가']){
   if(!reading[label]?.length)continue;
   const index=buttons.length;
   const button=make(nav,'button',label);button.type='button';button.id='reading-tab-'+index;
   button.setAttribute('role','tab');button.setAttribute('aria-controls','reading-pane-'+index);
   const current=make(host,'section','');current.dataset.label=label;current.className='reading-pane';current.id='reading-pane-'+index;
   current.setAttribute('role','tabpanel');current.setAttribute('aria-labelledby',button.id);current.tabIndex=0;
   buttons.push(button);panels.push(current);
   button.onclick=()=>{select(index);window.sajuAnalyticsTopic?.(label);};
   button.onkeydown=e=>{
    const last=buttons.length-1;
    const next={ArrowLeft:(index+last)%buttons.length,ArrowRight:(index+1)%buttons.length,Home:0,End:last}[e.key];
    if(next!==undefined){e.preventDefault();select(next,true);window.sajuAnalyticsTopic?.(buttons[next].textContent);}
   };
   for(const [rowIndex,{title,text}] of reading[label].entries()){
    make(current,'h3',displayText(title));
    const body=displayText(text);
    formatReading(make(current,'p',''),label==='연애'?relationshipText(body,displayText(title),rowIndex):body);
   }
 }
 select(0);
 window.sajuAiPresented?.('profile',delivery);
 if(!profileRequest.counted){
  profileRequest.counted=true;
  host.dispatchEvent(new Event('ai-profile-ready'));
 }
}
host.addEventListener('classic-reading',render);render();

import {report} from './daily-editorial.js?v=light-paper1';
import {annualReport} from './annual-editorial.js?v=annual-hard1';

function connectEdition(annual){
 const host=document.getElementById(annual?'annual-edition':'daily-edition');
 const view=document.getElementById(annual?'new-year-view':'daily-view');
 const root=(annual?host:document.getElementById('edition-content')).attachShadow({mode:'open'});
 let active;
 async function renderEdition(){
  if(!host.readingData||view.hidden)return;
  const data={...host.readingData,sex:document.getElementById('classic-sex').value};
  const {birth,solarBirthDate,episodeDate}=data.result;
  if(annual)data.focus=document.getElementById('roast-focus').selectedOptions[0].textContent;
  const kind=annual?'annual':'daily';
  if(active?.source===data.result&&active.sex===data.sex&&active.focus===data.focus){
   window.sajuAiPresented?.(kind,active.delivery);
   return;
  }
  const current={source:data.result,sex:data.sex,focus:data.focus};
  let basicReport, delivery;
  const previous=active;
  active=current;
  try{
   let facts;
   const receive=value=>{facts=value;};
   const html=annual?annualReport(data,receive):report(data,episodeDate,receive);
   const doc=new DOMParser().parseFromString(html,'text/html');
   doc.querySelector('style').append(' .reading-line{display:block}.reading-line+.reading-line{margin-top:.65em}.sheet .area h3,.sheet .panel h2{margin-bottom:.7em;padding-bottom:.4em;border-bottom:1px solid #dfd5c6}.sheet .area h3{font-size:1.15rem}.sheet p{line-height:1.8}:host{color-scheme:only light}@media(max-width:700px){.sheet .intro p,.sheet .area p,.sheet .band p,.sheet .month-note dd{font-size:1rem;line-height:1.8}.sheet .band article{background:#fffdf8}}');
   if(facts){
    const year=annual?2027:Number(episodeDate.slice(0,4));
    const body=JSON.stringify({age:year-Number(solarBirthDate.slice(0,4)),pillars:['year','month','day','hour'].map(k=>birth[k]?.hangul??null),...facts});
    current.key=body;
    const status=readingLoader(annual?'원국과 대운을 바탕으로 2027년 월별 흐름을 살펴보고 있어요.':'오늘의 기본 운세를 먼저 읽어보세요. 상세 풀이가 완성되면 바로 표시돼요.');
    root.replaceChildren(status);
    {
     const style=document.createElement('style');
     style.textContent=(doc.querySelector('style')?.textContent||'').replace(/(^|[}])body\{/g,'$1:host{');
     basicReport=document.createDocumentFragment();
     basicReport.append(style,...Array.from(doc.body.children,node=>node.cloneNode(true)));
     if(!annual)root.append(basicReport);
    }
    current.promise=previous?.key===body?previous.promise:cachedReading(annual?'annual':'daily',body,()=>window.sajuVerifiedFetch('https://saju-proxy.jjinbee614.workers.dev/'+(annual?'annual':'daily'),{
     method:'POST',headers:{'Content-Type':'application/json'},body,credentials:'omit',referrerPolicy:'no-referrer'
    }).then(readAiReport));
    delivery=await current.promise;
    const raw=delivery.report;
    if(active!==current)return;
    const reading=Object.fromEntries(Object.entries(raw).map(([key,value])=>[key,typeof value==='string'?displayText(value):value]));
    doc.querySelector('.intro h1').textContent=reading['제목'];
    doc.querySelector('.intro p').textContent=reading['총평'];
    const fields=annual?['직업','재물','가족','건강']:['재물','연애','직업','건강'];
    doc.querySelectorAll('.area').forEach((area,i)=>{
     const detail=reading[fields[i]];
     // A saved AI response may contain an omission notice in a required field.
     // Keep the calculated interpretation and its explanation together in that case.
     if(typeof detail!=='string'||!detail.trim()||/(?:생략|누락)(?:합니다|했습니다|됩니다|되었습니다|됐습니다|합니다만|할게요)|(?:풀이|내용|정보|자료|항목)(?:이|가|은|는)?\s*(?:없습니다|미제공|제공되지 않)|^(?:생략|해당\s*없음|N\/A)[.!]?$/iu.test(detail.trim()))return;
     area.querySelector('p').textContent=detail;
     area.querySelector('.why')?.remove();
    });
    doc.querySelectorAll('.band article').forEach((area,i)=>{
     const paragraphs=area.querySelectorAll('p');
     paragraphs[paragraphs.length-1].textContent=reading['구간'+(i+1)];
     area.querySelector('small')?.remove();
    });
    if(!annual){
     const caution=doc.querySelector('.daily-caution');
     caution.querySelectorAll('li').forEach((li,i)=>{li.textContent=reading['피할행동'+(i+1)];});
     caution.querySelector('p').textContent=reading['한줄ROAST'];
    }
    if(annual){
     doc.querySelectorAll('.month-note').forEach((note,i)=>{
      const month=(i+1)+'월';
      const interpretation=doc.createElement('p');
      interpretation.textContent=reading[month+'근거'];
      note.querySelector('p').after(interpretation);
      note.querySelectorAll('dd').forEach((dd,j)=>{dd.textContent=reading[month+['재물','직장','가족'][j]];});
     });
     doc.querySelectorAll('.sheet > .panel > p').forEach(p=>{
      const label=p.querySelector('b');
      if(label)p.replaceChildren(label,' '+reading[parseInt(label.textContent,10)+'월근거']);
     });
     function sectionBefore(anchor,title,lines,list=false){
      const panel=doc.createElement('section');panel.className='panel';
      const heading=doc.createElement('h2');heading.textContent=title;panel.append(heading);
      const parent=list?doc.createElement('ol'):panel;
      if(list)panel.append(parent);
      for(const line of lines){
       const el=doc.createElement(list?'li':'p');el.textContent=line;parent.append(el);
      }
      anchor.before(panel);
     }
     const first=doc.querySelector('.sheet > .two'),foot=doc.querySelector('.sheet > footer');
     sectionBefore(first,'올해의 구조',[reading['연간구조']]);
     sectionBefore(first,'1월 · 병오년을 마무리하는 달',[reading['1월마무리']]);
     sectionBefore(foot,'올해 경계할 자기파괴적 습관 3가지',[1,2,3].map(i=>reading['습관'+i]),true);
     sectionBefore(foot,'올해의 현실 행동 전략 5가지',[1,2,3,4,5].map(i=>reading['전략'+i]),true);
     sectionBefore(foot,'올해의 한 줄 ROAST',[reading['최종ROAST']]);
    }
   }
   for(const el of doc.querySelectorAll('.intro p,.area p,.band article p:last-of-type,.sheet > .panel > p,.month-note dd,.month-note p,.daily-caution p,.daily-caution li,.sheet > .panel > ol > li')){
    if(!el.childElementCount && el.textContent.trim())formatReading(el,el.textContent);
   }
   const style=document.createElement('style');style.textContent=(doc.querySelector('style')?.textContent||'').replace(/(^|[}])body\{/g,'$1:host{');
   root.replaceChildren(style,...doc.body.children);
   if(delivery){
    current.delivery=delivery;
    if(active===current)window.sajuAiPresented?.(kind,current.delivery);
   }
  }catch(error){
   if(active!==current)return;
   active=null;
   const message=document.createElement('p');message.setAttribute('role','alert');
   message.textContent=error.message==='Failed to fetch'?'연결을 확인한 뒤 다시 시도해 주세요.':error.message;
   const retry=document.createElement('button');retry.type='button';retry.textContent='운세 다시 받기';retry.onclick=renderEdition;
   if(basicReport){
    message.textContent=(annual?'2027년':'오늘의')+' 기본 풀이를 표시합니다. '+message.textContent;
    if(annual)root.replaceChildren(message,retry,basicReport);
    else root.querySelector('.reading-loader').replaceWith(message,retry);
   }else root.replaceChildren(message,retry);
   if(current.promise && !delivery && error.name!=='AbortError'){
    const shown=Boolean(root.querySelector('.sheet')) && !view.hidden && !document.getElementById('result').hidden;
    window.sajuAiFailed?.(kind,error.status,shown);
   }
  }
 }
 host.addEventListener(annual?'annual':'edition',renderEdition);
 renderEdition();
}
connectEdition(false);
connectEdition(true);

const mobileNav = document.querySelector('.pocket-nav');
if (mobileNav) {
 mobileNav.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || document.getElementById('result').hidden || event.metaKey || event.ctrlKey) return;
  const mode = {'#today-input':'mode-daily','#my-saju-input':'mode-profile','#2027-input':'mode-new-year'}[link.hash];
  if (mode) {
   event.preventDefault();
   document.getElementById(mode).click();
  }
 });
 const updateNav = () => {
  const active = document.querySelector('.mode-switch [aria-pressed="true"]')?.id;
  const service = !document.getElementById('home-content').hidden ? '#home'
   : { 'mode-daily':'#today-input', 'mode-profile':'#my-saju-input', 'mode-new-year':'#2027-input' }[active];
  for (const link of mobileNav.querySelectorAll('a')) {
   if (link.hash === service) link.setAttribute('aria-current','page');
   else link.removeAttribute('aria-current');
  }
 };
 const observer = new MutationObserver(updateNav);
 observer.observe(document.getElementById('home-content'), {attributes:true,attributeFilter:['hidden']});
 observer.observe(document.querySelector('.mode-switch'), {subtree:true,attributes:true,attributeFilter:['aria-pressed']});
 updateNav();
}
