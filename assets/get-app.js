/*
 * "Get the app" block: an Android and an iOS card, each with a QR code and a
 * download button. Needs /assets/qrcode.js loaded first.
 *
 * Markup on a page:
 *   <div class="get-app"
 *        data-name="AppName"
 *        data-android="https://play.google.com/..."        (or)
 *        data-android-from="#download a[href$='.apk']"     (reuse the page's APK link,
 *                                                           so a version bump updates the QR too)
 *        data-ios="https://apps.apple.com/app/id...">       (leave empty for "Coming soon")
 *   </div>
 */
(function () {
  var CSS =
    '.ga-wrap{max-width:760px;margin:0 auto;text-align:center}' +
    '.ga-title{margin:0 0 6px}' +
    '.ga-sub{margin:0 0 22px;opacity:.75;font-size:15px}' +
    '.ga-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px}' +
    '.ga-card{background:#fff;color:#14171f;border:1px solid rgba(20,23,31,.10);border-radius:18px;padding:22px 20px 20px;' +
      'box-shadow:0 6px 24px rgba(20,23,31,.08);display:flex;flex-direction:column;align-items:center;gap:14px}' +
    '.ga-plat{display:flex;align-items:center;gap:8px;font-weight:700;font-size:17px;color:#14171f}' +
    '.ga-plat svg{width:22px;height:22px}' +
    '.ga-qr{position:relative;width:168px;height:168px;padding:8px;background:#fff;border-radius:12px;border:1px solid #e6e8ee}' +
    '.ga-qr img,.ga-qr svg{width:100%;height:100%;display:block;image-rendering:pixelated}' +
    '.ga-qr.ga-soon > :first-child{filter:blur(5px);opacity:.35}' +
    '.ga-qr .ga-badge{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;color:#14171f}' +
    '.ga-hint{font-size:12.5px;color:#5b6170;margin:-6px 0 0}' +
    '.ga-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-width:200px;padding:12px 18px;border-radius:12px;' +
      'background:#111;color:#fff !important;font-weight:700;font-size:15px;text-decoration:none !important;transition:transform .12s,opacity .12s}' +
    '.ga-btn:hover{transform:translateY(-1px);opacity:.92}' +
    '.ga-btn.ga-android{background:#1a7f43}' +
    '.ga-btn.ga-off{background:#c9ccd4;color:#4a4f5c !important;cursor:default;pointer-events:none}' +
    '.ga-btn svg{width:18px;height:18px;fill:currentColor}';

  var ICON_ANDROID =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#3DDC84" d="M17.6 9.48l1.84-3.18a.4.4 0 0 0-.69-.4l-1.87 3.23a11.4 11.4 0 0 0-9.76 0L5.25 5.9a.4.4 0 1 0-.69.4L6.4 9.48A10.8 10.8 0 0 0 1 18h22a10.8 10.8 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z"/></svg>';
  var ICON_APPLE =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.37 12.6c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.48.83-.72 0-1.82-.81-3-.79-1.54.02-2.97.9-3.76 2.28-1.6 2.78-.41 6.9 1.15 9.16.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.39 0 1.78.74 2.99.72 1.24-.02 2.02-1.12 2.77-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.4-.92-2.39-3.69zM14.1 5.85c.63-.77 1.06-1.83.94-2.9-.91.04-2.02.61-2.67 1.37-.58.67-1.09 1.76-.96 2.8 1.02.08 2.06-.52 2.69-1.27z"/></svg>';
  var ICON_DL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a1 1 0 0 1 1 1v9.59l3.3-3.3a1 1 0 1 1 1.4 1.42l-5 5a1 1 0 0 1-1.4 0l-5-5a1 1 0 1 1 1.4-1.42l3.3 3.3V4a1 1 0 0 1 1-1zM5 19h14a1 1 0 1 1 0 2H5a1 1 0 1 1 0-2z"/></svg>';

  function qrSvg(text) {
    var qr = qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    return qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function card(platform, icon, url, btnLabel, btnClass, isPlay) {
    var live = !!url;
    var qr = live
      ? '<div class="ga-qr" role="img" aria-label="QR code to download for ' + platform + '">' + qrSvg(url) + '</div>'
      : '<div class="ga-qr ga-soon" aria-hidden="true">' + qrSvg('https://myappscart.com/') + '<span class="ga-badge">Coming soon</span></div>';
    var btn = live
      ? '<a class="ga-btn ' + btnClass + '" href="' + esc(url) + '"' + (isPlay || /^https?:\/\/apps\.apple\.com/.test(url) ? ' target="_blank" rel="noopener"' : '') + '>' +
          (btnClass === 'ga-android' ? ICON_DL : ICON_APPLE) + esc(btnLabel) + '</a>'
      : '<span class="ga-btn ga-off" aria-disabled="true">' + ICON_APPLE + 'Coming soon on App Store</span>';
    return '<div class="ga-card">' +
      '<div class="ga-plat">' + icon + platform + '</div>' + qr +
      (live ? '<p class="ga-hint">Scan with your phone camera</p>' : '<p class="ga-hint">iPhone version is on its way</p>') +
      btn + '</div>';
  }

  function render(el) {
    var android = el.getAttribute('data-android') || '';
    var from = el.getAttribute('data-android-from');
    if (!android && from) {
      var a = document.querySelector(from);
      if (a) android = a.href;
    }
    var ios = (el.getAttribute('data-ios') || '').trim();
    var name = el.getAttribute('data-name') || 'the app';
    var isPlay = /play\.google\.com/.test(android);
    var androidLabel = isPlay ? 'Get it on Google Play' : 'Download for Android';

    el.innerHTML =
      '<div class="ga-wrap">' +
        '<h2 class="ga-title">Get ' + esc(name) + '</h2>' +
        '<p class="ga-sub">Scan the code with your phone camera, or tap the button.</p>' +
        '<div class="ga-grid">' +
          card('Android', ICON_ANDROID, android, androidLabel, 'ga-android', isPlay) +
          card('iPhone &amp; iPad', ICON_APPLE, ios, 'Download on the App Store', 'ga-ios', false) +
        '</div>' +
      '</div>';
  }

  function init() {
    if (typeof qrcode !== 'function') return;
    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);
    var els = document.querySelectorAll('.get-app');
    for (var i = 0; i < els.length; i++) render(els[i]);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
