(() => {
  const query = new URLSearchParams(location.search);
  if (location.protocol !== 'https:' || !['saju-today.com', 'www.saju-today.com'].includes(location.hostname)
      || query.get('analytics') === 'off' || navigator.globalPrivacyControl === true
      || document.querySelector('meta[name="saju-private-qa"]')) return;

  // The Google loader can send an initial hit using the unmodified document URL.
  // Only load it on known public routes and campaign values.
  const campaignValues={utm_source:['youtube','tiktok','littly'],utm_medium:['social','referral','bio'],
    utm_campaign:['profile','newyear','daily','bio']};
  if ([...query].some(([key,value])=>!Object.hasOwn(campaignValues,key)||!campaignValues[key].includes(value.toLowerCase()))) return;
  if (location.hash && !['#home','#today-input','#my-saju-input','#2027-input','#home-ranking',
    '#calculation-guide','#annual-view','#profile-year','#age-view'].includes(location.hash)) return;
  const id = 'G-ENR3NFEQ73';
  window.dataLayer = window.dataLayer || [];
  function tag() { window.dataLayer.push(arguments); }
  const base = 'https://saju-today.com/';
  let referrer = '';
  try { referrer = new URL(document.referrer).origin; } catch {}
  const config = {send_page_view: false, page_location: base, page_referrer: referrer,
    allow_google_signals: false, allow_ad_personalization_signals: false};
  const social = query.get('utm_source')?.toLowerCase();
  if (['youtube', 'tiktok', 'littly'].includes(social)) {
    config.campaign_source = social;
    config.campaign_medium = 'referral';
  }
  tag('set', {...config, send_page_view:false});
  tag('js', new Date());
  const loader = document.createElement('script');
  loader.async = true;
  loader.referrerPolicy = 'origin';
  loader.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.append(loader);

  const names = {daily:'오늘의 운세', profile:'내 사주 보기', 'new-year':'2027 신년운세'};
  let screen;
  let endObserver;
  let displayedDelivery;
  window.sajuAnalyticsView = (service, stage) => {
    if (!(service === 'home' && stage === 'home') &&
        !(Object.hasOwn(names, service) && ['input','result'].includes(stage))) return;
    const path = stage === 'home' ? '' : service + '/' + stage;
    if (screen === path) return;
    const initial = screen === undefined;
    screen = path;
    displayedDelivery = undefined;
    endObserver?.disconnect();
    const page = {page_title: stage === 'home' ? '오늘의 사주 홈' : names[service] + (stage === 'result' ? ' 결과' : ' 입력'),
      page_location: base + path, page_referrer: referrer};
    tag('set', page);
    if (initial) tag('config', id, {...config, ...page, send_page_view:false});
    tag('event', 'page_view', {...page, send_to:id});
    referrer = page.page_location;
    if (stage !== 'result') return;
    tag('event', 'reading_viewed', {send_to:id, content_type:service});
    const result = document.getElementById('result');
    let scrolled = false;
    const observeEnd = () => {
      if (screen !== path || result.hidden) return;
      if (scrolled && result.getBoundingClientRect().bottom <= innerHeight + 2) {
        tag('event', 'reading_end_reached', {send_to:id, content_type:service});
        removeEventListener('scroll', observeEnd);
      }
      scrolled = true;
    };
    addEventListener('scroll', observeEnd, {passive:true});
    endObserver = {disconnect: () => removeEventListener('scroll', observeEnd)};
  };
  const serviceNames = {profile:'profile', daily:'daily', annual:'new-year'};
  window.sajuAiFailed = (kind, status, fallbackShown) => {
    const service = serviceNames[kind];
    if (!service) return;
    const event = status === 429 ? 'ai_reading_limit_reached' : 'ai_reading_request_failed';
    tag('event', event, {send_to:id, content_type:service, fallback_shown:fallbackShown ? 'yes' : 'no'});
  };
  const presented = new WeakSet();
  window.sajuAiCompleted = kind => {
    const service = serviceNames[kind];
    if (service) tag('event', 'ai_reading_completed', {send_to:id, content_type:service, reading_source:'generated'});
  };
  window.sajuAiPresented = (kind, delivery) => {
    const service = serviceNames[kind];
    if (!delivery || screen !== service + '/result' || displayedDelivery === delivery) return;
    displayedDelivery = delivery;
    if (!delivery.generated || presented.has(delivery)) {
      tag('event', 'ai_reading_reopened', {send_to:id, content_type:service, reading_source:'saved'});
    }
    presented.add(delivery);
  };
  const topics = {'원국':'chart','성격':'personality','연애':'relationships','재물·직업':'career_money',
    '대운':'decades','세운':'years','매운 분석':'roast','학설 비교':'theories','마지막 평가':'summary'};
  window.sajuAnalyticsTopic = label => {
    if (screen === 'profile/result' && Object.hasOwn(topics,label))
      tag('event','select_content',{send_to:id,content_type:'profile_topic',item_id:topics[label]});
  };
})();
