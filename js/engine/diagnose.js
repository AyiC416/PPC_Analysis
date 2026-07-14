/* ════════════════════════════════════════════
   Diagnose Engine — 三维标签系统
   这是整个工具的核心：CVR × CTR × ROI 三维分析
   ════════════════════════════════════════════ */

// ── 样本量置信度 ──
function getConfidence(d) {
  const c = d.clicks >= CFG.minClicks * 3 ? 3 : d.clicks >= CFG.minClicks ? 2 : d.clicks >= CFG.minClicks / 2 ? 1 : 0;
  const i = d.impressions >= CFG.minImpressions * 3 ? 3 : d.impressions >= CFG.minImpressions ? 2 : d.impressions >= CFG.minImpressions / 2 ? 1 : 0;
  const s = d.spend >= CFG.minSpend * 5 ? 3 : d.spend >= CFG.minSpend ? 2 : d.spend >= CFG.minSpend / 2 ? 1 : 0;
  const avg = (c + i + s) / 3;

  if (avg >= 2.5) return { level: '高', icon: '●●●', color: 'var(--green)', note: '' };
  if (avg >= 1.5) return { level: '中', icon: '●●○', color: 'var(--yellow)', note: '数据量偏少，标签仅供参考' };
  if (avg >= 0.5) return { level: '低', icon: '●○○', color: 'var(--red)', note: '样本量不足，建议积累更多数据再决策' };
  return { level: '极低', icon: '○○○', color: 'var(--text3)', note: '数据极少，标签不可靠' };
}

// ════════════════════════════════════
// 维度 1：转化效能 (CVR)
// ════════════════════════════════════
function getCvrTag(d) {
  if (d.clicks === 0) return '零点击';
  if (d.clicks < CFG.minClicks) return '浅尝辄止';
  if (d.cvr >= CFG.goodCvr && d.orders >= 3) return '高效转化王';
  if (d.cvr >= CFG.targetCvr && d.orders >= 1) return '稳定转化';
  if (d.orders === 0) return '有点击无转化';
  return '浅尝辄止';
}

const CVR_TAGS = {
  '高效转化王':   { color: '#10b981', icon: '🏆', desc: function(d) { return 'CVR ' + P(d.cvr) + '（目标' + P(CFG.goodCvr) + '），' + d.orders + '单，转化极强'; } },
  '稳定转化':     { color: '#3b82f6', icon: '✅', desc: function(d) { return 'CVR ' + P(d.cvr) + '，' + d.orders + '单，转化正常'; } },
  '有点击无转化': { color: '#f59e0b', icon: '🔍', desc: function(d) { return d.clicks + '次点击零转化，买家进来没下单'; } },
  '浅尝辄止':     { color: '#6b7280', icon: '🌱', desc: function(d) { return '仅' + d.clicks + '次点击，数据不足（需≥' + CFG.minClicks + '次）'; } },
  '零点击':       { color: '#374151', icon: '💤', desc: function(d) { return d.impressions + '次展示但无点击'; } },
};

// ════════════════════════════════════
// 维度 2：流量质量 (CTR)
// ════════════════════════════════════
function getCtrTag(d) {
  if (d.impressions < CFG.minImpressions) return '冷启动';
  if (d.ctr >= 0.008) return '引流王牌';
  if (d.ctr >= 0.005) return '精准黑马';
  if (d.ctr < 0.002) return '虚假繁荣';
  return '曝光不足';
}

const CTR_TAGS = {
  '引流王牌': { color: '#a855f7', icon: '👑', desc: function(d) { return '展示' + N(d.impressions) + '次，CTR ' + P(d.ctr) + '，高质量流量'; } },
  '精准黑马': { color: '#5b7fff', icon: '🎯', desc: function(d) { return '展示' + N(d.impressions) + '次，CTR ' + P(d.ctr) + '，精准匹配'; } },
  '曝光不足': { color: '#f59e0b', icon: '📡', desc: function(d) { return '展示' + N(d.impressions) + '，需要提高竞价'; } },
  '虚假繁荣': { color: '#ef4444', icon: '👻', desc: function(d) { return '展示' + N(d.impressions) + '次但CTR仅' + P(d.ctr) + '，词意不匹配'; } },
  '冷启动':   { color: '#6b7280', icon: '🔄', desc: function(d) { return '展示量极低(' + d.impressions + '次，需≥' + CFG.minImpressions + '次)'; } },
};

// ════════════════════════════════════
// 维度 3：投资回报 (ROI/ACOS)
// ════════════════════════════════════
function getRoiTag(d) {
  if (d.spend < CFG.minSpend) return '零花费';
  if (d.acos > 0 && d.acos <= CFG.goodAcos) return '利润奶牛';
  if (d.acos > CFG.goodAcos && d.acos <= CFG.targetAcos) return '低消耗观察';
  if (d.acos > CFG.targetAcos && d.acos <= CFG.maxAcos) return '收支平衡';
  if (d.acos > CFG.maxAcos || d.acos === 999) return '纯烧钱';
  return '零花费';
}

const ROI_TAGS = {
  '利润奶牛':   { color: '#10b981', icon: '🐄', desc: function(d) { return 'ACOS ' + P(d.acos) + '（优秀线' + P(CFG.goodAcos) + '），ROI优秀'; } },
  '低消耗观察': { color: '#3b82f6', icon: '👁', desc: function(d) { return 'ACOS ' + P(d.acos) + '，处于目标范围内'; } },
  '收支平衡':   { color: '#f59e0b', icon: '⚖️', desc: function(d) { return 'ACOS ' + P(d.acos) + '，高于目标' + P(CFG.targetAcos) + '，盈亏边缘'; } },
  '纯烧钱':     { color: '#ef4444', icon: '🔥', desc: function(d) { return d.acos === 999 ? '花费' + M(d.spend) + '零销售' : 'ACOS ' + P(d.acos) + '，超过亏损线' + P(CFG.maxAcos); } },
  '零花费':     { color: '#6b7280', icon: '⚪', desc: function() { return '尚无足够花费记录'; } },
};

// ════════════════════════════════════
// 综合决策矩阵 (14条规则)
// ════════════════════════════════════
const COMBO_RULES = [
  {
    match: function(c, f, r) { return c === '高效转化王' && r === '利润奶牛'; },
    tag: '💎 完美词', color: '#10b981', icon: '💎', action: '全力加码',
    tips: ['竞价提升{bidUp}争取更多曝光', '提取为独立精准广告组', '确保库存充足']
  },
  {
    match: function(c, f, r) { return c === '稳定转化' && r === '利润奶牛'; },
    tag: '⭐ 核心利润词', color: '#3b82f6', icon: '⭐', action: '维持优化',
    tips: ['维持竞价，每周检查ACOS', '逐步小幅提价测试上限']
  },
  {
    match: function(c, f, r) { return (f === '引流王牌' || f === '精准黑马') && r === '纯烧钱' && c === '有点击无转化'; },
    tag: '⚠️ 表面繁荣', color: '#ef4444', icon: '⚠️', action: '紧急处理',
    tips: ['检查Listing主图/价格/Review', '流量大但不转化说明Listing承接问题', '降价{bidDown}']
  },
  {
    match: function(c, f, r) { return c === '有点击无转化' && r === '纯烧钱'; },
    tag: '💸 纯烧钱词', color: '#ec4899', icon: '💸', action: '立即否定',
    tips: ['精准否定此词', '{minClicks}次点击零转化=无效词', '在所有相关活动中否定']
  },
  {
    match: function(c, f, r) { return f === '精准黑马' && (r === '低消耗观察' || r === '收支平衡'); },
    tag: '🌟 被埋宝藏', color: '#f59e0b', icon: '🌟', action: '加注放量',
    tips: ['CTR精准但曝光不足', '提高竞价{bidUp}放量测试', '有潜力成为核心词']
  },
  {
    match: function(c, f, r) { return f === '曝光不足' && c !== '零点击'; },
    tag: '📡 待放量', color: '#5b7fff', icon: '📡', action: '提高竞价',
    tips: ['竞价偏低导致曝光不足', '提高竞价{bidUp}', '观察CTR是否有反应']
  },
  {
    match: function(c, f, r) { return f === '虚假繁荣'; },
    tag: '👻 虚假繁荣', color: '#6b7280', icon: '👻', action: '优化词意',
    tips: ['展示多点击少说明词意不匹配', '改为词组/精准匹配缩小范围', '或直接否定']
  },
  {
    match: function(c, f, r) { return c === '零点击' && r === '纯烧钱'; },
    tag: '🗑 废词', color: '#374151', icon: '🗑', action: '立即否定',
    tips: ['零点击还有花费（可能是CPM展示）', '立即否定，无任何价值']
  },
  {
    match: function(c, f, r) { return c === '浅尝辄止' && (r === '利润奶牛' || r === '低消耗观察'); },
    tag: '🌱 潜力新词', color: '#10b981', icon: '🌱', action: '继续观察',
    tips: ['ACOS好但数据量不足', '再积累2周再判断', '不要轻易否定']
  },
  {
    match: function(c, f, r) { return r === '纯烧钱'; },
    tag: '🔴 高ACOS词', color: '#ef4444', icon: '🔴', action: '降价或否定',
    tips: ['ACOS超过亏损线{maxAcos}', '先降价{bidDown}观察一周', '若仍无改善则否定']
  },
  {
    match: function(c) { return c === '稳定转化'; },
    tag: '✅ 稳定词', color: '#3b82f6', icon: '✅', action: '维持策略',
    tips: ['维持当前竞价', '每2周复查一次']
  },
  {
    match: function() { return true; },
    tag: '⚪ 待积累', color: '#6b7280', icon: '⚪', action: '等待数据',
    tips: ['数据不足，继续积累1-2周']
  },
];

// ── PT 颜色映射（供 tagH 等使用） ──
const PT = {};
COMBO_RULES.forEach(function(r) { if (r.tag) PT[r.tag] = { color: r.color, icon: r.icon }; });
[Object.entries(CVR_TAGS), Object.entries(CTR_TAGS), Object.entries(ROI_TAGS)].forEach(function(arr) {
  arr.forEach(function(pair) {
    PT[pair[0]] = { color: pair[1].color, icon: pair[1].icon };
  });
});

// ── Tip 填充（替换竞价占位符） ──
function fillTips(tips, cpc) {
  const up = cpc > 0 ? '至' + Md(cpc * (1 + CFG.bidUpGood)) + '（当前' + Md(cpc) + '+' + Math.round(CFG.bidUpGood * 100) + '%）' : Math.round(CFG.bidUpGood * 100) + '%';
  const dn = cpc > 0 ? '至' + Md(cpc * (1 - CFG.bidDownBad)) + '（当前' + Md(cpc) + '-' + Math.round(CFG.bidDownBad * 100) + '%）' : Math.round(CFG.bidDownBad * 100) + '%';
  return tips.map(function(t) {
    return t.replace('{bidUp}', up).replace('{bidDown}', dn).replace('{minClicks}', CFG.minClicks).replace('{maxAcos}', P(CFG.maxAcos));
  });
}

// ── 获取维度标签 ──
function getDimTag(map, label) {
  return (map[label]) || { color: '#6b7280', icon: '?', desc: function() { return ''; } };
}

// ── 综合决策匹配 ──
function getCombo(cvrTag, ctrTag, roiTag) {
  for (let i = 0; i < COMBO_RULES.length; i++) {
    if (COMBO_RULES[i].match(cvrTag, ctrTag, roiTag)) return COMBO_RULES[i];
  }
  return COMBO_RULES[COMBO_RULES.length - 1];
}

// ════════════════════════════════════
// 主诊断函数
// ════════════════════════════════════
function diagnose(row) {
  const imp = +row.impressions || 0, clk = +row.clicks || 0, spd = +row.spend || 0, sal = +row.sales || 0, ord = +row.orders || 0;
  const ctr = imp > 0 ? clk / imp : 0, cvr = clk > 0 ? ord / clk : 0, acos = sal > 0 ? spd / sal : (spd > 0 ? 999 : 0), cpc = clk > 0 ? spd / clk : 0;
  const d = { impressions: imp, clicks: clk, spend: spd, sales: sal, orders: ord, ctr: ctr, cvr: cvr, acos: acos, cpc: cpc };

  const cvrLabel = getCvrTag(d);
  const ctrLabel = getCtrTag(d);
  const roiLabel = getRoiTag(d);
  const combo    = getCombo(cvrLabel, ctrLabel, roiLabel);
  const conf     = getConfidence(d);

  const kw = (row.keyword || '').trim(), ws = kw.split(/\s+/);
  const attr = ws.length >= 5 ? '长尾词' : ws.length >= 3 ? '次精准' : '核心词';

  const cvrTag = getDimTag(CVR_TAGS, cvrLabel);
  const ctrTag = getDimTag(CTR_TAGS, ctrLabel);
  const roiTag = getDimTag(ROI_TAGS, roiLabel);
  const reasoning = '【转化】' + cvrLabel + '：' + cvrTag.desc(d) +
    ' ／ 【流量】' + ctrLabel + '：' + ctrTag.desc(d) +
    ' ／ 【回报】' + roiLabel + '：' + roiTag.desc(d);

  return Object.assign({}, d, {
    keyword: kw,
    tag: combo.tag, tagColor: combo.color, tagAction: combo.action,
    cvrTag: cvrLabel, ctrTag: ctrLabel, roiTag: roiLabel,
    confidence: conf,
    attr: attr, reasoning: reasoning,
    tips: fillTips(combo.tips || [], cpc),
    matchType: row.matchType || '自动', isAuto: !!row.isAuto,
    campaign: row.campaign || '', adGroup: row.adGroup || '', sources: row.sources || []
  });
}
