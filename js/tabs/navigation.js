/* ════════════════════════════════════════════
   Tabs — 页面切换与导航
   ════════════════════════════════════════════ */

function showTab(t, btn) {
  ['action', 'overview', 'campaigns', 'keywords', 'targeting', 'asinreport', 'asin', 'budget', 'placement', 'ai'].forEach(function(n) {
    var e = document.getElementById('tab-' + n); if (e) e.style.display = n === t ? 'block' : 'none';
  });
  document.querySelectorAll('.hdr-tab').forEach(function(b) { b.classList.remove('on'); });
  if (btn) btn.classList.add('on');
  if (t === 'keywords') renderKwTab();
  if (t === 'asinreport') renderAsinReport();
  if (t === 'ai') renderAiTab();
}

function goCamp(name) {
  selCamp = name; selAdg = null; kwTag = '全部'; kwExpIdx = null; kwPage = 1;
  renderSidebar();
  showTab('keywords', document.querySelector('.hdr-nav .hdr-tab:nth-child(4)'));
  renderKwTab();
}

function goAdg(adg) { selAdg = adg; kwTag = '全部'; kwExpIdx = null; kwPage = 1; renderKwTab(); }
