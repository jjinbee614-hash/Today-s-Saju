// Public publisher identifiers only. An empty placement stays hidden.
(() => {
  const publisher = 'ca-pub-1613270675503511';
  const homeSlot = '9544284576';
  const partnerWidget = 'https://ads-partners.coupang.com/widgets.html?id=1064025&template=carousel&trackingCode=AF8716228&subId=&width=320&height=140&tsource=';

  if (location.protocol !== 'https:' || !['saju-today.com','www.saju-today.com'].includes(location.hostname)) return;
  if (document.querySelector('meta[name="saju-private-qa"]')) return;

  const home = document.getElementById('ad-home-after-ranking');
  if (/^\d{10}$/.test(homeSlot)) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      const unit = document.createElement('ins');
      unit.className = 'adsbygoogle';
      unit.style.display = 'block';
      unit.dataset.adClient = publisher;
      unit.dataset.adSlot = homeSlot;
      unit.dataset.adFormat = 'auto';
      unit.dataset.fullWidthResponsive = 'true';
      home.append(unit);
      const script = document.createElement('script');
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.referrerPolicy = 'no-referrer';
      script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + publisher;
      script.onload = () => (window.adsbygoogle = window.adsbygoogle || []).push({});
      script.onerror = () => { home.hidden = true; };
      document.head.append(script);
    });
    home.hidden = false;
    observer.observe(home);
  }

  const banner = document.getElementById('ad-result-after-reading');
  const widget = document.createElement('iframe');
  widget.src = partnerWidget;
  widget.title = '쿠팡 파트너스 추천 상품 광고';
  widget.width = '320';
  widget.height = '140';
  widget.loading = 'lazy';
  widget.referrerPolicy = 'no-referrer';
  banner.append(widget);
  banner.hidden = false;
})();
