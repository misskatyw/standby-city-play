/* 《待機城》v3 bridge: lets the level pages run inside the 3D city's level overlay.
 * - Reports finished levels (standby_done_* keys) to the city so it can light the stop.
 * - Every "back to menu" link closes the overlay instead (label from ?back=).
 * - Cross-level "下一關" links are hidden: in v3 you walk to the next landmark yourself.
 * - Inside the telescope hub (e1 → tel_*) the telescope links keep working (?hub=1).
 * Standalone (not in an iframe) the pages behave as before. No network calls.
 */
(function () {
  var inCity = window.parent && window.parent !== window;
  if (!inCity) return;
  var params = new URLSearchParams(location.search);
  var hub = params.get('hub') === '1';
  var back = params.get('back') || '返海旁';
  var muted = params.get('muted') === '1';
  var page = (location.pathname.split('/').pop() || '').replace(/\?.*$/, '');
  var isHub = page === 'e1.html';

  function post(msg) {
    try { window.parent.postMessage(msg, location.origin); } catch (_) {}
  }
  function close() { post({ type: 'standby:close', page: page }); }

  try {
    var origSet = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      origSet.call(this, k, v);
      if (/^standby_done_/.test(String(k))) post({ type: 'standby:done', key: String(k), page: page });
    };
  } catch (_) {}

  function withParams(href, extra) {
    var u = new URL(href, location.href);
    u.searchParams.set('back', back);
    if (muted) u.searchParams.set('muted', '1');
    if (extra) for (var k in extra) u.searchParams.set(k, extra[k]);
    return u.pathname.split('/').pop() + u.search;
  }

  function target(href) {
    if (!href) return '';
    if (/(^|\/)index\.html/.test(href)) return 'menu';
    if (/(^|\/)e1\.html/.test(href)) return 'hub';
    if (/\.html/.test(href)) return 'level';
    return '';
  }

  function patchLinks() {
    var links = document.querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      if (a.dataset.v3) continue;
      a.dataset.v3 = '1';
      var href = a.getAttribute('href');
      var t = target(href);
      if (t === 'menu' || (t === 'hub' && !hub && !isHub)) {
        a.dataset.v3close = '1';
        a.textContent = a.classList.contains('pill') ? '← ' + back : back;
      } else if (t === 'hub') {
        a.setAttribute('href', withParams(href, { hub: '1' }));
      } else if (t === 'level') {
        if (isHub) a.setAttribute('href', withParams(href, { hub: '1' }));
        else a.style.display = 'none';
      }
    }
  }

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (a && a.dataset.v3close === '1') {
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  }, true);

  // e1's back button is a <button> that navigates to index.html (→ closes); keep its label in step.
  function relabelBackButton() {
    var b = document.getElementById('backBtn');
    if (!b) return;
    var fix = function () { if (b.textContent === '← 選單') b.textContent = '← ' + back; };
    fix();
    try { new MutationObserver(fix).observe(b, { childList: true, characterData: true, subtree: true }); } catch (_) {}
  }

  function ready() {
    patchLinks();
    relabelBackButton();
    if (muted) {
      var m = document.getElementById('muteBtn');
      if (m && !m.dataset.v3muted) { m.dataset.v3muted = '1'; m.click(); }
    }
    post({ type: 'standby:ready', page: page });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
  // Some pages add links later (completion modals are static, but be safe).
  window.addEventListener('load', patchLinks);
})();
