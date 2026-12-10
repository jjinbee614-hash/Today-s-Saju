// Load the managed challenge only when an AI reading is requested.
(() => {
  const api = 'https://saju-proxy.jjinbee614.workers.dev';
  let loader;
  function loadWidget() {
    if (window.turnstile) return Promise.resolve();
    if (!loader) loader = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const fail = () => {
        clearTimeout(timer);
        script.remove();
        loader = null;
        reject(new Error('보안 확인을 불러오지 못했습니다. 연결을 확인하고 다시 시도해 주세요.'));
      };
      const timer = setTimeout(fail, 20000);
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.onload = () => { clearTimeout(timer); resolve(); };
      script.onerror = fail;
      document.head.append(script);
    });
    return loader;
  }
  let sitekey;
  async function getKey() {
    if (sitekey) return sitekey;
    const response = await fetch(api + '/turnstile-config', {credentials:'omit'});
    if (!response.ok) throw Error('보안 확인을 준비 중입니다. 잠시 후 다시 시도해 주세요.');
    const config = await response.json();
    if (!config.sitekey) throw Error('보안 확인 설정이 필요합니다.');
    sitekey = config.sitekey;
    return sitekey;
  }
  window.sajuVerifiedFetch = async function(url, options) {
    const target = new URL(url);
    if (target.origin !== api) throw Error('운세 요청 주소를 확인해 주세요.');
    const action = target.pathname.slice(1) || 'legacy';
    const [key] = await Promise.all([getKey(),loadWidget()]);
    const container = document.createElement('div');
    Object.assign(container.style,{position:'fixed',bottom:'1rem',left:'50%',transform:'translateX(-50%)',zIndex:2147483647});
    document.body.append(container);
    let widget, timer;
    try {
      const token = await new Promise((resolve,reject) => {
        const fail = () => reject(new Error('보안 확인을 완료하지 못했습니다. 다시 시도해 주세요.'));
        timer = setTimeout(fail,120000);
        widget = turnstile.render(container,{sitekey:key,action,appearance:'interaction-only',
          callback:resolve,'error-callback':fail,'expired-callback':fail,'timeout-callback':fail});
      });
      const headers = new Headers(options.headers);
      headers.set('X-Saju-Verification',token);
      return fetch(url,{...options,headers});
    } finally {
      clearTimeout(timer);
      if (widget != null) turnstile.remove(widget);
      container.remove();
    }
  };
})();
