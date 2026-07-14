/* ════════════════════════════════════════════
   AI Providers Configuration
   支持 DeepSeek / 豆包 / Kimi / ChatGPT / Claude / 自定义
   ════════════════════════════════════════════ */

const AI_PROVIDERS = {
  deepseek: {
    name: 'DeepSeek', icon: '🔵',
    url: 'https://api.deepseek.com/v1/chat/completions',
    model: 'deepseek-chat',
    keyPlaceholder: 'sk-xxxxxxxxxxxxxxxx',
    keyLink: 'https://platform.deepseek.com/api_keys',
    keyLinkText: 'platform.deepseek.com',
    headers: function(k) { return { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + k }; },
    body: function(model, messages) { return { model: model, messages: messages, max_tokens: 2000, temperature: 0.7, stream: false }; },
    parse: function(d) { return d.choices && d.choices[0] ? d.choices[0].message.content : '(无回复)'; },
  },
  doubao: {
    name: '豆包', icon: '🟡',
    url: 'https://ark.cn-beijing.volces.com/api/v3/chat/completions',
    model: 'ep-xxxxxxxx-xxxxx',
    keyPlaceholder: '请填入豆包推理接入点ID（ep-xxx）作为model，及API Key',
    keyLink: 'https://www.volcengine.com/product/doubao',
    keyLinkText: 'volcengine.com/doubao',
    headers: function(k) { return { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + k }; },
    body: function(model, messages) { return { model: model, messages: messages, max_tokens: 2000, temperature: 0.7, stream: false }; },
    parse: function(d) { return d.choices && d.choices[0] ? d.choices[0].message.content : '(无回复)'; },
  },
  kimi: {
    name: 'Kimi', icon: '🟣',
    url: 'https://api.moonshot.cn/v1/chat/completions',
    model: 'moonshot-v1-8k',
    keyPlaceholder: 'sk-xxxxxxxxxxxxxxxx',
    keyLink: 'https://platform.moonshot.cn/console/api-keys',
    keyLinkText: 'platform.moonshot.cn',
    headers: function(k) { return { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + k }; },
    body: function(model, messages) { return { model: model, messages: messages, max_tokens: 2000, temperature: 0.7, stream: false }; },
    parse: function(d) { return d.choices && d.choices[0] ? d.choices[0].message.content : '(无回复)'; },
  },
  openai: {
    name: 'ChatGPT', icon: '🟢',
    url: 'https://api.openai.com/v1/chat/completions',
    model: 'gpt-4o-mini',
    keyPlaceholder: 'sk-xxxxxxxxxxxxxxxx',
    keyLink: 'https://platform.openai.com/api-keys',
    keyLinkText: 'platform.openai.com',
    headers: function(k) { return { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + k }; },
    body: function(model, messages) { return { model: model, messages: messages, max_tokens: 2000, temperature: 0.7, stream: false }; },
    parse: function(d) { return d.choices && d.choices[0] ? d.choices[0].message.content : '(无回复)'; },
  },
  claude: {
    name: 'Claude', icon: '🟠',
    url: 'https://api.anthropic.com/v1/messages',
    model: 'claude-3-5-haiku-20241022',
    keyPlaceholder: 'sk-ant-xxxxxxxxxxxxxxxx',
    keyLink: 'https://console.anthropic.com/settings/keys',
    keyLinkText: 'console.anthropic.com',
    headers: function(k) { return { 'Content-Type': 'application/json', 'x-api-key': k, 'anthropic-version': '2023-06-01' }; },
    body: function(model, messages) {
      const sys = messages.find(function(m) { return m.role === 'system'; });
      const msgs = messages.filter(function(m) { return m.role !== 'system'; });
      return { model: model, system: sys ? sys.content : '', messages: msgs, max_tokens: 2000 };
    },
    parse: function(d) { return d.content && d.content[0] ? d.content[0].text : '(无回复)'; },
  },
  custom: {
    name: '自定义', icon: '⚙️',
    url: '', model: '',
    keyPlaceholder: 'API Key', keyLink: '', keyLinkText: '',
    headers: function(k) { return { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + k }; },
    body: function(model, messages) { return { model: model, messages: messages, max_tokens: 2000, temperature: 0.7 }; },
    parse: function(d) { return d.choices && d.choices[0] ? d.choices[0].message.content : (d.content && d.content[0] ? d.content[0].text : JSON.stringify(d)); },
  }
};

// ── 构建数据摘要 ──
function buildContextSummary() {
  const db = DB || {};
  const dates = DB_DATES || {};
  const lines = [];
  const site = (SITE_CONFIGS[activeSite] && SITE_CONFIGS[activeSite].name) || activeSite || '当前站点';

  lines.push('站点：' + site);
  lines.push('工具阈值：目标ACOS ' + P(CFG.targetAcos) + '，优秀ACOS ' + P(CFG.goodAcos) + '，亏损线 ' + P(CFG.maxAcos) +
    '，目标CVR ' + P(CFG.targetCvr) + '，优秀CVR ' + P(CFG.goodCvr) +
    '，最少点击 ' + CFG.minClicks + '，最少展示 ' + CFG.minImpressions +
    '，最少花费 ' + moneyTxt(CFG.minSpend) +
    '，优质词加价 ' + Math.round(CFG.bidUpGood * 100) + '%，差词降价 ' + Math.round(CFG.bidDownBad * 100) + '%。');

  const dateBits = Object.entries(dates || {}).filter(function(e) { return e[1] && e[1].min; })
    .map(function(e) { return e[0] + ':' + e[1].min + '~' + e[1].max; });
  if (dateBits.length) lines.push('报表时间范围：' + dateBits.join('；'));

  if (db.kw && db.kw.allDetail && db.kw.allDetail.length) {
    const st = aggStats(db.kw.allDetail);
    lines.push('\n【账户整体-基于搜索词报表】展示 ' + N(st.impressions) + '，点击 ' + N(st.clicks) +
      '，花费 ' + moneyTxt(st.spend) + '，销售额 ' + moneyTxt(st.sales) + '，订单 ' + N(st.orders) +
      '，CTR ' + P(st.ctr) + '，CVR ' + P(st.cvr) + '，CPC ' + moneyTxt(st.cpc) + '，ACOS ' + pctTxt(st.acos) + '。');

    const camps = Object.values(db.kw.campaigns || {}).map(function(c) { return Object.assign({}, c.stats, { name: c.name }); });
    lines.push('\n【花费最高广告活动 Top10】');
    sortBySpend(camps).slice(0, 10).forEach(function(c, i) {
      lines.push((i + 1) + '. ' + c.name + '｜花费 ' + moneyTxt(c.spend) + '｜销售 ' + moneyTxt(c.sales) + '｜订单 ' + N(c.orders) + '｜ACOS ' + pctTxt(c.acos) + '｜CVR ' + P(c.cvr));
    });

    const badCamps = camps.filter(function(c) { return c.spend >= CFG.minSpend * 3 && (c.acos > CFG.maxAcos || c.acos === 999); });
    lines.push('\n【超过亏损线/高风险广告活动】');
    sortByAcosBad(badCamps).slice(0, 10).forEach(function(c, i) {
      lines.push((i + 1) + '. ' + c.name + '｜花费 ' + moneyTxt(c.spend) + '｜销售 ' + moneyTxt(c.sales) + '｜订单 ' + N(c.orders) + '｜ACOS ' + pctTxt(c.acos) + '，建议按工具逻辑降价/缩预算/清理词。');
    });

    const goodCamps = camps.filter(function(c) { return c.spend >= CFG.minSpend && c.orders > 0 && c.acos > 0 && c.acos <= CFG.goodAcos; });
    lines.push('\n【优秀广告活动 ACOS≤优秀线】');
    sortBySales(goodCamps).slice(0, 10).forEach(function(c, i) {
      lines.push((i + 1) + '. ' + c.name + '｜花费 ' + moneyTxt(c.spend) + '｜销售 ' + moneyTxt(c.sales) + '｜订单 ' + N(c.orders) + '｜ACOS ' + pctTxt(c.acos) + '，可考虑加价 ' + Math.round(CFG.bidUpGood * 100) + '%。');
    });

    const aggKws = db.kw.allAgg || [];
    lines.push('\n【花费最高搜索词 Top15】');
    sortBySpend(aggKws).slice(0, 15).forEach(function(k, i) {
      lines.push((i + 1) + '. ' + k.keyword + '｜标签 ' + (k.tag || '') + '｜花费 ' + moneyTxt(k.spend) + '｜销售 ' + moneyTxt(k.sales) + '｜订单 ' + N(k.orders) + '｜点击 ' + N(k.clicks) + '｜ACOS ' + pctTxt(k.acos) + '｜CVR ' + P(k.cvr));
    });

    const waste = aggKws.filter(function(k) { return k.spend >= CFG.minSpend && (k.orders === 0 || k.acos > CFG.maxAcos || k.acos === 999); });
    lines.push('\n【浪费/待否定搜索词候选】');
    sortBySpend(waste).slice(0, 20).forEach(function(k, i) {
      lines.push((i + 1) + '. ' + k.keyword + '｜花费 ' + moneyTxt(k.spend) + '｜点击 ' + N(k.clicks) + '｜订单 ' + N(k.orders) + '｜销售 ' + moneyTxt(k.sales) + '｜ACOS ' + pctTxt(k.acos) + '｜来源 ' + ((k.sources || []).slice(0, 3).map(function(s) { return s.campaign; }).join('；') || k.campaign || ''));
    });

    const winners = aggKws.filter(function(k) { return k.orders > 0 && k.spend >= CFG.minSpend && k.acos > 0 && k.acos <= CFG.goodAcos; });
    lines.push('\n【可放大利润搜索词候选】');
    sortBySales(winners).slice(0, 20).forEach(function(k, i) {
      lines.push((i + 1) + '. ' + k.keyword + '｜花费 ' + moneyTxt(k.spend) + '｜销售 ' + moneyTxt(k.sales) + '｜订单 ' + N(k.orders) + '｜ACOS ' + pctTxt(k.acos) + '｜CVR ' + P(k.cvr) + '｜建议按工具逻辑加价 ' + Math.round(CFG.bidUpGood * 100) + '% 或提取精准。');
    });
  } else {
    lines.push('\n【搜索词报表】未上传，AI 无法分析搜索词、广告活动和否定词。');
  }

  if (db.tgt && db.tgt.length) {
    lines.push('\n【投放目标 Top15-按花费】');
    sortBySpend(db.tgt).slice(0, 15).forEach(function(t, i) {
      lines.push((i + 1) + '. ' + t.targeting + '｜匹配 ' + (t.matchType || '') + '｜花费 ' + moneyTxt(t.spend) + '｜销售 ' + moneyTxt(t.sales) + '｜订单 ' + N(t.orders) + '｜ACOS ' + pctTxt(t.acos) + '｜点击 ' + N(t.clicks));
    });
  }

  if (db.asin && db.asin.length) {
    lines.push('\n【推广商品/ASIN表现】');
    sortBySpend(db.asin).slice(0, 20).forEach(function(a, i) {
      lines.push((i + 1) + '. ' + a.asin + ' ' + (a.sku || '') + '｜花费 ' + moneyTxt(a.spend) + '｜销售 ' + moneyTxt(a.sales) + '｜订单 ' + N(a.orders) + '｜ACOS ' + pctTxt(a.acos) + '｜CVR ' + P(a.cvr));
    });
  }

  if (db.budget && Object.keys(db.budget).length) {
    lines.push('\n【预算利用率/错失机会】');
    Object.entries(db.budget).map(function(e) { return Object.assign({}, e[1], { name: e[0] }); })
      .sort(function(a, b) { return (a.avgInBudget || 100) - (b.avgInBudget || 100); }).slice(0, 15).forEach(function(b, i) {
        lines.push((i + 1) + '. ' + b.name + '｜预算内时间 ' + ((+b.avgInBudget || 0).toFixed(1)) + '%｜预算 ' + moneyTxt(b.budget) + '｜建议预算 ' + moneyTxt(b.suggested) + '｜花费 ' + moneyTxt(b.spend) + '｜销售 ' + moneyTxt(b.sales) + '｜ACOS ' + pctTxt(b.acos) + '｜预计错失销售 ' + moneyTxt(b.missSalesMin) + '~' + moneyTxt(b.missSalesMax));
      });
  }

  if (db.place && Object.keys(db.place).length) {
    lines.push('\n【广告位表现】');
    Object.entries(db.place).forEach(function(e) {
      const vals = Object.entries(e[1] || {}).map(function(p) { return Object.assign({}, p[1], { campaign: e[0], place: p[0] }); });
      sortBySpend(vals).slice(0, 4).forEach(function(p) {
        lines.push(p.campaign + '｜' + p.place + '｜花费 ' + moneyTxt(p.spend) + '｜销售 ' + moneyTxt(p.sales) + '｜订单 ' + N(p.orders) + '｜ACOS ' + pctTxt(p.acos) + '｜CTR ' + P(p.ctr) + '｜CVR ' + P(p.cvr));
      });
    });
  }

  return aiShort(lines.join('\n'));
}

// ── AI 辅助函数 ──
function aiEsc(s) { return String(s || '').replace(/[&<>"]/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

function aiFmt(s) {
  return aiEsc(s)
    .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
    .replace(/`([^`]+)`/g, '<code style="font-family:var(--mono);background:var(--surface);padding:1px 4px;border-radius:3px;font-size:11px">$1</code>')
    .replace(/\n/g, '<br>');
}

function aiShort(s, n) { n = n || 12000; s = String(s || ''); return s.length > n ? s.slice(0, n) + '\n\n【提示】以上数据摘要过长，已自动截断，避免超过模型上下文。' : s; }

function moneyTxt(v) { return MdCur ? MdCur(v) : ('$' + (+v || 0).toFixed(2)); }
function pctTxt(v) { return (v && v < 900) ? (v * 100).toFixed(1) + '%' : (v >= 900 ? '∞' : '0%'); }

function sortBySpend(arr)  { return (arr || []).slice().sort(function(a, b) { return (+b.spend || 0) - (+a.spend || 0); }); }
function sortBySales(arr)  { return (arr || []).slice().sort(function(a, b) { return (+b.sales || 0) - (+a.sales || 0); }); }
function sortByAcosBad(arr) { return (arr || []).filter(function(x) { return (+x.spend || 0) >= CFG.minSpend; }).sort(function(a, b) { return ((b.acos || 0) == 999 ? 999 : b.acos) - ((a.acos || 0) == 999 ? 999 : a.acos); }); }

function buildAiRequest(prov, model, messages) {
  if (prov.body) return prov.body(model, messages);
  return { model: model, messages: messages, max_tokens: 2000, temperature: 0.7, stream: false };
}

function parseAiResponse(prov, data) {
  if (!data) return '(无回复)';
  if (data.output_text) return data.output_text;
  const out = data.output;
  if (Array.isArray(out)) {
    const text = out.flatMap(function(o) { return o.content || []; }).map(function(c) { return c.text || c.output_text || ''; }).filter(Boolean).join('\n');
    if (text) return text;
  }
  if (prov.parse) return prov.parse(data);
  return data.choices && data.choices[0] ? data.choices[0].message.content : (data.content && data.content[0] ? data.content[0].text : JSON.stringify(data, null, 2));
}

function apiErrorMessage(status, err, raw) {
  const msg = (err && err.error && err.error.message) || (err && err.message) || raw || ('HTTP ' + status);
  let help = '';
  if (status === 401) help = '\n\n可能原因：API Key 错误、Key 被删除、或没有对应项目权限。';
  else if (status === 402 || status === 429) help = '\n\n可能原因：余额不足、限流、额度用完或模型未开通。';
  else if (status === 404) help = '\n\n可能原因：模型名错误、接口地址错误，或该模型未开放给当前账号。';
  else if (status >= 500) help = '\n\n可能原因：模型服务临时故障，可稍后重试或换一个模型。';
  return '❌ API 错误：' + msg + help;
}

async function aiFetch(url, headers, body) {
  const ctrl = new AbortController();
  const timer = setTimeout(function() { ctrl.abort(); }, AI_TIMEOUT_MS);
  try {
    const resp = await fetch(url, { method: 'POST', headers: headers, body: JSON.stringify(body), signal: ctrl.signal });
    const raw = await resp.text();
    let data = null;
    try { data = raw ? JSON.parse(raw) : null; } catch (e) {}
    if (!resp.ok) throw { isApi: true, status: resp.status, data: data, raw: raw };
    return data;
  } finally { clearTimeout(timer); }
}

// ── AI 对话管理 ──
function selectProvider(id) { AI_CFG.provider = id; AI_CFG.model = (AI_PROVIDERS[id] && AI_PROVIDERS[id].model) || ''; saveAiCfg(AI_CFG); renderAiTab(); }

function saveAiConfig() {
  AI_CFG.key = ((document.getElementById('ai-key-input') || {}).value || '').trim();
  const me = document.getElementById('ai-model-input'); if (me) AI_CFG.model = me.value.trim();
  const ue = document.getElementById('ai-url-input'); if (ue) AI_CFG.customUrl = ue.value.trim();
  saveAiCfg(AI_CFG); toast('✓ AI 配置已保存'); renderAiTab();
}

function copyAiChat() { copyText(aiHistory.map(function(m) { return (m.role === 'user' ? '我' : 'AI') + '：' + m.content; }).join('\n\n'), 'AI对话记录'); }

function clearAiHistory() { aiHistory = []; renderAiTab(); }

async function askAI(prompt) {
  const input = document.getElementById('ai-input'); if (input) input.value = prompt;
  await sendAiMsg();
}

function showAiLoading(text) {
  text = text || '正在分析';
  const msgs = document.getElementById('ai-messages');
  const prov = AI_PROVIDERS[AI_CFG.provider] || AI_PROVIDERS.deepseek;
  if (msgs) {
    const d = document.createElement('div'); d.id = 'ai-loading';
    d.style.cssText = 'display:flex;gap:9px;align-items:flex-start';
    d.innerHTML = '<div style="width:28px;height:28px;border-radius:50%;background:rgba(91,127,255,0.15);display:flex;align-items:center;justify-content:center;font-size:13px">' + prov.icon +
      '</div><div style="padding:10px 13px;border-radius:4px 12px 12px 12px;background:var(--surface2);border:1px solid var(--border);font-size:12px;color:var(--text3)">' + text + '<span id="ai-dots">...</span></div>';
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
    let dots = 0;
    window._aiDotInterval = setInterval(function() {
      const x = document.getElementById('ai-dots'); if (x) x.textContent = '.'.repeat((dots++ % 3) + 1);
    }, 400);
  }
}

function hideAiLoading() { clearInterval(window._aiDotInterval); var el = document.getElementById('ai-loading'); if (el) el.remove(); }

function msgBubble(m) {
  const isUser = m.role === 'user';
  const prov = AI_PROVIDERS[AI_CFG.provider] || AI_PROVIDERS.deepseek;
  return '<div style="display:flex;gap:9px;align-items:flex-start;' + (isUser ? 'flex-direction:row-reverse' : '') + '">' +
    '<div style="width:28px;height:28px;border-radius:50%;background:' + (isUser ? 'var(--accent)' : 'rgba(91,127,255,0.15)') + ';display:flex;align-items:center;justify-content:center;font-size:13px;flex-shrink:0">' + (isUser ? '👤' : prov.icon) + '</div>' +
    '<div style="max-width:84%;padding:10px 13px;border-radius:' + (isUser ? '12px 4px 12px 12px' : '4px 12px 12px 12px') + ';background:' + (isUser ? 'var(--accent)' : 'var(--surface2)') + ';color:' + (isUser ? '#fff' : 'var(--text)') + ';font-size:12px;line-height:1.8;border:1px solid ' + (isUser ? 'transparent' : 'var(--border)') + ';word-break:break-word">' + aiFmt(m.content) + '</div></div>';
}

async function testAiConnection() {
  if (aiLoading) return;
  saveAiConfig();
  const key = AI_CFG.key || ''; if (!key) { toast('请先填入 API Key', 'err'); return; }
  const prov = AI_PROVIDERS[AI_CFG.provider] || AI_PROVIDERS.deepseek;
  const model = AI_CFG.model || prov.model;
  const url = AI_CFG.provider === 'custom' ? (AI_CFG.customUrl || '') : prov.url;
  if (!url) { toast('请填写API地址', 'err'); return; }
  aiLoading = true; aiHistory.push({ role: 'user', content: '测试连接' }); renderAiTab(); showAiLoading('正在测试连接');
  try {
    const messages = [{ role: 'system', content: '你只需要用中文回复：连接成功。' }, { role: 'user', content: '测试连接' }];
    const data = await aiFetch(url, prov.headers(key), buildAiRequest(prov, model, messages));
    hideAiLoading();
    aiHistory.push({ role: 'assistant', content: '✅ 连接成功：' + parseAiResponse(prov, data).slice(0, 300) });
  } catch (e) {
    hideAiLoading();
    const content = e && e.isApi ? apiErrorMessage(e.status, e.data, e.raw) : '❌ 请求失败：' + ((e && e.name === 'AbortError') ? '请求超时' : (e && e.message)) + '\n\n如果浏览器控制台显示 CORS，说明该 API 不允许 HTML 直连，需要使用后端代理，然后在"自定义"中填代理地址。';
    aiHistory.push({ role: 'assistant', content: content });
  }
  aiLoading = false; renderAiTab();
}

async function sendAiMsg() {
  if (aiLoading) return;
  try {
    const key = AI_CFG.key || '';
    if (!key) { toast('请先在「AI分析」页选择平台并填入 API Key', 'err'); return; }
    const input = document.getElementById('ai-input');
    const userMsg = (input ? input.value : '').trim(); if (!userMsg) return;
    if (input) input.value = ''; aiLoading = true;

    const prov = AI_PROVIDERS[AI_CFG.provider] || AI_PROVIDERS.deepseek;
    const model = AI_CFG.model || prov.model;
    const url = AI_CFG.provider === 'custom' ? (AI_CFG.customUrl || '') : prov.url;
    if (!url) { toast('请填写API地址', 'err'); aiLoading = false; return; }

    let context = '';
    try { context = buildContextSummary(); }
    catch (ctxErr) { context = '【数据摘要生成失败】' + ctxErr.message + '\n请检查是否已上传广告报表。'; }

    const sys = '你是一位专业的亚马逊广告分析师，精通PPC广告优化（ACOS、竞价策略、关键词优化、广告位管理）。\n\n以下是用户当前广告账户的真实数据摘要，请严格基于这些数据给出具体、可执行的建议：\n\n' + context + '\n\n回答要求：1.用中文 2.给出具体数字 3.按优先级排列 4.避免泛泛而谈 5.使用工具默认阈值判断：目标ACOS ' + P(CFG.targetAcos) + '、优秀ACOS ' + P(CFG.goodAcos) + '、亏损线 ' + P(CFG.maxAcos) + '。';

    aiHistory.push({ role: 'user', content: userMsg }); renderAiTab(); showAiLoading('正在分析');
    const messages = [{ role: 'system', content: sys }].concat(aiHistory.slice(-8, -1)).concat([{ role: 'user', content: userMsg }]);
    const data = await aiFetch(url, prov.headers(key), buildAiRequest(prov, model, messages));
    hideAiLoading();
    aiHistory.push({ role: 'assistant', content: parseAiResponse(prov, data) });
  } catch (e) {
    hideAiLoading();
    const content = e && e.isApi ? apiErrorMessage(e.status, e.data, e.raw) : '❌ 请求失败：' + ((e && e.name === 'AbortError') ? '请求超时' : (e && e.message)) + '\n\n常见原因：\n• 这个 API 不允许浏览器直连（CORS），需要后端代理\n• API Key 错误或余额不足\n• 模型名不对\n• 当前数据摘要过长，已在新版中自动截断；仍失败可换更大上下文模型';
    aiHistory.push({ role: 'assistant', content: content });
  }
  aiLoading = false; renderAiTab();
}
