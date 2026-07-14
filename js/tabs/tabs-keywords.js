/* ════════════════════════════════════════════
   Keywords Tab — 搜索词分析（聚合/明细/筛选/导出）
   ════════════════════════════════════════════ */

function kwAsins(k) {
  const srcs =
    (k.sources && k.sources.length
      ? k.sources
          .map(function (s) {
            return s.campaign;
          })
          .filter(Boolean)
      : []) || [];
  const camps = srcs.length ? srcs : [k.campaign || ""];
  const asins = new Set();
  camps.forEach(function (c) {
    (campAsinMap[c] || []).forEach(function (a) {
      asins.add(a);
    });
  });
  return Array.from(asins);
}

function renderKwTab() {
  if (!DB.kw) return;
  const camp =
    selCamp && DB.kw.campaigns[selCamp] ? DB.kw.campaigns[selCamp] : null;
  let detailPool = DB.kw.allDetail,
    aggPool = DB.kw.allAgg,
    title = "全部搜索词";

  if (camp) {
    detailPool = camp.detailKws;
    var kwMap = {};
    camp.detailKws.forEach(function (k) {
      if (!kwMap[k.keyword]) {
        kwMap[k.keyword] = Object.assign({}, k, {
          sources: [
            {
              campaign: k.campaign,
              adGroup: k.adGroup,
              matchType: k.matchType,
            },
          ],
          isMultiCamp: false,
        });
      } else {
        kwMap[k.keyword].impressions += k.impressions;
        kwMap[k.keyword].clicks += k.clicks;
        kwMap[k.keyword].spend += k.spend;
        kwMap[k.keyword].sales += k.sales;
        kwMap[k.keyword].orders += k.orders;
        kwMap[k.keyword].sources.push({
          campaign: k.campaign,
          adGroup: k.adGroup,
          matchType: k.matchType,
        });
        kwMap[k.keyword].isMultiCamp = true;
      }
    });
    aggPool = Object.values(kwMap)
      .map(function (r) {
        const d = diagnose(r);
        d.sources = r.sources;
        d.isMultiCamp = r.sources.length > 1;
        return d;
      })
      .sort(function (a, b) {
        return b.spend - a.spend;
      });

    if (selAdg) {
      const ag = camp.adGroupList.find(function (a) {
        return a.name === selAdg;
      });
      if (ag) {
        detailPool = ag.keywords;
        aggPool = aggPool.filter(function (k) {
          return k.sources.some(function (s) {
            return s.adGroup === selAdg;
          });
        });
      }
    }
    title = camp.name + (selAdg ? " › " + selAdg.substring(0, 22) : "");
  }

  const pool = kwView === "agg" ? aggPool : detailPool;
  const stats = aggStats(pool),
    tc = cntTags(pool),
    adv = camp ? campAdvice(camp.name) : null;

  let h =
    '<div class="sec-title">' +
    title +
    '</div><div class="sec-sub">' +
    pool.length +
    "条 · " +
    (kwView === "agg" ? "聚合视图" : "明细视图") +
    "</div>";
  if (adv && adv.advices.length && !selAdg)
    h +=
      '<div class="ai-box" style="margin-bottom:13px"><div class="ai-title">🤖 "' +
      camp.name +
      '" AI建议</div>' +
      adv.advices
        .map(function (a) {
          return '<div class="ai-line ' + a.level + '">' + a.text + "</div>";
        })
        .join("") +
      "</div>";

  var allTagsForDisplay = ["全部"].concat(
    Array.from(
      new Set(
        pool
          .map(function (k) {
            return k.tag;
          })
          .filter(Boolean),
      ),
    ),
  );

  h +=
    '<div class="stat-row" style="margin-bottom:11px">' +
    [
      { l: "词数", v: pool.length + "条" },
      { l: "花费", v: M(stats.spend), c: "var(--red)" },
      { l: "销售额", v: M(stats.sales), c: "var(--green)" },
      { l: "ACOS", v: stats.acos > 9 ? "∞" : P(stats.acos), c: AC(stats.acos) },
      { l: "CVR", v: P(stats.cvr) },
    ]
      .map(function (m) {
        return (
          '<div class="scard"><div class="sl">' +
          m.l +
          '</div><div class="sv" style="color:' +
          (m.c || "var(--text)") +
          '">' +
          m.v +
          "</div></div>"
        );
      })
      .join("") +
    "</div>";

  h +=
    '<div style="display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin-bottom:10px">' +
    '<div class="view-toggle"><button class="vt ' +
    (kwView === "agg" ? "on" : "") +
    '" onclick="setKwView(\'agg\')">📊 聚合(' +
    aggPool.length +
    ')</button><button class="vt ' +
    (kwView === "detail" ? "on" : "") +
    '" onclick="setKwView(\'detail\')">📋 明细(' +
    detailPool.length +
    ")</button></div>" +
    (!selCamp && kwView === "agg"
      ? '<span style="font-size:10px;color:var(--accent);background:rgba(91,127,255,0.1);padding:2px 8px;border-radius:4px;border:1px solid rgba(91,127,255,0.2)">🔀 跨活动重叠: ' +
        aggPool.filter(function (k) {
          return k.isMultiCamp;
        }).length +
        "词</span>"
      : "") +
    '<button onclick="exportKwExcel()" style="margin-left:auto;background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.35);color:var(--green);border-radius:5px;padding:4px 12px;font-size:11px;font-weight:700;cursor:pointer;font-family:var(--sans)">⬇ 导出 Excel</button></div>';

  if (camp && camp.adGroupList.length > 1)
    h +=
      '<div class="adg-tabs"><div class="adg-tab ' +
      (!selAdg ? "on" : "") +
      '" onclick="goAdg(null)">全部广告组</div>' +
      camp.adGroupList
        .map(function (ag) {
          return (
            '<div class="adg-tab ' +
            (selAdg === ag.name ? "on" : "") +
            '" onclick="goAdg(\'' +
            esc(ag.name) +
            "')\">" +
            (ag.name.length > 18 ? ag.name.substring(0, 18) + "..." : ag.name) +
            "(" +
            ag.keywords.length +
            ")</div>"
          );
        })
        .join("") +
      "</div>";

  // Filter strip
  h +=
    '<div class="fstrip">' +
    '<input type="text" id="kwQ" placeholder="🔍 搜索词..." oninput="applyKwFilter()">' +
    '<select id="kwSort" onchange="applyKwFilter()"><option value="spend">按花费</option><option value="clicks">按点击</option><option value="orders">按订单</option><option value="acos">按ACOS↑</option><option value="ctr">按CTR↓</option><option value="cpc">按CPC↓</option><option value="impressions">按展示</option></select>' +
    '<select id="kwMt" onchange="applyKwFilter()"><option value="全部">全部匹配</option><option value="广泛">广泛</option><option value="词组">词组</option><option value="精准">精准</option><option value="自动">自动</option></select>' +
    '<div style="display:flex;gap:4px;flex-wrap:wrap">' +
    allTagsForDisplay
      .map(function (t) {
        const c = PT[t] || {};
        const isA = kwTag === t;
        const cnt = t === "全部" ? pool.length : tc[t] || 0;
        return (
          '<button class="fpill ' +
          (isA ? "on" : "") +
          '" onclick="setKwTag(\'' +
          t +
          '\')" title="">' +
          (t === "全部"
            ? "全部(" + cnt + ")"
            : (c.icon || "") + " " + t + "(" + cnt + ")") +
          "</button>"
        );
      })
      .join("") +
    "</div>" +
    '<span id="kwCnt" style="font-size:10px;color:var(--text3);margin-left:auto"></span>' +
    '<button onclick="copyCurrentKwList()" title="复制当前筛选列表的所有搜索词" style="flex-shrink:0;background:var(--surface2);border:1px solid var(--border2);color:var(--text3);border-radius:5px;padding:4px 10px;font-size:10px;font-weight:600;cursor:pointer;font-family:var(--sans);white-space:nowrap" onmouseover="this.style.borderColor=\'var(--accent)\';this.style.color=\'var(--accent)\'" onmouseout="this.style.borderColor=\'var(--border2)\';this.style.color=\'var(--text3)\'">⎘ 批量复制</button></div>' +
    '<div id="kwList"></div>' +
    '<div id="kwPager" style="display:flex;align-items:center;justify-content:center;gap:8px;margin-top:10px"></div>';

  document.getElementById("kw-content").innerHTML = h;
  window._kwPool = pool;
  applyKwFilter();

  // 注入日期条和警告面板
  const el = document.getElementById("kw-content");
  if (el) {
    const prefix = dateRangeBar() + renderWarningsPanel();
    if (prefix) el.innerHTML = prefix + el.innerHTML;
  }
}

function setKwView(v) {
  kwView = v;
  kwTag = "全部";
  kwExpIdx = null;
  kwPage = 1; // 切换视图时回到第一页
  renderKwTab();
}
function setKwTag(t) {
  kwTag = t;
  kwExpIdx = null;
  kwPage = 1; // 切换标签筛选时回到第一页
  renderKwTab();
}

// ── 分页跳转 ──
function goKwPage(n) {
  kwPage = n;
  applyKwFilter(); // 只重新筛选渲染，不重建整个页面
}

function applyKwFilter() {
  const pool = window._kwPool || [];
  const q = (document.getElementById("kwQ") || {}).value || "";
  const srt = (document.getElementById("kwSort") || {}).value || "spend";
  const mt = (document.getElementById("kwMt") || {}).value || "全部";

  var res = pool
    .slice()
    .sort(function (a, b) {
      if (srt === "spend") return b.spend - a.spend;
      if (srt === "clicks") return b.clicks - a.clicks;
      if (srt === "orders") return b.orders - a.orders;
      if (srt === "impressions") return b.impressions - a.impressions;
      if (srt === "ctr") return b.ctr - a.ctr;
      if (srt === "cpc") return b.cpc - a.cpc;
      if (srt === "acos") {
        return (a.acos <= 0 ? 999 : a.acos) - (b.acos <= 0 ? 999 : b.acos);
      }
      return 0;
    })
    .filter(function (r) {
      return (
        (kwTag === "全部" || r.tag === kwTag) &&
        (mt === "全部" || r.matchType === mt) &&
        (!q || r.keyword.toLowerCase().includes(q.toLowerCase()))
      );
    });

  const cl = document.getElementById("kwCnt");
  if (cl)
    cl.textContent =
      res.length < pool.length ? res.length + "/" + pool.length : "";
  const container = document.getElementById("kwList");
  if (!container) return;

  // ── 分页 ──
  var totalPages = Math.ceil(res.length / kwPageSize) || 1;
  if (kwPage > totalPages) kwPage = totalPages;
  if (kwPage < 1) kwPage = 1;
  var startIdx = (kwPage - 1) * kwPageSize;
  var pageItems = res.slice(startIdx, startIdx + kwPageSize);

  // 渲染当前页
  container.innerHTML = pageItems.length
    ? pageItems
        .map(function (r, i) {
          return kwCardHTML(r, startIdx + i);
        })
        .join("")
    : '<div style="text-align:center;padding:30px;color:var(--text3)">没有匹配的搜索词</div>';

  // 渲染分页条
  var pager = document.getElementById("kwPager");
  if (pager) {
    pager.innerHTML =
      totalPages <= 1
        ? ""
        : '<span style="font-size:10px;color:var(--text3);margin-right:8px">共 ' +
          res.length +
          " 条 / " +
          totalPages +
          " 页</span>" +
          '<button onclick="goKwPage(' +
          (kwPage - 1) +
          ')" ' +
          (kwPage <= 1 ? "disabled" : "") +
          ' style="padding:3px 10px;border:1px solid var(--border2);background:var(--surface2);color:' +
          (kwPage <= 1 ? "var(--text3)" : "var(--accent)") +
          ';border-radius:4px;cursor:pointer;font-size:11px;font-family:var(--sans)">◀ 上一页</button>' +
          '<span style="font-size:11px;color:var(--text2);margin:0 8px;font-family:var(--mono)">' +
          kwPage +
          " / " +
          totalPages +
          "</span>" +
          '<button onclick="goKwPage(' +
          (kwPage + 1) +
          ')" ' +
          (kwPage >= totalPages ? "disabled" : "") +
          ' style="padding:3px 10px;border:1px solid var(--border2);background:var(--surface2);color:' +
          (kwPage >= totalPages ? "var(--text3)" : "var(--accent)") +
          ';border-radius:4px;cursor:pointer;font-size:11px;font-family:var(--sans)">下一页 ▶</button>';
  }
}

function kwCardHTML(r, idx) {
  const cfg = {
    color: r.tagColor || (PT[r.tag] && PT[r.tag].color) || "#6b7280",
  };
  const isExp = kwExpIdx === idx;
  const av = r.acos <= 0 ? "—" : r.acos > 9 ? "∞" : P(r.acos);
  const isDetail = kwView === "detail";
  const ASIN_COLORS = ["#5b7fff", "#10b981", "#f59e0b", "#ef4444", "#a855f7"];
  const allAsins = Array.from(new Set(Object.keys(asinSkuMap)));

  const myAsins = kwAsins(r);
  var asinShow = myAsins.slice(0, 5);
  var asinMore = myAsins.length > 5 ? ' ...等' + myAsins.length + '个' : '';
  const asinBadges = asinShow
    .map(function (a) {
      const ci = allAsins.indexOf(a);
      const col = ASIN_COLORS[ci >= 0 ? ci % ASIN_COLORS.length : 0];
      const sku = (asinSkuMap[a] || a).substring(0, 10);
      return (
        '<span title="' +
        a +
        '" style="display:inline-flex;align-items:center;gap:3px;font-size:9px;font-weight:700;padding:1px 6px;border-radius:3px;border:1px solid ' +
        col +
        "50;background:" +
        col +
        "14;color:" +
        col +
        ';margin-left:3px"><span style="width:5px;height:5px;border-radius:50%;background:' +
        col +
        ';display:inline-block"></span>' +
        sku +
        "</span>"
      );
    })
    .join("");

  let srcH = "";
  if (isDetail)
    srcH =
      '<span style="font-size:10px;color:var(--accent);background:rgba(91,127,255,0.1);padding:1px 7px;border-radius:4px;border:1px solid rgba(91,127,255,0.2);margin-left:4px">📢 ' +
      r.campaign.substring(0, 18) +
      "</span>";
  else if (r.isMultiCamp)
    srcH =
      '<span style="font-size:10px;color:var(--accent2);background:rgba(168,85,247,0.1);padding:1px 7px;border-radius:4px;border:1px solid rgba(168,85,247,0.2);margin-left:4px">🔀 跨' +
      r.sources.length +
      "活动</span>";
  else if (r.sources && r.sources[0])
    srcH =
      '<span style="font-size:10px;color:var(--text3);background:var(--surface2);padding:1px 7px;border-radius:4px;margin-left:4px">📢 ' +
      r.sources[0].campaign.substring(0, 16) +
      "</span>";

  var expBody = "";
  if (isExp) {
    expBody =
      '<div class="kw-body">' +
      (isDetail
        ? '<div style="font-size:10px;color:var(--accent);background:rgba(91,127,255,0.08);padding:5px 9px;border-radius:5px;margin-top:8px;border:1px solid rgba(91,127,255,0.2);display:inline-block">📢 ' +
          r.campaign +
          " › " +
          r.adGroup.substring(0, 30) +
          "</div>"
        : "") +
      (!isDetail && r.sources && r.sources.length > 0
        ? '<div style="margin-top:8px"><div style="font-size:10px;font-weight:700;color:var(--text3);margin-bottom:5px">来源活动</div>' +
          r.sources
            .map(function (s) {
              return (
                '<div style="display:flex;align-items:center;gap:7px;padding:5px 8px;background:var(--surface2);border-radius:5px;margin-bottom:3px;border:1px solid var(--border)"><span style="font-size:10px;color:var(--accent);flex:1">📢 ' +
                s.campaign +
                '</span><span style="font-size:10px;color:var(--text3)">📁 ' +
                s.adGroup.substring(0, 18) +
                "</span>" +
                matchH(s.matchType) +
                "</div>"
              );
            })
            .join("") + asinMore +
          "</div>"
        : "") +
      (myAsins.length
        ? '<div style="margin-top:8px;display:flex;gap:5px;flex-wrap:wrap;align-items:center"><span style="font-size:10px;color:var(--text3)">推广商品：</span>' +
          asinShow
            .map(function (a) {
              const ci = allAsins.indexOf(a);
              const col = ASIN_COLORS[ci >= 0 ? ci % ASIN_COLORS.length : 0];
              return (
                '<span style="font-size:10px;font-weight:700;padding:2px 8px;border-radius:4px;border:1px solid ' +
                col +
                "50;background:" +
                col +
                "14;color:" +
                col +
                ';font-family:var(--mono)">' +
                a +
                "</span>"
              );
            })
            .join("") +
          "</div>"
        : "") +
      '<div style="margin-top:10px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px">' +
      '<div style="background:var(--surface2);border-radius:7px;padding:8px 10px;border:1px solid var(--border)"><div style="font-size:9px;color:var(--text3);font-weight:700;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:5px">📊 转化效能</div>' +
      dimTagH(r.cvrTag || "零点击", CVR_TAGS) +
      '<div style="font-size:10px;color:var(--text2);margin-top:4px;line-height:1.5">' +
      (
        (CVR_TAGS[r.cvrTag || "零点击"] || {}).desc ||
        function () {
          return "";
        }
      )(r) +
      "</div></div>" +
      '<div style="background:var(--surface2);border-radius:7px;padding:8px 10px;border:1px solid var(--border)"><div style="font-size:9px;color:var(--text3);font-weight:700;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:5px">📡 流量质量</div>' +
      dimTagH(r.ctrTag || "冷启动", CTR_TAGS) +
      '<div style="font-size:10px;color:var(--text2);margin-top:4px;line-height:1.5">' +
      (
        (CTR_TAGS[r.ctrTag || "冷启动"] || {}).desc ||
        function () {
          return "";
        }
      )(r) +
      "</div></div>" +
      '<div style="background:var(--surface2);border-radius:7px;padding:8px 10px;border:1px solid var(--border)"><div style="font-size:9px;color:var(--text3);font-weight:700;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:5px">💰 投资回报</div>' +
      dimTagH(r.roiTag || "零花费", ROI_TAGS) +
      '<div style="font-size:10px;color:var(--text2);margin-top:4px;line-height:1.5">' +
      (
        (ROI_TAGS[r.roiTag || "零花费"] || {}).desc ||
        function () {
          return "";
        }
      )(r) +
      "</div></div></div>" +
      '<div style="margin-top:8px;padding:9px 11px;border-radius:7px;border-left:3px solid ' +
      cfg.color +
      ";background:" +
      cfg.color +
      '08;display:flex;align-items:center;gap:10px"><div style="flex:1"><div style="display:flex;align-items:center;gap:6px;margin-bottom:4px">' +
      tagH(r.tag, false) +
      '<span style="font-size:11px;font-weight:700;color:' +
      cfg.color +
      '">→ ' +
      (r.tagAction || "") +
      '</span></div><div style="font-size:11px;color:var(--text2)">' +
      (r.tips && r.tips.length
        ? r.tips
            .map(function (t, i) {
              return i + 1 + ". " + t;
            })
            .join("  ")
        : "") +
      "</div></div></div>" +
      '<div class="kw-pills" style="margin-top:8px"><span class="kpill">CTR ' +
      P(r.ctr) +
      '</span><span class="kpill">CVR ' +
      P(r.cvr) +
      '</span><span class="kpill">CPC ' +
      Md(r.cpc) +
      '</span><span class="kpill">ACOS ' +
      (r.acos <= 0 ? "无" : r.acos > 9 ? "∞" : P(r.acos)) +
      '</span><span class="kpill">ROAS ' +
      (r.sales > 0 ? (r.sales / r.spend).toFixed(1) + "x" : "—") +
      '</span><span class="kpill">销售额 ' +
      M(r.sales) +
      "</span></div>" +
      (r.confidence && r.confidence.note
        ? '<div style="margin-top:6px;font-size:10px;padding:5px 9px;border-radius:5px;background:' +
          r.confidence.color +
          "12;border:1px solid " +
          r.confidence.color +
          "30;color:" +
          r.confidence.color +
          '">⚠ 置信度' +
          r.confidence.level +
          "：" +
          r.confidence.note +
          "</div>"
        : "") +
      "</div>";
  }

  return (
    '<div class="kw-card" style="' +
    (isExp ? "border-color:" + cfg.color + "40" : "") +
    '"><div class="kw-hdr" style="' +
    (isExp ? "background:" + cfg.color + "06" : "") +
    '" onclick="toggleKw(' +
    idx +
    ')"><span style="font-size:10px;color:var(--text3);font-family:var(--mono);min-width:22px">' +
    (idx + 1) +
    '</span><div style="flex:1;min-width:0"><div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-bottom:2px"><span class="kw-text">' +
    r.keyword +
    "</span>" +
    copyBtn(r.keyword) +
    matchH(r.matchType) +
    srcH +
    asinBadges + asinMore +
    '</div><div style="display:flex;gap:4px;align-items:center">' +
    (r.tag ? tagH(r.tag) : "") +
    '<span style="font-size:10px;color:var(--text3);background:var(--surface2);padding:1px 6px;border-radius:4px;border:1px solid var(--border)">' +
    r.attr +
    "</span>" +
    (r.confidence ? confBadge(r.confidence) : "") +
    '</div></div><div class="kw-mets">' +
    [
      { l: "展示", v: N(r.impressions) },
      { l: "点击", v: r.clicks },
      { l: "CTR", v: P(r.ctr) },
      { l: "CPC", v: Md(r.cpc) },
      { l: "花费", v: M(r.spend), c: "var(--red)" },
      { l: "销售", v: M(r.sales), c: "var(--green)" },
      {
        l: "销量",
        v: r.orders,
        c: r.orders > 0 ? "var(--accent)" : "var(--text3)",
      },
      { l: "ACOS", v: av, c: AC(r.acos) },
      { l: "CVR", v: P(r.cvr) },
    ]
      .map(function (m) {
        return (
          '<div class="kmet"><div class="kml">' +
          m.l +
          '</div><div class="kmv" style="color:' +
          (m.c || "var(--text)") +
          '">' +
          m.v +
          "</div></div>"
        );
      })
      .join("") +
    '</div><span style="color:var(--text3);font-size:11px;margin-left:4px">' +
    (isExp ? "▲" : "▼") +
    "</span></div>" +
    expBody +
    "</div>"
  );
}

function toggleKw(idx) {
  kwExpIdx = kwExpIdx === idx ? null : idx;
  applyKwFilter();
}

function copyCurrentKwList() {
  const pool = window._kwPool || [];
  const q = (document.getElementById("kwQ") || {}).value || "";
  const mt = (document.getElementById("kwMt") || {}).value || "全部";
  const filtered = pool.filter(function (r) {
    return (
      (kwTag === "全部" || r.tag === kwTag) &&
      (mt === "全部" || r.matchType === mt) &&
      (!q || r.keyword.toLowerCase().includes(q.toLowerCase()))
    );
  });
  if (!filtered.length) {
    toast("当前列表为空", "err");
    return;
  }
  copyList(
    filtered.map(function (r) {
      return r.keyword;
    }),
    filtered.length + "条搜索词",
  );
}

// ── 搜索词 Excel 导出 ──
function exportKwExcel() {
  if (!DB.kw) {
    toast("请先上传搜索词报表", "err");
    return;
  }
  const camp =
    selCamp && DB.kw.campaigns[selCamp] ? DB.kw.campaigns[selCamp] : null;
  var pool;
  if (kwView === "agg") {
    if (camp) {
      var kwMap = {};
      camp.detailKws.forEach(function (k) {
        if (!kwMap[k.keyword])
          kwMap[k.keyword] = Object.assign({}, k, {
            sources: [
              {
                campaign: k.campaign,
                adGroup: k.adGroup,
                matchType: k.matchType,
              },
            ],
          });
        else {
          kwMap[k.keyword].impressions += k.impressions;
          kwMap[k.keyword].clicks += k.clicks;
          kwMap[k.keyword].spend += k.spend;
          kwMap[k.keyword].sales += k.sales;
          kwMap[k.keyword].orders += k.orders;
        }
      });
      pool = Object.values(kwMap)
        .map(function (r) {
          var d = diagnose(r);
          d.sources = r.sources;
          return d;
        })
        .sort(function (a, b) {
          return b.spend - a.spend;
        });
    } else {
      pool = DB.kw.allAgg;
    }
  } else {
    pool = camp ? camp.detailKws : DB.kw.allDetail;
  }

  const wb = XLSX.utils.book_new();
  const date = new Date().toISOString().slice(0, 10);
  const title = camp ? camp.name.substring(0, 20) : "全部";

  const mainHdr = [
    "搜索词",
    "综合标签",
    "行动建议",
    "匹配类型",
    "广告活动",
    "花费($)",
    "销售额($)",
    "ACOS(%)",
    "ROAS",
    "点击",
    "展示",
    "CTR(%)",
    "CVR(%)",
    "订单",
    "CPC($)",
    "词类型",
    "转化效能标签",
    "流量质量标签",
    "投资回报标签",
  ];
  const mainRows = pool.map(function (k) {
    return [
      k.keyword,
      k.tag,
      k.tagAction || "",
      k.matchType,
      k.campaign || "",
      +k.spend.toFixed(2),
      +k.sales.toFixed(2),
      k.acos > 9 ? "" : +(k.acos * 100).toFixed(1),
      k.sales > 0 ? +(k.sales / k.spend).toFixed(2) : "",
      k.clicks,
      k.impressions,
      +(k.ctr * 100).toFixed(2),
      +(k.cvr * 100).toFixed(2),
      k.orders,
      +k.cpc.toFixed(2),
      k.attr || "",
      k.cvrTag || "",
      k.ctrTag || "",
      k.roiTag || "",
    ];
  });
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.aoa_to_sheet([mainHdr].concat(mainRows)),
    "综合明细",
  );
  XLSX.writeFile(wb, "搜索词分析_" + title + "_" + date + ".xlsx");
  toast("✓ 已导出：搜索词分析_" + title + "_" + date + ".xlsx");
}
