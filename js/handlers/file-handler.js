/* ════════════════════════════════════════════
   File Handler — 文件上传、拖拽、处理
   ════════════════════════════════════════════ */

function handleDrop(e) {
  e.preventDefault();
  document.getElementById('dropZone').classList.remove('drag');
  handleFiles({ target: { files: e.dataTransfer.files } });
}

function handleFiles(event) {
  const files = Array.from(event.target.files);
  if (!files.length) return;

  files.forEach(function(file) {
    const reader = new FileReader();
    reader.onerror = function() { toast('读取文件失败：' + file.name, 'err'); };

    reader.onload = function(e) {
      try {
        const buf = e.target.result;
        if (!buf || buf.byteLength === 0) { toast('文件为空：' + file.name, 'err'); return; }

        const isXlsx = file.name.match(/\.xlsx?$/i);
        const isCsv = file.name.match(/\.csv$/i);
        if (!isXlsx && !isCsv) { toast('仅支持 .xlsx 和 .csv 格式：' + file.name, 'err'); return; }

        let rows;
        if (isXlsx) {
          const wb = XLSX.read(buf, { type: 'array', cellDates: false });
          if (!wb.SheetNames.length) { toast('Excel文件无工作表：' + file.name, 'err'); return; }
          rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '', raw: true });
        } else {
          const text = new TextDecoder('utf-8').decode(buf).replace(/^\uFEFF/, '');
          rows = parseCSVText(text);
        }

        if (!rows || rows.length < 2) { toast('文件内容为空或只有标题行：' + file.name, 'err'); return; }

        const type = detectReportType(rows[0]);
        if (!type) {
          const h = rows[0].slice(0, 6).join('、');
          toast('无法识别报表类型：' + file.name + '\n检测到的列：' + h, 'err');
          return;
        }

        // 检测站点
        const siteCode = detectSiteFromRows(rows);
        ensureSite(siteCode);
        activeSite = siteCode;

        const siteDB    = SITES[siteCode].db;
        const siteDates = SITES[siteCode].dates;

        if (type === 'kw')     { siteDB.kw = parseKw(rows);      siteDates.kw = siteDB.kw.dateRange; }
        else if (type === 'tgt')   { siteDB.tgt = parseTgt(rows);    siteDates.tgt = parseDates(rows); }
        else if (type === 'asin')  { siteDB.asin = parseAsin(rows);   siteDates.asin = parseDates(rows); }
        else if (type === 'budget'){ siteDB.budget = parseBudget(rows); siteDates.budget = parseDates(rows); }
        else if (type === 'place') { siteDB.place = parsePlace(rows);  siteDates.place = parseDates(rows); }

        const dr = siteDates[type];
        const dateStr = dr ? ' (' + dr.min + '~' + dr.max + ')' : '';
        const siteInfo = SITE_CONFIGS[siteCode];
        const names = { kw: '✓ 搜索词报告', tgt: '✓ 投放报告', asin: '✓ 推广商品报告', budget: '✓ 预算报告', place: '✓ 广告位报告' };
        toast((siteInfo ? siteInfo.flag : '') + ' ' + (siteInfo ? siteInfo.name : siteCode) + ' ' + (names[type] || '') + ' 加载成功' + dateStr);

        updateReportCards();
        afterLoad();
      } catch (err) {
        console.error('Parse error:', err);
        toast('解析失败：' + file.name + ' — ' + err.message, 'err');
      }
    };

    reader.readAsArrayBuffer(file);
  });

  event.target.value = '';
}

// ── 报表卡片状态更新 ──
function updateReportCards() {
  const map = { kw: 'rc-kw', tgt: 'rc-tgt', asin: 'rc-asin', budget: 'rc-budget', place: 'rc-place' };
  Object.entries(map).forEach(function(entry) {
    const key = entry[0], id = entry[1];
    const el = document.getElementById(id); if (!el) return;
    if (DB[key]) { el.classList.add('loaded'); el.querySelector('.rc-status').textContent = '✓ 已加载'; }
    else { el.classList.remove('loaded'); el.querySelector('.rc-status').textContent = '未上传'; }
  });

  // 侧边栏状态
  const sb = document.getElementById('sb-report-status'); if (!sb) return;
  const loaded = ['kw', 'tgt', 'asin', 'budget', 'place'].filter(function(k) { return DB[k]; });
  const labels = { kw: '搜索词', tgt: '投放', asin: '商品', budget: '预算', place: '广告位' };
  const total = 5, done = loaded.length;

  sb.innerHTML =
    '<div style="margin-bottom:8px">' +
      '<div style="font-size:9px;font-weight:700;color:var(--text3);letter-spacing:0.8px;text-transform:uppercase;margin-bottom:5px">报表状态 ' + done + '/' + total + '</div>' +
      '<div style="height:3px;background:var(--border);border-radius:2px;margin-bottom:7px">' +
        '<div style="height:3px;background:var(--accent);border-radius:2px;width:' + (done / total * 100) + '%;transition:width 0.3s"></div>' +
      '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:3px">' +
        ['kw', 'tgt', 'asin', 'budget', 'place'].map(function(k) {
          return '<span style="font-size:9px;font-weight:700;padding:2px 6px;border-radius:3px;border:1px solid;' +
            (DB[k] ? 'color:var(--green);border-color:rgba(16,185,129,0.35);background:rgba(16,185,129,0.08)' :
                     'color:var(--text3);border-color:var(--border);background:transparent') +
            '">' + (DB[k] ? '✓ ' : '') + ' ' + labels[k] + '</span>';
        }).join('') +
      '</div>' +
    '</div>' +
    '<div onclick="document.getElementById(\'fileInput\').click()" style="text-align:center;padding:5px;background:rgba(91,127,255,0.08);border:1px dashed rgba(91,127,255,0.3);border-radius:5px;cursor:pointer;font-size:10px;color:var(--accent);font-weight:600;margin-bottom:4px">+ 上传/更换报表</div>';
}

// ── ASIN Map 构建 ──
function buildAsinMaps() {
  if (!SITES[activeSite]) return;
  const site = SITES[activeSite];
  site.campAsinMap = {}; site.asinCampMap = {}; site.asinSkuMap = {};
  if (!site.db.asin) return;

  const raw = site.db.asin.rawCampAsin || {};
  Object.entries(raw).forEach(function(entry) {
    const camp = entry[0], asins = entry[1];
    asins.forEach(function(asin) {
      if (!site.campAsinMap[camp]) site.campAsinMap[camp] = [];
      if (!site.campAsinMap[camp].includes(asin)) site.campAsinMap[camp].push(asin);
      if (!site.asinCampMap[asin]) site.asinCampMap[asin] = [];
      if (!site.asinCampMap[asin].includes(camp)) site.asinCampMap[asin].push(camp);
    });
  });

  site.db.asin.items.forEach(function(a) {
    site.asinSkuMap[a.asin] = a.sku || a.asin;
  });
}

// ── afterLoad：所有渲染入口 ──
function afterLoad() {
  buildAsinMaps();

  const hasAny = DB.kw || DB.tgt || DB.asin || DB.budget || DB.place;
  if (hasAny) {
    document.getElementById('upload-area').style.display = 'none';
    document.getElementById('action-content').style.display = 'block';
  }

  if (DB.kw) { renderSidebar(); renderOverview(); renderCampsTab(); renderKwTab(); }
  if (DB.tgt) renderTgtTab();
  if (DB.asin) renderAsinTab();
  if (DB.budget) renderBudgetTab();
  if (DB.place) renderPlaceTab();
  if (DB.kw && DB.asin) renderAsinReport();
  renderActionTab();

  // 否定词区域
  const neg = document.getElementById('negation-section');
  if (neg && DB.kw) {
    neg.style.display = 'block';
    neg.innerHTML = renderNegationView();
  }

  renderSiteSwitcher();
}
