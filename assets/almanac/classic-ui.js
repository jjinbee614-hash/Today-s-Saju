import {cityClock,interpret} from './classic-reading.js?v=64fc47cd0b';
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
function render(){
 if(!host.readingData)return;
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
 const nav=make(host,'div','');
 nav.className='reading-tabs';nav.setAttribute('role','tablist');nav.setAttribute('aria-label','내 사주 풀이 주제');
 const groups=[
  ['원국',/^원국/],['성격',/^성격/],['연애',/^연애/],['재물·직업',/^(돈|직업) ·/],
  ['대운',/^대운 ·/],['세운',/^세운 ·/],['마지막 평가',/^마지막 평가/]
 ];
 const buttons=[],panels=[];
 function select(index,focus=false){
  buttons.forEach((button,i)=>{button.setAttribute('aria-selected',String(i===index));button.tabIndex=i===index?0:-1;panels[i].hidden=i!==index;});
  if(focus)buttons[index].focus();
 }
 let current;
 for(const [title,text] of interpret(birth,cycle,Number(episodeDate.slice(0,4)),Number(solarBirthDate.slice(0,4)),host.readingData.tenGod)){
  const match=groups.find(([,start])=>start.test(title));
  if(!current||match && current.dataset.label!==match[0]){
   const index=buttons.length,label=match?.[0]||'원국';
   const button=make(nav,'button',label);button.type='button';button.id='reading-tab-'+index;
   button.setAttribute('role','tab');button.setAttribute('aria-controls','reading-pane-'+index);
   current=make(host,'section','');current.dataset.label=label;current.className='reading-pane';current.id='reading-pane-'+index;
   current.setAttribute('role','tabpanel');current.setAttribute('aria-labelledby',button.id);current.tabIndex=0;
   buttons.push(button);panels.push(current);
   button.onclick=()=>select(index);
   button.onkeydown=e=>{
    const last=buttons.length-1;
    const next={ArrowLeft:(index+last)%buttons.length,ArrowRight:(index+1)%buttons.length,Home:0,End:last}[e.key];
    if(next!==undefined){e.preventDefault();select(next,true);}
   };
  }
  make(current,'h3',title);make(current,'p',text);
 }
 select(0);
}
host.addEventListener('classic-reading',render);render();

import {report} from './daily-editorial.js';
const edition=document.getElementById('daily-edition');
const dateField=document.getElementById('edition-date');
const output=document.getElementById('edition-content').attachShadow({mode:'open'});
let downloadUrl, lastDefault;
function showEdition(){
 const data=edition.readingData;
 if(!data)return;
 if(lastDefault!==data.result.episodeDate){
  dateField.value=data.result.episodeDate;
  lastDefault=data.result.episodeDate;
 }
 const date=dateField.value||lastDefault;
 const file=document.getElementById('edition-file');
 if(downloadUrl)URL.revokeObjectURL(downloadUrl);
 file.removeAttribute('href');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<'1940-01-01'||date>'2030-12-31'){
  output.textContent='조회 날짜는 1940~2030년 안에서 선택해 주세요.';return;
 }
 const html=report({...data,sex:document.getElementById('classic-sex').value},date);
 const doc=new DOMParser().parseFromString(html,'text/html');
 const style=document.createElement('style');style.textContent=(doc.querySelector('style')?.textContent||'').replace(/(^|[}])body\{/g,'$1:host{');
 output.replaceChildren(style,...doc.body.children);
 downloadUrl=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
 file.href=downloadUrl;file.download='오늘의 운세 '+date+'.html';
}
dateField.min='1940-01-01';dateField.max='2030-12-31';
edition.addEventListener('edition',showEdition);
dateField.addEventListener('change',showEdition);
showEdition();

const annualHost=document.getElementById('annual-edition');
if(annualHost){
 const {annualReport}=await import('./annual-editorial.js?v=49e19b07ff');
 const root=annualHost.attachShadow({mode:'open'});
 let link;
 function renderAnnual(){
  if(!annualHost.readingData)return;
  const html=annualReport({...annualHost.readingData,sex:document.getElementById('classic-sex').value});
  const doc=new DOMParser().parseFromString(html,'text/html');
  const style=document.createElement('style');
  style.textContent=(doc.querySelector('style')?.textContent||'').replace(/(^|[}])body\{/g,'$1:host{');
  root.replaceChildren(style,...doc.body.children);
  if(link)URL.revokeObjectURL(link);
  link=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
  document.getElementById('annual-download').href=link;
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
