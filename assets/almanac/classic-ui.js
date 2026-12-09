import {cityClock} from './classic-reading.js?v=da8cebcb64';
import {autoChart} from './classic-cycles.js';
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
 const key=JSON.stringify(chart);
 const status=make(host,'p','원국과 대운·세운을 함께 읽고 있습니다. 풀이가 완성되면 일곱 주제로 열립니다.');
 status.setAttribute('role','status');
 if(profileRequest?.key!==key){
  profileRequest?.controller.abort();
  const controller=new AbortController();
  const promise=fetch('https://saju-proxy.jjinbee614.workers.dev/profile',{
   method:'POST',headers:{'Content-Type':'application/json'},body:key,
   credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal
  }).then(async response=>{
   const data=await response.json();
   if(!response.ok||!data.report)throw new Error(data.error||'AI 풀이를 불러오지 못했습니다.');
   return data.report;
  });
  profileRequest={key,controller,promise};
 }
 let reading;
 try{reading=await profileRequest.promise;}
 catch(error){
  if(version!==renderVersion)return;
  profileRequest=null;status.textContent=error.message==='Failed to fetch'?'네트워크 연결을 확인해 주세요.':error.message;
  const retry=make(host,'button','AI 풀이 다시 받기');retry.type='button';retry.onclick=render;return;
 }
 if(version!==renderVersion)return;
 status.textContent='OpenAI가 계산된 명식을 바탕으로 생성한 전통 명리 풀이입니다.';
 const nav=make(host,'div','');
 nav.className='reading-tabs';nav.setAttribute('role','tablist');nav.setAttribute('aria-label','내 사주 풀이 주제');
 const buttons=[],panels=[];
 function select(index,focus=false){
  buttons.forEach((button,i)=>{button.setAttribute('aria-selected',String(i===index));button.tabIndex=i===index?0:-1;panels[i].hidden=i!==index;});
  if(focus)buttons[index].focus();
 }
 for(const label of ['원국','성격','연애','재물·직업','대운','세운','마지막 평가']){
   const index=buttons.length;
   const button=make(nav,'button',label);button.type='button';button.id='reading-tab-'+index;
   button.setAttribute('role','tab');button.setAttribute('aria-controls','reading-pane-'+index);
   const current=make(host,'section','');current.dataset.label=label;current.className='reading-pane';current.id='reading-pane-'+index;
   current.setAttribute('role','tabpanel');current.setAttribute('aria-labelledby',button.id);current.tabIndex=0;
   buttons.push(button);panels.push(current);
   button.onclick=()=>select(index);
   button.onkeydown=e=>{
    const last=buttons.length-1;
    const next={ArrowLeft:(index+last)%buttons.length,ArrowRight:(index+1)%buttons.length,Home:0,End:last}[e.key];
    if(next!==undefined){e.preventDefault();select(next,true);}
   };
   for(const {title,text} of reading[label]){make(current,'h3',title);make(current,'p',text);}
 }
 select(0);
 if(!profileRequest.counted){
  profileRequest.counted=true;
  host.dispatchEvent(new Event('ai-profile-ready'));
 }
}
host.addEventListener('classic-reading',render);render();

import {report} from './daily-editorial.js';
const edition=document.getElementById('daily-edition');
const output=document.getElementById('edition-content').attachShadow({mode:'open'});
function showEdition(){
 const data=edition.readingData;
 if(!data)return;
 const date=data.result.episodeDate;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<'1940-01-01'||date>'2030-12-31'){
  output.textContent='오늘의 운세는 1940~2030년 날짜를 지원합니다.';return;
 }
 const html=report({...data,sex:document.getElementById('classic-sex').value},date);
 const doc=new DOMParser().parseFromString(html,'text/html');
 const style=document.createElement('style');style.textContent=(doc.querySelector('style')?.textContent||'').replace(/(^|[}])body\{/g,'$1:host{');
 output.replaceChildren(style,...doc.body.children);
}
edition.addEventListener('edition',showEdition);
showEdition();

const annualHost=document.getElementById('annual-edition');
if(annualHost){
 const {annualReport}=await import('./annual-editorial.js?v=49e19b07ff');
 const root=annualHost.attachShadow({mode:'open'});
 function renderAnnual(){
  if(!annualHost.readingData)return;
  const html=annualReport({...annualHost.readingData,sex:document.getElementById('classic-sex').value});
  const doc=new DOMParser().parseFromString(html,'text/html');
  const style=document.createElement('style');
  style.textContent=(doc.querySelector('style')?.textContent||'').replace(/(^|[}])body\{/g,'$1:host{');
  root.replaceChildren(style,...doc.body.children);
 }
 annualHost.addEventListener('annual',renderAnnual);
 renderAnnual();
}

const mobileNav = document.querySelector('.pocket-nav');
if (mobileNav) {
 mobileNav.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || document.getElementById('result').hidden || event.metaKey || event.ctrlKey) return;
  const mode = {'#today-input':'mode-daily','#my-saju-input':'mode-profile'}[link.hash];
  if (mode) {
   event.preventDefault();
   document.getElementById(mode).click();
  }
 });
 const updateNav = () => {
  const active = document.querySelector('.mode-switch [aria-pressed="true"]')?.id;
  const service = !document.getElementById('home-content').hidden ? '#home'
   : { 'mode-daily':'#today-input', 'mode-profile':'#my-saju-input' }[active];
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
