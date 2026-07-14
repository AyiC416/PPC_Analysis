/* ════════════════════════════════════════════
   Features — Settings, Negation, Warnings, Sidebar, Site Switcher
   ════════════════════════════════════════════ */

// ════════════════════════════════
// SETTINGS MODAL
// ════════════════════════════════
function showSettings() {
  const b = document.getElementById('settings-body');
  const row = function(label, key, min, max, step, isPercent, hint) {
    const val = isPercent ? Math.round(CFG[key] * 100) : CFG[key];
    return '<div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--border)">' +
      '<div style="flex:1;min-width:0"><div style="font-size:12px;font-weight:600;color:var(--text)">' + label + '</div>' +
      (hint ? '<div style="font-size:10px;color:var(--text3);margin-top:2px">' + hint + '</div>' : '') + '</div>' +
      '<div style="display:flex;align-items:center;gap:6px;flex-shrink:0">' +
      '<input type="number" id="cfg_' + key + '" value="' + val + '" min="' + min + '" max="' + max + '" step="' + step + '" style="width:72px;text-align:center;background:var(--input-bg);border:1px solid var(--border2);color:var(--text);border-radius:5px;padding:4px 6px;font-size:12px;font-family:var(--mono)">' +
      '<span style="font-size:11px;color:var(--text3)">' + (isPercent ? '%' : '') + '</span></div></div>';
  };
  b.innerHTML =
    '<div style="font-size:10px;font-weight:700;color:var(--accent);letter-spacing:0.8px;text-transform:uppercase;margin-bottom:8px">📊 品类 ACOS 基准</div>' +
    row('目标 ACOS（分析基准线）', 'targetAcos', 1, 100, 1, true, '词ACOS低于此值=健康') +
    row('优秀 ACOS（利润奶牛线）', 'goodAcos', 1, 100, 1, true, '低于此值=利润奶牛') +
    row('亏损线（超过此值=纯烧钱）', 'maxAcos', 1, 200, 1, true, '超过此值必须处理') +
    '<div style="font-size:10px;font-weight:700;color:var(--accent);letter-spacing:0.8px;text-transform:uppercase;margin:14px 0 8px">🔄 转化率基准</div>' +
    row('目标 CVR（稳定转化门槛）', 'targetCvr', 0.1, 20, 0.1, true, 'CVR高于此值=稳定转化') +
    row('优秀 CVR（高效转化王门槛）', 'goodCvr', 1, 30, 0.5, true, 'CVR高于此值=高效转化王') +
    '<div style="font-size:10px;font-weight:700;color:var(--accent);letter-spacing:0.8px;text-transform:uppercase;margin:14px 0 8px">📏 样本量置信门槛</div>' +
    row('最少点击数（低于此=浅尝辄止）', 'minClicks', 1, 50, 1, false, '建议10-20次') +
    row('最少展示数（低于此=冷启动）', 'minImpressions', 50, 2000, 50, false, '建议200次') +
    row('最少花费 $（低于此=零花费）', 'minSpend', 1, 50, 1, false, '建议$5') +
    '<div style="font-size:10px;font-weight:700;color:var(--accent);letter-spacing:0.8px;text-transform:uppercase;margin:14px 0 8px">💡 竞价建议调整幅度</div>' +
    row('优质词加价比例', 'bidUpGood', 5, 50, 5, true, '完美词/被埋宝藏加价幅度') +
    row('差词降价比例', 'bidDownBad', 10, 60, 5, true, '纯烧钱/表面繁荣降价幅度');
  document.getElementById('settings-overlay').style.display = 'block';
  document.getElementById('settings-modal').style.display = 'block';
}

function hideSettings() {
  document.getElementById('settings-overlay').style.display = 'none';
  document.getElementById('settings-modal').style.display = 'none';
}

function applySettings() {
  var pct = function(id) { return parseFloat((document.getElementById('cfg_' + id) || {}).value || 0) / 100; };
  var num = function(id) { return parseFloat((document.getElementById('cfg_' + id) || {}).value || 0); };
  CFG.targetAcos = pct('targetAcos'); CFG.goodAcos = pct('goodAcos'); CFG.maxAcos = pct('maxAcos');
  CFG.targetCvr = pct('targetCvr'); CFG.goodCvr = pct('goodCvr');
  CFG.minClicks = num('minClicks'); CFG.minImpressions = num('minImpressions'); CFG.minSpend = num('minSpend');
  CFG.bidUpGood = pct('bidUpGood'); CFG.bidDownBad = pct('bidDownBad');
  saveCFG(); hideSettings();
  if (DB.kw) {
    DB.kw.allDetail.forEach(function(k, i) { Object.assign(DB.kw.allDetail[i], diagnose(k)); });
    DB.kw.allAgg.forEach(function(k, i) { Object.assign(DB.kw.allAgg[i], diagnose(k)); });
    Object.values(DB.kw.campaigns).forEach(function(c) {
      c.detailKws.forEach(function(k, i) { Object.assign(c.detailKws[i], diagnose(k)); });
      c.tagCounts = cntTags(c.detailKws);
    });
    renderKwTab(); renderCampsTab(); renderOverview();
  }
  toast('✓ 设置已应用，已重新分析所有搜索词');
}

function resetSettings() {
  CFG = { targetAcos: 0.25, goodAcos: 0.20, maxAcos: 0.40, targetCvr: 0.03, goodCvr: 0.08, minClicks: 10, minImpressions: 200, minSpend: 5, bidUpGood: 0.15, bidDownBad: 0.25 };
  saveCFG(); showSettings();
}

// ════════════════════════════════
// DATA WARNINGS PANEL
// ════════════════════════════════
function buildWarnings() {
  const warns = [];
  const loaded = Object.entries(DB_DATES).filter(function(e) { return e[1] && DB[e[0]]; });
  if (loaded.length > 0) {
    const ranges = loaded.map(function(e) {
      return { type: { kw: '搜索词', tgt: '投放', asin: '推广商品', budget: '预算', place: '广告位' }[e[0]], min: e[1].min, max: e[1].max };
    });
    const allMins = ranges.map(function(r) { return r.min; }).sort();
    const allMaxs = ranges.map(function(r) { return r.max; }).sort();
    const minGap = Math.abs(new Date(allMaxs[0]) - new Date(allMins[allMins.length - 1]));
    const dayGap = minGap / (1000 * 60 * 60 * 24);
    if (dayGap > 90) {
      warns.push({ level: 'error', icon: '📅', title: '报表时间段差异过大',
        detail: '各报表时间跨度超过' + Math.round(dayGap) + '天，数据对比可能失真。建议下载同一时间段的报表重新上传。<br>' +
          ranges.map(function(r) { return '<span style="font-family:var(--mono);font-size:10px">' + r.type + ': ' + r.min + ' ~ ' + r.max + '</span>'; }).join(' | ') });
    } else if (dayGap > 30) {
      warns.push({ level: 'warn', icon: '📅', title: '报表时间段存在差异',
        detail: ranges.map(function(r) { return r.type + ': ' + r.min + '~' + r.max; }).join(' / ') });
    }
  }

  const mixedCamps = Object.entries(campAsinMap).filter(function(e) { return e[1].length > 1; });
  if (mixedCamps.length > 0) {
    const kwsInMixed = DB.kw ? DB.kw.allDetail.filter(function(k) { return mixedCamps.some(function(m) { return m[0] === k.campaign; }); }).length : 0;
    warns.push({ level: 'warn', icon: '🔀', title: mixedCamps.length + '个混投活动（同时推多个ASIN）',
      detail: '这些活动的搜索词数据（共约' + kwsInMixed + '条）无法精确归属到单个ASIN，ASIN报告中已标注"混投"：<br>' +
        mixedCamps.map(function(e) { return '<code>' + e[0] + '</code> → ' + e[1].join(' / '); }).join('<br>') });
  }

  if (DB.kw) {
    const dr = DB_DATES.kw;
    if (dr) {
      const days = Math.round((new Date(dr.max) - new Date(dr.min)) / (1000 * 60 * 60 * 24));
      if (days <= 7) {
        warns.push({ level: 'info', icon: '⏱', title: '报表时间段较短，ACOS可能失真',
          detail: '搜索词报表仅' + days + '天，亚马逊使用7天归因窗口，短期花费会对应更长时间的销售额，导致ACOS虚高。建议使用30天以上报表。' });
      }
    }
  }
  return warns;
}

function renderWarningsPanel() {
  const warns = buildWarnings();
  if (!warns.length) return '';
  return '<div style="margin-bottom:14px">' +
    warns.map(function(w) {
      return '<div style="display:flex;gap:10px;padding:10px 13px;border-radius:8px;margin-bottom:6px;border-left:3px solid ' +
        (w.level === 'error' ? 'var(--red)' : w.level === 'warn' ? 'var(--yellow)' : 'var(--accent)') +
        ';background:' + (w.level === 'error' ? 'rgba(239,68,68,0.06)' : w.level === 'warn' ? 'rgba(245,158,11,0.06)' : 'rgba(91,127,255,0.06)') + '">' +
        '<div style="font-size:16px;flex-shrink:0">' + w.icon + '</div>' +
        '<div style="flex:1;min-width:0"><div style="font-size:11px;font-weight:700;color:' +
        (w.level === 'error' ? 'var(--red)' : w.level === 'warn' ? 'var(--yellow)' : 'var(--accent)') + ';margin-bottom:3px">' + w.title + '</div>' +
        '<div style="font-size:10px;color:var(--text3);line-height:1.7">' + w.detail + '</div></div></div>';
    }).join('') + '</div>';
}

function dateRangeBar() {
  const types = ['kw', 'tgt', 'asin', 'budget', 'place'];
  const labels = { kw: '搜索词', tgt: '投放', asin: '推广商品', budget: '预算', place: '广告位' };
  const loaded = types.filter(function(t) { return DB_DATES[t]; });
  if (!loaded.length) return '';
  return '<div style="display:flex;gap:8px;flex-wrap:wrap;padding:7px 12px;background:var(--surface2);border-radius:6px;border:1px solid var(--border);margin-bottom:10px">' +
    '<span style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:0.5px;white-space:nowrap">📅 报表期</span>' +
    loaded.map(function(t) {
      const d = DB_DATES[t];
      return '<span style="font-size:10px;font-family:var(--mono);color:var(--text2)"><span style="color:var(--text3)">' + labels[t] + '</span> ' + d.min + '~' + d.max + '</span>';
    }).join('<span style="color:var(--border2)">|</span>') + '</div>';
}

// ════════════════════════════════
// SIDEBAR
// ════════════════════════════════
function renderSidebar() {
  if (!DB.kw) return;
  const camps = Object.values(DB.kw.campaigns).sort(function(a, b) { return b.stats.spend - a.stats.spend; });
  let h = '<div class="sb-item ' + (!selCamp ? 'on' : '') + '" onclick="goCamp(null)"><div class="sb-dot" style="background:var(--accent)"></div><div class="sb-name">全部活动</div><div class="sb-cnt">' + DB.kw.allAgg.length + '</div></div>';
  camps.forEach(function(c) {
    const a = c.stats.acos;
    const dot = a <= 0 ? 'var(--text3)' : a > 0.5 ? 'var(--red)' : a <= 0.25 ? 'var(--green)' : 'var(--yellow)';
    h += '<div class="sb-item ' + (selCamp === c.name ? 'on' : '') + '" onclick="goCamp(\'' + esc(c.name) + '\')"><div class="sb-dot" style="background:' + dot + '"></div><div class="sb-name" title="' + c.name + '">' + c.name + '</div><div class="sb-cnt">' + c.detailKws.length + '</div></div>';
  });
  document.getElementById('sb-camps').innerHTML = h;
}

// ════════════════════════════════
// SITE SWITCHER
// ════════════════════════════════
function renderSiteSwitcher() {
  const sw = document.getElementById('site-switcher'); if (!sw) return;
  const loadedSites = Object.keys(SITES).filter(function(s) { return Object.values(SITES[s].db).some(function(v) { return v; }); });
  if (loadedSites.length <= 1) { sw.innerHTML = ''; return; }
  sw.innerHTML = loadedSites.map(function(s) {
    const cfg = SITE_CONFIGS[s] || { name: s, flag: '🌐' };
    const isActive = s === activeSite;
    return '<button onclick="switchSite(\'' + s + '\')" style="font-size:11px;font-weight:700;padding:4px 9px;border-radius:5px;border:1.5px solid ' + (isActive ? 'var(--accent)' : 'var(--border2)') + ';background:' + (isActive ? 'rgba(91,127,255,0.12)' : 'var(--surface2)') + ';color:' + (isActive ? 'var(--accent)' : 'var(--text3)') + ';cursor:pointer;font-family:var(--sans);white-space:nowrap">' + cfg.flag + ' ' + cfg.name + '</button>';
  }).join('');
}

function switchSite(siteCode) {
  activeSite = siteCode;
  selCamp = null; selAdg = null; kwTag = '全部'; kwExpIdx = null;
  renderSiteSwitcher(); afterLoad();
  toast('已切换至 ' + ((SITE_CONFIGS[siteCode] && SITE_CONFIGS[siteCode].flag) || '') + ' ' + ((SITE_CONFIGS[siteCode] && SITE_CONFIGS[siteCode].name) || siteCode));
}

// ════════════════════════════════
// NEGATION CROSS-CAMPAIGN VIEW
// ════════════════════════════════
function renderNegationView() {
  if (!DB.kw) return '<div class="empty"><div class="ei">🚫</div>请先上传搜索词报表</div>';
  const wasteKws = DB.kw.allDetail.filter(function(k) {
    return k.tag === '💸 纯烧钱词' || k.tag === '🗑 废词' || k.tag === '🔴 高ACOS词' || (k.spend >= CFG.minSpend && k.orders === 0 && k.clicks >= CFG.minClicks);
  });
  if (!wasteKws.length) return '<div class="empty"><div class="ei">✅</div>暂无需要否定的词（太棒了）</div>';

  const byKw = {};
  wasteKws.forEach(function(k) {
    if (!byKw[k.keyword]) byKw[k.keyword] = { keyword: k.keyword, totalSpend: 0, totalClicks: 0, campaigns: [], tag: k.tag, tagColor: k.tagColor };
    byKw[k.keyword].totalSpend += k.spend; byKw[k.keyword].totalClicks += k.clicks;
    byKw[k.keyword].campaigns.push({ campaign: k.campaign, adGroup: k.adGroup, matchType: k.matchType, spend: k.spend, clicks: k.clicks });
  });

  const grouped = Object.values(byKw).sort(function(a, b) { return b.totalSpend - a.totalSpend; });
  const multiCamp = grouped.filter(function(g) { return g.campaigns.length > 1; });
  const singleCamp = grouped.filter(function(g) { return g.campaigns.length === 1; });
  const totalWaste = grouped.reduce(function(s, g) { return s + g.totalSpend; }, 0);

  var kwRow = function(g) {
    return '<div style="background:var(--surface);border:1px solid var(--border);border-radius:8px;margin-bottom:6px;overflow:hidden">' +
      '<div style="display:flex;align-items:center;gap:9px;padding:9px 12px;cursor:pointer" onclick="this.nextElementSibling.style.display=this.nextElementSibling.style.display===\'none\'?\'block\':\'none\'">' +
      '<span style="font-family:var(--mono);font-size:12px;font-weight:600;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + g.keyword + '</span>' +
      copyBtn(g.keyword) +
      (g.campaigns.length > 1 ? '<span style="font-size:9px;font-weight:700;padding:2px 6px;border-radius:3px;background:rgba(168,85,247,0.1);color:#a855f7;border:1px solid rgba(168,85,247,0.3)">' + g.campaigns.length + '个活动</span>' : '') +
      '<span style="font-size:11px;font-weight:700;font-family:var(--mono);color:var(--red)">' + M(g.totalSpend) + '</span>' +
      '<span style="font-size:11px;font-family:var(--mono);color:var(--text3)">' + g.totalClicks + '次点击</span>' +
      '<span style="font-size:10px;font-weight:700;padding:1px 7px;border-radius:4px;border:1px solid ' + g.tagColor + '40;background:' + g.tagColor + '12;color:' + g.tagColor + '">' + g.tag + '</span>' +
      '<span style="color:var(--text3);font-size:10px">▼</span></div>' +
      '<div style="display:none;padding:0 12px 10px">' +
      g.campaigns.map(function(c) {
        return '<div style="display:flex;align-items:center;gap:8px;padding:5px 9px;background:var(--surface2);border-radius:5px;margin-bottom:3px;border:1px solid var(--border)">' +
          '<span style="font-size:10px;color:var(--accent);flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">📢 ' + c.campaign + '</span>' +
          '<span style="font-size:10px;color:var(--text3)">📁 ' + c.adGroup.substring(0, 20) + '</span>' +
          '<span style="font-size:9px;padding:1px 5px;border-radius:3px;background:var(--surface);border:1px solid var(--border);font-family:var(--mono)">' + c.matchType + '</span>' +
          '<span style="font-size:10px;font-family:var(--mono);color:var(--red)">' + M(c.spend) + '</span></div>';
      }).join('') +
      '<div style="margin-top:7px;padding:7px 9px;background:rgba(239,68,68,0.05);border-radius:5px;border-left:2px solid var(--red)">' +
      '<div style="font-size:10px;font-weight:700;color:var(--red);margin-bottom:3px">否定操作路径：</div>' +
      g.campaigns.map(function(c) { return '<div style="font-size:10px;color:var(--text3);margin-bottom:2px">广告管理 → 「' + c.campaign.substring(0, 25) + '」→ 广告组「' + c.adGroup.substring(0, 20) + '」→ 否定关键词 → 添加精准否定</div>'; }).join('') +
      '</div></div></div>';
  };

  return '<div class="sec-title">🚫 否定词跨活动汇总</div>' +
    '<div class="sec-sub">需要否定的词 · 按关键词聚合 · 展开可看每个活动的操作路径</div>' +
    '<div class="stat-row" style="margin-bottom:14px">' +
    '<div class="scard"><div class="sl">需否定词数</div><div class="sv" style="color:var(--pink)">' + grouped.length + '词</div></div>' +
    '<div class="scard"><div class="sl">跨多活动</div><div class="sv" style="color:#a855f7">' + multiCamp.length + '词</div></div>' +
    '<div class="scard"><div class="sl">可节省花费</div><div class="sv" style="color:var(--red)">' + M(totalWaste) + '</div></div></div>' +
    '<div style="display:flex;gap:7px;margin-bottom:12px;flex-wrap:wrap">' +
    '<button onclick="copyList(' + JSON.stringify(grouped.map(function(g) { return g.keyword; })) + ',\'全部' + grouped.length + '个否定词\')" style="background:rgba(236,72,153,0.1);border:1px solid rgba(236,72,153,0.35);color:var(--pink);border-radius:6px;padding:5px 13px;font-size:11px;font-weight:700;cursor:pointer;font-family:var(--sans)">⎘ 复制全部（' + grouped.length + '词）</button>' +
    (multiCamp.length ? '<button onclick="copyList(' + JSON.stringify(multiCamp.map(function(g) { return g.keyword; })) + ',\'' + multiCamp.length + '个跨活动词\')" style="background:rgba(168,85,247,0.08);border:1px solid rgba(168,85,247,0.3);color:#a855f7;border-radius:6px;padding:5px 13px;font-size:11px;font-weight:700;cursor:pointer;font-family:var(--sans)">⎘ 复制跨活动词（' + multiCamp.length + '词）</button>' : '') +
    (singleCamp.length ? '<button onclick="copyList(' + JSON.stringify(singleCamp.map(function(g) { return g.keyword; })) + ',\'' + singleCamp.length + '个单活动词\')" style="background:var(--surface2);border:1px solid var(--border2);color:var(--text3);border-radius:6px;padding:5px 13px;font-size:11px;font-weight:700;cursor:pointer;font-family:var(--sans)">⎘ 复制单活动词（' + singleCamp.length + '词）</button>' : '') + '</div>' +
    (multiCamp.length ? '<div style="font-size:11px;font-weight:700;color:#a855f7;margin-bottom:8px">🔀 跨多个活动需分别否定（' + multiCamp.length + '词）</div>' + multiCamp.map(kwRow).join('') : '') +
    (singleCamp.length ? '<div style="font-size:11px;font-weight:700;color:var(--text3);margin:12px 0 8px">单活动否定词（' + singleCamp.length + '词）</div>' + singleCamp.map(kwRow).join('') : '') +
    '<button onclick="exportNegationList()" style="margin-top:12px;width:100%;background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.35);color:var(--green);border-radius:7px;padding:8px;font-size:11px;font-weight:700;cursor:pointer;font-family:var(--sans)">⬇ 导出否定词清单 Excel</button>';
}

function exportNegationList() {
  if (!DB.kw) { toast('请先上传搜索词报表', 'err'); return; }
  const wasteKws = DB.kw.allDetail.filter(function(k) {
    return k.tag === '💸 纯烧钱词' || k.tag === '🗑 废词' || k.tag === '🔴 高ACOS词' || (k.spend >= CFG.minSpend && k.orders === 0 && k.clicks >= CFG.minClicks);
  });
  const byKw = {};
  wasteKws.forEach(function(k) {
    if (!byKw[k.keyword]) byKw[k.keyword] = { keyword: k.keyword, totalSpend: 0, campaigns: [] };
    byKw[k.keyword].totalSpend += k.spend;
    byKw[k.keyword].campaigns.push({ campaign: k.campaign, adGroup: k.adGroup, matchType: k.matchType, spend: k.spend, clicks: k.clicks });
  });
  const wb = XLSX.utils.book_new();
  const rows = [['否定关键词', '否定类型（建议）', '广告活动', '广告组', '该活动花费($)', '该活动点击', '跨活动总花费($)']];
  Object.values(byKw).sort(function(a, b) { return b.totalSpend - a.totalSpend; }).forEach(function(g) {
    g.campaigns.forEach(function(c) {
      rows.push([g.keyword, '精准否定', c.campaign, c.adGroup, +c.spend.toFixed(2), c.clicks, +g.totalSpend.toFixed(2)]);
    });
  });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), '否定词清单');
  XLSX.writeFile(wb, '否定词清单_' + new Date().toISOString().slice(0, 10) + '.xlsx');
  toast('✓ 已导出否定词清单（' + Object.keys(byKw).length + '词，' + (rows.length - 1) + '条操作记录）');
}
