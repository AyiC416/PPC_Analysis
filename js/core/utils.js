/* ════════════════════════════════════════════
   Utility Functions — Amazon PPC Tool
   ════════════════════════════════════════════ */

// ── 数字格式化 ──
const P  = v => (!v || v <= 0) ? '0%' : (v * 100).toFixed(1) + '%';
const M  = v => '$' + (+v || 0).toFixed(0);
const Md = v => '$' + (+v || 0).toFixed(2);
const N  = v => (+v || 0).toLocaleString();

// ── ACOS 颜色判定 ──
const AC = v => v <= 0 ? 'var(--text3)' : v > 0.5 ? 'var(--red)' : v <= 0.25 ? 'var(--green)' : 'var(--yellow)';

// ── 字符串转义（防 XSS） ──
const esc = s => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");

// ── 通用数值清理（去除货币符号、逗号、引号等） ──
function gn(v) {
  if (v === null || v === undefined || v === '') return 0;
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  const s = String(v).replace(/[$€£¥₩%,"'\s]/g, '').replace(/C\$/g, '').trim();
  if (!s || s === '-' || s.toLowerCase() === 'n/a' || s === 'none' || s.toLowerCase() === 'null') return 0;
  const n = parseFloat(s);
  return isFinite(n) ? n : 0;
}

// ── 广告位名称标准化 ──
function placeNorm(raw) {
  const s = String(raw || '').trim();
  if (PLACE_KEYS[s]) return PLACE_KEYS[s];
  const found = Object.entries(PLACE_KEYS).find(([k]) => s === k || s.includes(k) || k.includes(s));
  return found ? found[1] : s;
}

// ── Toast 提示 ──
function toast(msg, type) {
  type = type || 'ok';
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.className = 'toast show ' + (type === 'err' ? 'err' : 'ok');
  clearTimeout(t._timer);
  t._timer = setTimeout(function() { t.className = 'toast'; }, type === 'err' ? 5000 : 3000);
}

// ── 主题切换 ──
function toggleTheme() {
  const h = document.documentElement;
  const isDark = h.getAttribute('data-theme') === 'dark';
  h.setAttribute('data-theme', isDark ? 'light' : 'dark');
  const btn = document.getElementById('theme-btn');
  if (btn) btn.textContent = isDark ? '🌙' : '☀️';
}

// ── 复制功能 ──
function copyText(text, label) {
  const t = String(text || '');
  const doCopy = function() {
    const ta = document.createElement('textarea');
    ta.value = t;
    ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); toast('✓ 已复制：' + (label || t.substring(0, 25))); }
    catch (e) { toast('复制失败，请手动选择', 'err'); }
    document.body.removeChild(ta);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(t).then(function() { toast('✓ 已复制：' + (label || t.substring(0, 25))); }).catch(doCopy);
  } else {
    doCopy();
  }
}

function copyList(items, label) {
  copyText(items.join('\n'), label || (items.length + '条'));
}

// ── HTML 模板辅助 ──

/** 复制按钮 */
function copyBtn(text, small) {
  if (small === undefined) small = true;
  const s = esc(String(text || ''));
  const sz = small ? '10px' : '11px';
  const py = small ? '1px 5px' : '3px 8px';
  return '<button onclick="event.stopPropagation();copyText(\'' + s + '\')" title="复制" style="flex-shrink:0;background:transparent;border:1px solid var(--border2);color:var(--text3);border-radius:4px;padding:' + py + ';font-size:' + sz + ';cursor:pointer;font-family:var(--sans);transition:all 0.12s;line-height:1.4" onmouseover="this.style.borderColor=\'var(--accent)\';this.style.color=\'var(--accent)\'" onmouseout="this.style.borderColor=\'var(--border2)\';this.style.color=\'var(--text3)\'">⎘</button>';
}

/** 综合标签 HTML */
function tagH(label, sm) {
  if (sm === undefined) sm = true;
  const c = (PT[label]) || { color: '#6b7280', icon: '' };
  const sz = sm ? '10px' : '12px';
  return '<span style="display:inline-flex;align-items:center;gap:2px;font-size:' + sz + ';font-weight:700;padding:2px 7px;border-radius:4px;border:1px solid ' + c.color + '40;background:' + c.color + '14;color:' + c.color + '">' + (c.icon || '') + ' ' + label + '</span>';
}

/** 维度标签 HTML */
function dimTagH(label, map, small) {
  if (small === undefined) small = true;
  const c = (map[label]) || { color: '#6b7280', icon: '' };
  const sz = small ? '9px' : '10px';
  return '<span style="display:inline-flex;align-items:center;gap:2px;font-size:' + sz + ';font-weight:600;padding:1px 6px;border-radius:3px;border:1px solid ' + c.color + '35;background:' + c.color + '10;color:' + c.color + '">' + (c.icon || '') + ' ' + label + '</span>';
}

/** 匹配类型 HTML */
function matchH(t) {
  return '<span class="perf-tag MT_' + t + '" style="font-size:10px;padding:1px 5px">' + t + '</span>';
}

/** 置信度图标 */
function confBadge(conf) {
  if (!conf) return '';
  return '<span style="font-size:9px;font-family:var(--mono);color:' + conf.color + ';opacity:0.8" title="数据置信度' + conf.level + (conf.note ? '：' + conf.note : '') + '">' + conf.icon + '</span>';
}

// ── 通用元素开关 ──
function toggleEl(id) {
  const e = document.getElementById(id);
  if (e) e.style.display = e.style.display === 'none' ? 'block' : 'none';
}

// ── 货币格式化（基于当前站点） ──
function MCur(v) {
  const s = (SITE_CONFIGS[activeSite] && SITE_CONFIGS[activeSite].symbol) || '$';
  return s + (+v || 0).toFixed(0);
}

function MdCur(v) {
  const s = (SITE_CONFIGS[activeSite] && SITE_CONFIGS[activeSite].symbol) || '$';
  return s + (+v || 0).toFixed(2);
}

// ── 聚合统计 ──
function aggStats(kws) {
  const s = { impressions: 0, clicks: 0, spend: 0, sales: 0, orders: 0 };
  kws.forEach(function(k) {
    s.impressions += k.impressions;
    s.clicks += k.clicks;
    s.spend += k.spend;
    s.sales += k.sales;
    s.orders += k.orders;
  });
  s.ctr = s.impressions > 0 ? s.clicks / s.impressions : 0;
  s.cvr = s.clicks > 0 ? s.orders / s.clicks : 0;
  s.acos = s.sales > 0 ? s.spend / s.sales : (s.spend > 0 ? 999 : 0);
  s.cpc = s.clicks > 0 ? s.spend / s.clicks : 0;
  return s;
}

function cntTags(kws) {
  const t = {};
  kws.forEach(function(k) { t[k.tag] = (t[k.tag] || 0) + 1; });
  return t;
}
