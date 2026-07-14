/* ════════════════════════════════════════════
   Extra Tabs: Targeting, ASIN, Budget, Placement, AI
   ════════════════════════════════════════════ */

// ════════════════ TARGETING TAB ══════════════
function renderTgtTab() {
  if (!DB.tgt) return;
  let auto = DB.tgt.filter(function (t) {
    return t.isAuto;
  });
  let asinT = DB.tgt.filter(function (t) {
    return t.isAsin;
  });
  let manual = DB.tgt.filter(function (t) {
    return !t.isAuto && !t.isAsin;
  });
  if (tgtTagFilter !== "全部") {
    auto = auto.filter(function (t) {
      return t.tag === tgtTagFilter;
    });
    asinT = asinT.filter(function (t) {
      return t.tag === tgtTagFilter;
    });
    manual = manual.filter(function (t) {
      return t.tag === tgtTagFilter;
    });
  }

  // ── 投放分页（每组独立切片，共用页码） ──
  var PAGE = 25;
  var allCounts = [auto.length, asinT.length, manual.length];
  var maxTotal = Math.max.apply(null, allCounts);
  var totalPages = Math.ceil(maxTotal / PAGE) || 1;
  if (tgtPage > totalPages) tgtPage = totalPages;
  if (tgtPage < 1) tgtPage = 1;
  auto   = auto.slice((tgtPage - 1) * PAGE, tgtPage * PAGE);
  asinT  = asinT.slice((tgtPage - 1) * PAGE, tgtPage * PAGE);
  manual = manual.slice((tgtPage - 1) * PAGE, tgtPage * PAGE);

  var rowH = function (t) {
    const av = t.acos <= 0 ? "—" : t.acos > 9 ? "∞" : P(t.acos);
    const isGood = t.tag.includes("🔥") || t.tag.includes("✅");
    const isBad = t.tag.includes("💸") || t.tag.includes("🔴");
    return (
      '<div class="tgt-row"><div style="flex:0 0 80px"><span style="font-size:10px;font-weight:700;padding:2px 7px;border-radius:4px;border:1px solid;' +
      (isGood
        ? "color:var(--green);border-color:rgba(16,185,129,0.35);background:rgba(16,185,129,0.08)"
        : isBad
          ? "color:var(--red);border-color:rgba(239,68,68,0.35);background:rgba(239,68,68,0.08)"
          : "color:var(--text3);border-color:var(--border);background:var(--surface2)") +
      '">' +
      t.tag +
      "</span></div>" +
      '<div class="tgt-name">' +
      t.targeting +
      "</div>" +
      '<span style="font-size:10px;color:var(--accent)">📢 ' +
      Array.from(t.camps).slice(0, 5).join(", ") +
      "</span>" +
      matchH(t.matchType) +
      '<div class="tgt-mets">' +
      [
        { l: "花费", v: M(t.spend), c: "var(--red)" },
        { l: "销售", v: M(t.sales), c: "var(--green)" },
        { l: "订单", v: t.orders, c: "var(--accent)" },
        { l: "ACOS", v: av, c: AC(t.acos) },
        { l: "CVR", v: P(t.cvr) },
      ]
        .map(function (m) {
          return (
            '<div class="tmet"><div class="tml">' +
            m.l +
            '</div><div class="tmv" style="color:' +
            (m.c || "var(--text)") +
            '">' +
            m.v +
            "</div></div>"
          );
        })
        .join("") +
      "</div></div>"
    );
  };
  var secH = function (title, items) {
    return items.length
      ? '<div style="margin-bottom:18px"><div style="font-size:11px;font-weight:700;color:var(--text3);letter-spacing:0.8px;text-transform:uppercase;margin-bottom:8px">' +
          title +
          "</div>" +
          items.map(rowH).join("") +
          "</div>"
      : "";
  };

  document.getElementById("tgt-content").innerHTML =
    '<div class="sec-title">🎯 投放分析</div><div class="sec-sub">你设置的投放目标表现对比</div>' +
    '<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:12px">' +
    [
      "全部",
      "🔥 高效",
      "✅ 良好",
      "🔴 亏损",
      "👁 待观察",
      "💸 白耗",
      "⚪ 无花费",
    ]
      .map(function (tag) {
        return (
          '<button class="fpill ' +
          (tgtTagFilter === tag ? "on" : "") +
          '" onclick="tgtTagFilter=\'' +
          tag +
          "';renderTgtTab()\">" +
          tag +
          "</button>"
        );
      })
      .join("") +
    "</div>" +
    secH("🤖 自动投放类型", auto) +
    secH("📦 ASIN/类目定向", asinT) +
    secH("🔑 手动关键词投放", manual) +
    // ── 投放分页条 ──
    (totalPages <= 1
      ? ""
      : '<div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-top:14px">' +
        '<span style="font-size:10px;color:var(--text3);margin-right:8px">每组最多 ' + maxTotal + ' 条 / ' + totalPages + ' 页</span>' +
        '<button onclick="tgtPage=' + (tgtPage - 1) + ';renderTgtTab()" ' +
        (tgtPage <= 1 ? "disabled" : "") +
        ' style="padding:3px 10px;border:1px solid var(--border2);background:var(--surface2);color:' +
        (tgtPage <= 1 ? "var(--text3)" : "var(--accent)") +
        ';border-radius:4px;cursor:pointer;font-size:11px;font-family:var(--sans)">◀ 上一页</button>' +
        '<span style="font-size:11px;color:var(--text2);margin:0 8px;font-family:var(--mono)">' + tgtPage + ' / ' + totalPages + '</span>' +
        '<button onclick="tgtPage=' + (tgtPage + 1) + ';renderTgtTab()" ' +
        (tgtPage >= totalPages ? "disabled" : "") +
        ' style="padding:3px 10px;border:1px solid var(--border2);background:var(--surface2);color:' +
        (tgtPage >= totalPages ? "var(--text3)" : "var(--accent)") +
        ';border-radius:4px;cursor:pointer;font-size:11px;font-family:var(--sans)">下一页 ▶</button>' +
        '</div>');
}

// ════════════════ ASIN TAB ═══════════════════
function renderAsinTab() {
  if (!DB.asin) return;
  document.getElementById("asin-content").innerHTML =
    '<div class="sec-title">📦 推广商品分析</div>' +
    '<div class="sec-sub">' +
    DB.asin.items.length +
    "个在投ASIN的独立表现</div>" +
    '<div class="asin-row">' +
    DB.asin.items
      .map(function (a) {
        const acColor = AC(a.acos);
        const tag =
          a.acos > 0.4
            ? "⚠️ 亏损款"
            : a.acos > 0.2
              ? "🟡 待优化"
              : a.acos > 0
                ? "✅ 健康"
                : "⚪ 无转化";
        return (
          '<div class="asin-card"><div class="asin-code">' +
          a.asin +
          '</div><div class="asin-sku">' +
          a.sku +
          "</div>" +
          '<div style="margin-bottom:9px"><span style="font-size:11px;font-weight:700;padding:3px 9px;border-radius:5px;border:1px solid;color:' +
          acColor +
          ";border-color:" +
          acColor +
          '40">' +
          tag +
          "</span></div>" +
          '<div class="asin-stat-grid">' +
          [
            { l: "花费", v: M(a.spend), c: "var(--red)" },
            { l: "销售额", v: M(a.sales), c: "var(--green)" },
            { l: "ACOS", v: a.acos > 9 ? "∞" : P(a.acos), c: acColor },
            { l: "订单", v: a.orders, c: "var(--accent)" },
            { l: "CTR", v: P(a.ctr) },
            { l: "CVR", v: P(a.cvr) },
          ]
            .map(function (m) {
              return (
                '<div class="asin-stat"><div class="asl">' +
                m.l +
                '</div><div class="asv" style="color:' +
                (m.c || "var(--text)") +
                '">' +
                m.v +
                "</div></div>"
              );
            })
            .join("") +
          "</div>" +
          '<div style="margin-top:9px"><div style="font-size:9px;font-weight:700;color:var(--text3);letter-spacing:0.5px;text-transform:uppercase;margin-bottom:5px">活动内表现</div>' +
          Object.entries(a.campBreakdown)
            .sort(function (x, y) {
              return y[1].spend - x[1].spend;
            })
            .map(function (e) {
              var s = e[1];
              var ca = s.sales > 0 ? s.spend / s.sales : 0;
              return (
                '<div style="display:flex;align-items:center;gap:5px;padding:4px 7px;background:var(--surface2);border-radius:4px;margin-bottom:3px;border:1px solid var(--border)"><span style="flex:1;font-size:10px;color:var(--text2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' +
                e[0].substring(0, 20) +
                '</span><span style="font-family:var(--mono);font-size:10px;color:var(--red)">' +
                M(s.spend) +
                '</span><span style="font-family:var(--mono);font-size:10px;color:' +
                AC(ca) +
                '">' +
                (ca > 9 ? "∞" : P(ca)) +
                "</span></div>"
              );
            })
            .join("") +
          "</div></div>"
        );
      })
      .join("") +
    "</div>";
}

// ════════════════ BUDGET TAB ═════════════════
function renderBudgetTab() {
  if (!DB.budget) return;
  const camps = Object.entries(DB.budget).sort(function (a, b) {
    return b[1].spend - a[1].spend;
  });
  document.getElementById("budget-content").innerHTML =
    '<div class="sec-title">💰 预算分析</div><div class="sec-sub">预算利用率 · 建议预算 · 预计错失机会</div>' +
    filteredCamps
      .map(function (e) {
        const camp = e[0],
          b = e[1];
        const pct = Math.min(100, b.avgInBudget),
          barC =
            pct > 80
              ? "var(--green)"
              : pct > 50
                ? "var(--yellow)"
                : "var(--red)";
        const gap = b.suggested - b.budget;
        let sig = "✅ 正常",
          sigC = "var(--green)";
        if (b.avgInBudget < 60 && b.acos > 0 && b.acos < 0.3) {
          sig = "🔥 优质但预算受限";
          sigC = "var(--green)";
        } else if (b.avgInBudget < 60) {
          sig = "⏰ 预算受限";
          sigC = "var(--yellow)";
        } else if (b.acos > 0.5) {
          sig = "🔴 ACOS过高";
          sigC = "var(--red)";
        }
        return (
          '<div class="camp-card" style="margin-bottom:8px"><div style="padding:12px 14px">' +
          '<div style="display:flex;align-items:center;gap:9px;margin-bottom:8px"><div style="flex:1;min-width:0"><div class="camp-name">' +
          camp +
          '</div><div style="font-size:10px;color:var(--text3)">' +
          b.targeting +
          " · " +
          b.strategy +
          '</div></div><span style="font-size:11px;font-weight:700;color:' +
          sigC +
          ';white-space:nowrap">' +
          sig +
          "</span></div>" +
          '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:9px">' +
          [
            { l: "日预算", v: M(b.budget) },
            {
              l: "建议预算",
              v: M(b.suggested),
              c: gap > 0 ? "var(--yellow)" : "var(--text)",
            },
            { l: "ACOS", v: b.acos > 0 ? P(b.acos) : "无转化", c: AC(b.acos) },
            { l: "本期花费", v: M(b.spend) },
          ]
            .map(function (m) {
              return (
                '<div class="asin-stat"><div class="asl">' +
                m.l +
                '</div><div class="asv" style="font-size:12px;color:' +
                (m.c || "var(--text)") +
                '">' +
                m.v +
                "</div></div>"
              );
            })
            .join("") +
          "</div>" +
          '<div style="font-size:10px;color:var(--text3);margin-bottom:3px">预算内时间 ' +
          b.avgInBudget.toFixed(0) +
          "%</div>" +
          '<div class="budget-bar-wrap"><div class="budget-bar" style="width:' +
          pct +
          "%;background:" +
          barC +
          '"></div></div>' +
          '<div style="display:flex;justify-content:space-between;margin-top:5px"><span style="font-size:10px;color:var(--text3)">错失点击 ' +
          b.missClickMin.toFixed(0) +
          "~" +
          b.missClickMax.toFixed(0) +
          '次</span><span style="font-size:10px;color:var(--yellow)">错失销售 ' +
          M(b.missSalesMin) +
          "~" +
          M(b.missSalesMax) +
          "</span></div></div></div>"
        );
      })
      .join("");
}

// ════════════════ PLACEMENT TAB ══════════════
function renderPlaceTab() {
  if (!DB.place) return;
  const global = {
    顶部: { spend: 0, sales: 0, orders: 0, clicks: 0, impressions: 0 },
    其余: { spend: 0, sales: 0, orders: 0, clicks: 0, impressions: 0 },
    商品页: { spend: 0, sales: 0, orders: 0, clicks: 0, impressions: 0 },
  };
  Object.values(DB.place).forEach(function (camp) {
    Object.entries(camp).forEach(function (e) {
      var pl = e[0],
        s = e[1];
      if (global[pl])
        Object.keys(s).forEach(function (k) {
          if (typeof s[k] === "number" && global[pl][k] !== undefined)
            global[pl][k] += s[k];
        });
    });
  });
  Object.values(global).forEach(function (p) {
    p.acos = p.sales > 0 ? p.spend / p.sales : 0;
    p.ctr = p.impressions > 0 ? p.clicks / p.impressions : 0;
    p.cvr = p.clicks > 0 ? p.orders / p.clicks : 0;
  });
  const maxGS = Math.max.apply(
    null,
    Object.values(global).map(function (p) {
      return p.spend;
    }),
  );
  const camps = Object.entries(DB.place).sort(function (a, b) {
    return (
      Object.values(b[1]).reduce(function (s, p) {
        return s + (p.spend || 0);
      }, 0) -
      Object.values(a[1]).reduce(function (s, p) {
        return s + (p.spend || 0);
      }, 0)
    );
  });

  // 搜索过滤
  var filteredCamps = camps;
  if (placeFilter) {
    filteredCamps = camps.filter(function (e) {
      return e[0].toLowerCase().includes(placeFilter.toLowerCase());
    });
  }

  document.getElementById("place-content").innerHTML =
    '<div class="sec-title">📍 广告位分析</div><div class="sec-sub">三个位置ACOS对比 · 找出最优投放位置</div>' +
    '<div style="margin-bottom:10px"><input type="text" id="placeQ" placeholder="🔍 搜索活动名称..." value="' + placeFilter + '" onchange="placeFilter=this.value;renderPlaceTab()" style="background:var(--input-bg);border:1px solid var(--border2);color:var(--text);border-radius:5px;padding:4px 9px;font-size:11px;outline:none;font-family:var(--sans);width:200px"></div>' +
    '<div class="place-grid" style="margin-bottom:18px">' +
    ["顶部", "其余", "商品页"]
      .map(function (pl) {
        const p = global[pl];
        return (
          '<div class="place-box"><div class="place-label">' +
          (PLACE_ICON[pl] || "") +
          " " +
          pl +
          '（全局）</div><div class="place-acos" style="color:' +
          AC(p.acos) +
          '">' +
          (p.acos > 9 ? "∞" : P(p.acos)) +
          '</div><div class="place-sub">花费' +
          M(p.spend) +
          " · " +
          p.orders +
          "单 · CTR " +
          P(p.ctr) +
          " · CVR " +
          P(p.cvr) +
          '</div><div class="place-bar-wrap"><div class="place-bar" style="width:' +
          (maxGS > 0 ? (p.spend / maxGS) * 100 : 0) +
          "%;background:" +
          AC(p.acos) +
          '"></div></div></div>'
        );
      })
      .join("") +
    "</div>" +
    '<div class="ai-box" style="margin-bottom:18px"><div class="ai-title">🤖 全局广告位结论</div>' +
    '<div class="ai-line good">🔝 搜索结果顶部 ACOS ' +
    P(global["顶部"].acos) +
    "，远优于其他位置，强烈建议所有活动开启「顶部搜索位置」溢价 +20~30%</div>" +
    '<div class="ai-line warn">📦 商品页 ACOS ' +
    P(global["商品页"].acos) +
    "，多个活动在商品页有大量零转化花费，建议逐活动降低商品页竞价</div>" +
    '<div class="ai-line info">📋 其余位置 ACOS ' +
    P(global["其余"].acos) +
    "，表现居中，可维持现状</div></div>" +
    filteredCamps
      .map(function (e) {
        const camp = e[0],
          places = e[1];
        const total = Object.values(places).reduce(function (s, p) {
          return s + (p.spend || 0);
        }, 0);
        if (total < 1) return "";
        const maxS = Math.max.apply(
          null,
          ["顶部", "其余", "商品页"].map(function (pl) {
            return (places[pl] && places[pl].spend) || 0;
          }),
        );
        return (
          '<div class="camp-card" style="margin-bottom:7px"><div style="padding:11px 14px"><div style="font-size:12px;font-weight:700;margin-bottom:8px">' +
          camp +
          ' <span style="font-size:10px;color:var(--text3);font-weight:400">总' +
          M(total) +
          '</span></div><div class="place-grid">' +
          ["顶部", "其余", "商品页"]
            .map(function (pl) {
              const p = places[pl];
              if (!p || p.spend < 0.01)
                return (
                  '<div class="place-box"><div class="place-label">' +
                  (PLACE_ICON[pl] || "") +
                  " " +
                  pl +
                  '</div><div style="font-size:11px;color:var(--text3)">无数据</div></div>'
                );
              const pct = total > 0 ? (p.spend / total) * 100 : 0;
              return (
                '<div class="place-box"><div class="place-label">' +
                (PLACE_ICON[pl] || "") +
                " " +
                pl +
                " (" +
                pct.toFixed(0) +
                '%)</div><div class="place-acos" style="font-size:15px;color:' +
                AC(p.acos) +
                '">' +
                (p.acos > 9 ? "∞" : P(p.acos)) +
                '</div><div class="place-sub">' +
                M(p.spend) +
                " · " +
                p.orders +
                "单</div>" +
                (p.spend > 10 && p.orders === 0
                  ? '<div style="font-size:10px;color:var(--red);margin-top:3px">⚠ 零转化</div>'
                  : p.acos > 0 && p.acos < 0.15
                    ? '<div style="font-size:10px;color:var(--green);margin-top:3px">✓ 优质</div>'
                    : "") +
                '<div class="place-bar-wrap"><div class="place-bar" style="width:' +
                (maxS > 0 ? (p.spend / maxS) * 100 : 0) +
                "%;background:" +
                AC(p.acos) +
                '"></div></div></div>'
              );
            })
            .join("") +
          "</div></div></div>"
        );
      })
      .join("");
}

// ════════════════ ASIN REPORT TAB ════════════
function buildAsinKwData() {
  if (!DB.kw || !DB.asin) return null;
  const result = {};
  const ASIN_LIST = DB.asin.items.map(function (a) {
    return a.asin;
  });
  ASIN_LIST.forEach(function (asin) {
    var asinInfo = (DB.asin.items || []).find(function (x) { return x.asin === asin; });
    result[asin] = {
      summary: { spend: 0, clicks: 0, impressions: 0, orders: 0, sales: 0, parent: asinInfo ? asinInfo.parent : asin },
      kwMap: {},
    };
  });

  DB.kw.allDetail.forEach(function (k) {
    const asins = kwAsins(k);
    asins.forEach(function (asin) {
      if (!result[asin]) return;
      const d = result[asin];
      const key = k.keyword;
      if (!d.kwMap[key])
        d.kwMap[key] = {
          keyword: key,
          spend: 0,
          clicks: 0,
          impressions: 0,
          orders: 0,
          sales: 0,
          matchTypes: new Set(),
          camps: new Set(),
          isMixed: asins.length > 1,
          asins: Array.from(asins),
        };
      const r = d.kwMap[key];
      r.spend += k.spend;
      r.clicks += k.clicks;
      r.impressions += k.impressions;
      r.orders += k.orders;
      r.sales += k.sales;
      r.matchTypes.add(k.matchType);
      r.camps.add(k.campaign);
      if (asins.length > 1) r.isMixed = true;
      d.summary.spend += k.spend;
      d.summary.clicks += k.clicks;
      d.summary.impressions += k.impressions;
      d.summary.orders += k.orders;
      d.summary.sales += k.sales;
    });
  });

  Object.values(result).forEach(function (d) {
    const s = d.summary;
    s.acos = s.sales > 0 ? s.spend / s.sales : s.spend > 0 ? 999 : 0;
    s.cvr = s.clicks > 0 ? s.orders / s.clicks : 0;
    s.ctr = s.impressions > 0 ? s.clicks / s.impressions : 0;
    s.cpc = s.clicks > 0 ? s.spend / s.clicks : 0;
    s.kwCount = Object.keys(d.kwMap).length;
    s.mixedCount = Object.values(d.kwMap).filter(function (r) {
      return r.isMixed;
    }).length;
    d.keywords = Object.values(d.kwMap)
      .map(function (r) {
        const acos = r.sales > 0 ? r.spend / r.sales : r.spend > 0 ? 999 : 0;
        const cvr = r.clicks > 0 ? r.orders / r.clicks : 0,
          ctr = r.impressions > 0 ? r.clicks / r.impressions : 0,
          cpc = r.clicks > 0 ? r.spend / r.clicks : 0;
        return {
          keyword: r.keyword,
          spend: r.spend,
          clicks: r.clicks,
          impressions: r.impressions,
          orders: r.orders,
          sales: r.sales,
          acos: acos,
          cvr: cvr,
          ctr: ctr,
          cpc: cpc,
          matchTypes: Array.from(r.matchTypes),
          camps: Array.from(r.camps),
          isMixed: r.isMixed,
          asins: r.asins,
        };
      })
      .sort(function (a, b) {
        return b.spend - a.spend;
      });
  });
  return result;
}

function renderAsinReport() {
  if (!DB.kw || !DB.asin) {
    document.getElementById("asinreport-content").innerHTML =
      '<div class="empty"><div class="ei">🔬</div>请同时上传<b>搜索词报表</b>和<b>推广商品报表</b>才能生成ASIN搜索词报告</div>';
    return;
  }
  const data = buildAsinKwData();
  if (!data) {
    document.getElementById("asinreport-content").innerHTML =
      '<div class="empty"><div class="ei">🔬</div>暂无数据</div>';
    return;
  }

  const ASIN_COLORS = ["#5b7fff", "#10b981", "#f59e0b", "#ef4444", "#a855f7"];
  const ASIN_LIST = DB.asin.items.map(function (a) {
    return a.asin;
  });
  const asinList = DB.asin.items
    .map(function (a, i) {
      return {
        asin: a.asin,
        sku: a.sku,
        color: ASIN_COLORS[i % 5],
        data: data[a.asin],
      };
    })
    .filter(function (a) {
      return a.data;
    });
  window._asinListAll = asinList.map(function (a) { return a.asin; }); // 供全选/反选使用

  // 首次加载时默认全选
  if (!window._asinListAll) {
    arSelAsins = asinList.map(function (a) { return a.asin; });
  }
  const selList = asinList.filter(function (a) {
    return arSelAsins.includes(a.asin);
  });

  const mergedMap = {};
  selList.forEach(function (a) {
    (a.data.keywords || []).forEach(function (k) {
      const key = k.keyword;
      if (!mergedMap[key])
        mergedMap[key] = {
          keyword: key,
          spend: 0,
          clicks: 0,
          impressions: 0,
          orders: 0,
          sales: 0,
          matchTypes: new Set(),
          camps: new Set(),
          isMixed: false,
          asins: new Set(),
        };
      const m = mergedMap[key];
      m.spend += k.spend;
      m.clicks += k.clicks;
      m.impressions += k.impressions;
      m.orders += k.orders;
      m.sales += k.sales;
      k.matchTypes.forEach(function (t) {
        m.matchTypes.add(t);
      });
      k.camps.forEach(function (c) {
        m.camps.add(c);
      });
      m.asins.add(a.asin);
      if (k.isMixed) m.isMixed = true;
    });
  });

  var allKws = Object.values(mergedMap).map(function (k) {
    const acos = k.sales > 0 ? k.spend / k.sales : k.spend > 0 ? 999 : 0;
    const cvr = k.clicks > 0 ? k.orders / k.clicks : 0,
      ctr = k.impressions > 0 ? k.clicks / k.impressions : 0,
      cpc = k.clicks > 0 ? k.spend / k.clicks : 0;
    let tag = "低效词";
    if (k.spend >= 10 && k.orders === 0 && k.clicks >= 10) tag = "💸 白耗资金";
    else if (acos > 0 && acos <= 0.2 && k.orders >= 3) tag = "🔥 高效词";
    else if (k.cvr >= 0.08 && k.clicks >= 15) tag = "💎 高转化";
    else if (acos > 0 && acos <= 0.35 && k.orders >= 1) tag = "✅ 稳定词";
    else if (k.impressions >= 500 && k.clicks >= 5 && k.orders === 0)
      tag = "⚡ 潜力词";
    else if (k.spend > 0 && k.orders > 0) tag = "👁 待观察";
    return {
      keyword: k.keyword,
      spend: k.spend,
      clicks: k.clicks,
      impressions: k.impressions,
      orders: k.orders,
      sales: k.sales,
      acos: acos,
      cvr: cvr,
      ctr: ctr,
      cpc: cpc,
      matchTypes: Array.from(k.matchTypes),
      camps: Array.from(k.camps),
      asins: Array.from(k.asins),
      tag: tag,
      isMixed: k.isMixed,
    };
  });

  // Summary
  const totSpend = allKws.reduce(function (s, k) {
    return s + k.spend;
  }, 0);
  const totSales = allKws.reduce(function (s, k) {
    return s + k.sales;
  }, 0);
  const totClicks = allKws.reduce(function (s, k) {
    return s + k.clicks;
  }, 0);
  const totImps = allKws.reduce(function (s, k) {
    return s + k.impressions;
  }, 0);
  const totOrders = allKws.reduce(function (s, k) {
    return s + k.orders;
  }, 0);
  const totAcos = totSales > 0 ? totSpend / totSales : 0;
  const totCvr = totClicks > 0 ? totOrders / totClicks : 0;
  const totCtr = totImps > 0 ? totClicks / totImps : 0;
  const totCpc = totClicks > 0 ? totSpend / totClicks : 0;
  const wasteKws = allKws.filter(function (k) {
    return k.tag === "💸 白耗资金";
  });
  const wasteSpend = wasteKws.reduce(function (s, k) {
    return s + k.spend;
  }, 0);

  // Filter
  var filtered = allKws.slice();
  if (arKwTag !== "全部")
    filtered = filtered.filter(function (k) {
      return k.tag === arKwTag;
    });
  if (arKwQ)
    filtered = filtered.filter(function (k) {
      return k.keyword.toLowerCase().includes(arKwQ.toLowerCase());
    });
  const sortKey = arKwSort.replace("_asc", "");
  const sortAsc = arKwSort.endsWith("_asc");
  filtered.sort(function (a, b) {
    let v = 0;
    if (sortKey === "spend") v = b.spend - a.spend;
    else if (sortKey === "clicks") v = b.clicks - a.clicks;
    else if (sortKey === "orders") v = b.orders - a.orders;
    else if (sortKey === "acos")
      v = (a.acos <= 0 ? 999 : a.acos) - (b.acos <= 0 ? 999 : b.acos);
    else if (sortKey === "ctr") v = b.ctr - a.ctr;
    else if (sortKey === "cvr") v = b.cvr - a.cvr;
    return sortAsc ? -v : v;
  });

  // ── 分页 ──
  var RPAGE = 50;
  var rTotalPages = Math.ceil(filtered.length / RPAGE) || 1;
  var rTotalCount = filtered.length;
  if (arReportPage > rTotalPages) arReportPage = rTotalPages;
  if (arReportPage < 1) arReportPage = 1;
  var pageFiltered = filtered.slice((arReportPage - 1) * RPAGE, arReportPage * RPAGE);

  const allTags = ["全部"].concat(
    Array.from(
      new Set(
        allKws.map(function (k) {
          return k.tag;
        }),
      ),
    ),
  );

  document.getElementById("asinreport-content").innerHTML =
    '<div class="sec-title">🔬 ASIN 搜索词报告</div>' +
    '<div class="sec-sub">选择一个或多个ASIN，查看其跑出的全部搜索词 · 汇总 + 明细 · 按父ASIN分组</div>' +
    // ── ASIN选择区：折叠树 ──
    '<div style="background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:12px 14px;margin-bottom:14px">' +
    '<div style="display:flex;align-items:center;gap:8px;margin-bottom:9px"><span style="font-size:10px;font-weight:700;color:var(--text3);letter-spacing:0.7px;text-transform:uppercase">选择 ASIN</span>' +
    '<div style="display:flex;gap:4px;margin-left:auto">' +
    '<button onclick="arSelectAll()" style="font-size:9px;font-weight:700;padding:2px 8px;border-radius:4px;border:1px solid var(--border2);background:' +
    (arSelAsins.length === asinList.length ? "var(--accent)" : "var(--surface2)") +
    ";color:" + (arSelAsins.length === asinList.length ? "#fff" : "var(--text3)") +
    ';cursor:pointer;font-family:var(--sans)">全选</button>' +
    '<button onclick="arInvertAll()" style="font-size:9px;font-weight:700;padding:2px 8px;border-radius:4px;border:1px solid var(--border2);background:var(--surface2);color:var(--text3);cursor:pointer;font-family:var(--sans)">反选</button></div></div>' +
    // ── 按父ASIN分组 ──
    (function () {
      var parents = {};
      asinList.forEach(function (a) {
        var p = (a.data.summary.parent || a.asin);
        if (!parents[p]) parents[p] = { asin: p, children: [], totalSpend: 0, totalSales: 0, totalOrders: 0, selCount: 0, totalCount: 0 };
        parents[p].children.push(a);
        var s = a.data.summary;
        parents[p].totalSpend += s.spend || 0;
        parents[p].totalSales += s.sales || 0;
        parents[p].totalOrders += s.orders || 0;
        parents[p].totalCount++;
        if (arSelAsins.includes(a.asin)) parents[p].selCount++;
      });
      var parentList = Object.values(parents).sort(function (a, b) { return b.totalSpend - a.totalSpend; });
      var h = '<div style="max-height:360px;overflow-y:auto;border:1px solid var(--border);border-radius:8px">';
      parentList.forEach(function (p) {
        var expanded = arExpandedParents[p.asin] === true; // 默认折叠
        var allSel = p.selCount === p.totalCount && p.totalCount > 0;
        h += '<div style="border-bottom:1px solid var(--border)">' +
          '<div onclick="arExpandedParents[\'' + p.asin + '\']=' + (!expanded) + ';renderAsinReport()" style="display:flex;align-items:center;gap:8px;padding:8px 12px;cursor:pointer;background:var(--surface2);font-size:11px;font-weight:700;color:var(--text2)">' +
          '<span style="font-size:10px;width:16px">' + (expanded ? '▼' : '▶') + '</span>' +
          '<span style="flex:1;font-family:var(--mono);font-size:11px">' + p.asin + '</span>' +
          '<span style="font-size:10px;color:var(--text3);margin-right:8px">' + p.totalCount + '个子ASIN</span>' +
          '<span style="font-size:10px;color:var(--red);font-family:var(--mono);margin-right:8px">' + M(p.totalSpend) + '</span>' +
          '<span style="font-size:10px;color:var(--green);font-family:var(--mono)">' + M(p.totalSales) + '</span>' +
          '</div>';
        if (expanded) {
          h += '<div style="padding:4px 8px 4px 32px">';
          p.children.forEach(function (a) {
            var on = arSelAsins.includes(a.asin);
            var s = a.data.summary;
            var acosV = s.acos > 9 ? '∞' : P(s.acos);
            h += '<div onclick="arToggleSel(\'' + a.asin + '\')" style="display:flex;align-items:center;gap:8px;padding:5px 8px;cursor:pointer;border-radius:5px;margin-bottom:2px;' +
              (on ? 'background:' + a.color + '12;border:1px solid ' + a.color + '30;' : 'border:1px solid transparent;') + '">' +
              '<input type="checkbox" ' + (on ? 'checked' : '') + ' style="pointer-events:none;accent-color:' + a.color + '">' +
              '<span style="width:6px;height:6px;border-radius:50%;background:' + a.color + ';flex-shrink:0"></span>' +
              '<span style="flex:1;min-width:0;font-size:11px;font-weight:600;color:' + (on ? a.color : 'var(--text)') + ';overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + (a.sku.length > 22 ? a.sku.substring(0, 22) + '…' : a.sku) + '</span>' +
              '<span style="font-family:var(--mono);font-size:10px;color:var(--text3);min-width:80px;text-align:right">' + a.asin.substring(0, 10) + '</span>' +
              '<span style="font-family:var(--mono);font-size:10px;color:var(--red);min-width:52px;text-align:right">' + M(s.spend) + '</span>' +
              '<span style="font-family:var(--mono);font-size:10px;color:var(--green);min-width:52px;text-align:right">' + M(s.sales) + '</span>' +
              '<span style="font-family:var(--mono);font-size:10px;color:' + AC(s.acos) + ';min-width:42px;text-align:right;font-weight:700">' + acosV + '</span>' +
              '<span style="font-family:var(--mono);font-size:10px;color:var(--accent);min-width:28px;text-align:right">' + s.orders + '</span>' +
              '</div>';
          });
          h += '</div>';
        }
        h += '</div>';
      });
      h += '</div>';
      return h;
    })() + '</div>' +
    '<div style="background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:14px;margin-bottom:14px">' +
    '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px">' +
    [
      { l: "搜索词总数", v: allKws.length + "条" },
      { l: "总花费", v: M(totSpend), s: "color:var(--red)" },
      { l: "总销售额", v: M(totSales), s: "color:var(--green)" },
      {
        l: "综合ACOS",
        v: totAcos > 9 ? "∞" : P(totAcos),
        s: "color:" + AC(totAcos),
      },
      { l: "总点击", v: N(totClicks) },
      { l: "总展示", v: N(totImps) },
      { l: "综合CTR", v: P(totCtr) },
      { l: "综合CVR", v: P(totCvr) },
      { l: "总订单", v: totOrders + "单", s: "color:var(--accent)" },
      { l: "平均CPC", v: Md(totCpc) },
      { l: "💸 白耗词数", v: wasteKws.length + "词", s: "color:var(--pink)" },
      { l: "💸 白耗资金", v: M(wasteSpend), s: "color:var(--pink)" },
    ]
      .map(function (m) {
        return (
          '<div style="background:var(--surface2);border-radius:7px;padding:9px 11px;border:1px solid var(--border)"><div style="font-size:9px;color:var(--text3);text-transform:uppercase;letter-spacing:0.4px;margin-bottom:3px">' +
          m.l +
          '</div><div style="font-size:15px;font-weight:800;font-family:var(--mono);' +
          m.s +
          '">' +
          m.v +
          "</div></div>"
        );
      })
      .join("") +
    "</div>" +
    '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:10px">' +
    '<input id="ar-q" type="text" placeholder="🔍 搜索词..." value="' +
    arKwQ +
    '" onchange="arKwQ=this.value;arExpIdx=null;arReportPage=1;renderAsinReport()" style="background:var(--input-bg);border:1px solid var(--border2);color:var(--text);border-radius:5px;padding:4px 9px;font-size:11px;outline:none;font-family:var(--sans);width:140px">' +
    '<select id="ar-sort" onchange="arKwSort=this.value;arExpIdx=null;renderAsinReport()" style="background:var(--input-bg);border:1px solid var(--border2);color:var(--text);border-radius:5px;padding:4px 8px;font-size:11px;outline:none;font-family:var(--sans)">' +
    [
      ["spend", "按花费↓"],
      ["clicks", "按点击↓"],
      ["orders", "按订单↓"],
      ["acos", "按ACOS↑"],
      ["roas", "按ROAS↓"],
      ["ctr", "按CTR↓"],
      ["cvr", "按CVR↓"],
      ["impressions", "按展示↓"],
      ["sales", "按销售额↓"],
    ]
      .map(function (e) {
        return (
          '<option value="' +
          e[0] +
          '"' +
          (arKwSort === e[0] ? " selected" : "") +
          ">" +
          e[1] +
          "</option>"
        );
      })
      .join("") +
    "</select>" +
    '<button onclick="exportAsinReport()" style="background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.35);color:var(--green);border-radius:5px;padding:4px 11px;font-size:11px;font-weight:700;cursor:pointer;font-family:var(--sans);display:flex;align-items:center;gap:4px">⬇ 导出 Excel</button></div>' +
    '<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:10px">' +
    allTags
      .map(function (t) {
        return (
          '<button class="fpill ' +
          (arKwTag === t ? "on" : "") +
          '" onclick="arKwTag=\'' +
          t +
          "';arExpIdx=null;renderAsinReport()\">" +
          t +
          "</button>"
        );
      })
      .join("") +
    "</div>" +
    (pageFiltered.length === 0
      ? '<div style="text-align:center;padding:30px;color:var(--text3)">没有匹配的搜索词</div>'
      : '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:11px" id="ar-table"><thead><tr style="border-bottom:2px solid var(--border);background:var(--surface)">' +
        [
          { l: "#", k: null },
          { l: "搜索词", k: "keyword" },
          { l: "标签", k: "tag" },
          { l: "匹配", k: null },
          { l: "花费", k: "spend" },
          { l: "销售额", k: "sales" },
          { l: "ACOS", k: "acos" },
          { l: "点击", k: "clicks" },
          { l: "展示", k: "impressions" },
          { l: "CTR", k: "ctr" },
          { l: "CVR", k: "cvr" },
          { l: "订单", k: "orders" },
          { l: "CPC", k: "cpc" },
        ]
          .map(function (c, i) {
            var isSort = c.k && (arKwSort === c.k || arKwSort === c.k + "_asc");
            var arrow = isSort ? (arKwSort.endsWith("_asc") ? "↑" : "↓") : "";
            return (
              '<th style="text-align:' +
              (i <= 2 ? "left" : "right") +
              ";padding:6px 8px;font-size:9px;font-weight:700;color:" +
              (isSort ? "var(--accent)" : "var(--text3)") +
              ";text-transform:uppercase;white-space:nowrap;cursor:" +
              (c.k ? "pointer" : "default") +
              ';user-select:none" ' +
              (c.k ? "onclick=\"arSortByCol('" + c.k + "')\"" : "") +
              ">" +
              c.l +
              arrow +
              "</th>"
            );
          })
          .join("") +
        "</tr></thead><tbody>" +
        pageFiltered
          .map(function (k, i) {
            var av = k.acos <= 0 ? "—" : k.acos > 9 ? "∞" : P(k.acos);
            var isExp = arExpIdx === i;
            var tagColor =
              {
                "💸 白耗资金": "var(--pink)",
                "🔥 高效词": "var(--green)",
                "💎 高转化": "var(--accent)",
                "✅ 稳定词": "var(--green)",
                "⚡ 潜力词": "var(--accent)",
                "👁 待观察": "var(--yellow)",
                低效词: "var(--text3)",
              }[k.tag] || "var(--text3)";
            var mixedBadge = k.isMixed
              ? '<span style="font-size:8px;color:var(--text3);background:var(--surface2);border:1px solid var(--border);padding:0 4px;border-radius:3px;margin-left:3px" title="来自同时推多个ASIN的混投活动">混投</span>'
              : "";
            var asinDots = (k.asins || [])
              .map(function (a) {
                var idx = asinList.findIndex(function (x) {
                  return x.asin === a;
                });
                var col = idx >= 0 ? asinList[idx].color : "var(--text3)";
                return (
                  '<span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:' +
                  col +
                  ';margin-right:2px" title="' +
                  (idx >= 0 ? asinList[idx].sku : a) +
                  '"></span>'
                );
              })
              .join("");
            return (
              '<tr style="border-bottom:1px solid var(--border);' +
              (isExp ? "background:var(--surface2)" : "") +
              'cursor:pointer" onclick="arExpIdx=arExpIdx===' +
              i +
              "?null:" +
              i +
              ';renderAsinReport()">' +
              '<td style="padding:6px 8px;font-size:10px;color:var(--text3);font-family:var(--mono)">' +
              (i + 1) +
              "</td>" +
              '<td style="padding:6px 8px;max-width:200px"><div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap"><span style="font-family:var(--mono);font-size:11px;font-weight:500;word-break:break-all">' +
              k.keyword +
              "</span>" +
              mixedBadge +
              (asinDots ? "<span>" + asinDots + "</span>" : "") +
              "</div>" +
              (isExp
                ? '<div style="margin-top:5px;display:flex;flex-direction:column;gap:2px"><div style="font-size:10px;color:var(--text3)">来源活动：' +
                  k.camps.join(" · ") +
                  '</div><div style="font-size:10px;color:var(--text3)">归属ASIN：' +
                  (k.asins || [])
                    .map(function (a) {
                      var idx = ASIN_LIST.indexOf(a);
                      return (
                        a + "(" + (idx >= 0 ? DB.asin.items[idx].sku : "") + ")"
                      );
                    })
                    .join(" / ") +
                  "</div></div>"
                : "") +
              "</td>" +
              '<td style="padding:6px 8px;white-space:nowrap"><span style="font-size:10px;font-weight:700;color:' +
              tagColor +
              '">' +
              k.tag +
              "</span></td>" +
              '<td style="padding:6px 8px;font-size:10px;color:var(--text3);white-space:nowrap">' +
              k.matchTypes.join("/") +
              "</td>" +
              '<td style="text-align:right;padding:6px 8px;font-family:var(--mono);font-weight:700;color:var(--red)">' +
              M(k.spend) +
              "</td>" +
              '<td style="text-align:right;padding:6px 8px;font-family:var(--mono);color:var(--green)">' +
              M(k.sales) +
              "</td>" +
              '<td style="text-align:right;padding:6px 8px;font-family:var(--mono);font-weight:700;color:' +
              AC(k.acos) +
              '">' +
              av +
              "</td>" +
              '<td style="text-align:right;padding:6px 8px;font-family:var(--mono)">' +
              N(k.clicks) +
              "</td>" +
              '<td style="text-align:right;padding:6px 8px;font-family:var(--mono);color:var(--text3)">' +
              N(k.impressions) +
              "</td>" +
              '<td style="text-align:right;padding:6px 8px;font-family:var(--mono)">' +
              P(k.ctr) +
              "</td>" +
              '<td style="text-align:right;padding:6px 8px;font-family:var(--mono);color:' +
              (k.cvr > 0.03 ? "var(--green)" : "var(--text)") +
              '">' +
              P(k.cvr) +
              "</td>" +
              '<td style="text-align:right;padding:6px 8px;font-family:var(--mono);color:' +
              (k.orders > 0 ? "var(--accent)" : "var(--text3)") +
              '">' +
              k.orders +
              "</td>" +
              '<td style="text-align:right;padding:6px 8px;font-family:var(--mono)">' +
              Md(k.cpc) +
              "</td></tr>"
            );
          })
          .join("") +
        "</tbody></table></div>" +
        // ── ASIN报告分页条 ──
        (rTotalPages <= 1
          ? ""
          : '<div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-top:12px">' +
            '<span style="font-size:10px;color:var(--text3);margin-right:8px">共 ' + rTotalCount + ' 条 / ' + rTotalPages + ' 页</span>' +
            '<button onclick="arReportPage=' + (arReportPage - 1) + ';arExpIdx=null;renderAsinReport()" ' +
            (arReportPage <= 1 ? "disabled" : "") +
            ' style="padding:3px 10px;border:1px solid var(--border2);background:var(--surface2);color:' +
            (arReportPage <= 1 ? "var(--text3)" : "var(--accent)") +
            ';border-radius:4px;cursor:pointer;font-size:11px;font-family:var(--sans)">◀ 上一页</button>' +
            '<span style="font-size:11px;color:var(--text2);margin:0 8px;font-family:var(--mono)">' + arReportPage + ' / ' + rTotalPages + '</span>' +
            '<button onclick="arReportPage=' + (arReportPage + 1) + ';arExpIdx=null;renderAsinReport()" ' +
            (arReportPage >= rTotalPages ? "disabled" : "") +
            ' style="padding:3px 10px;border:1px solid var(--border2);background:var(--surface2);color:' +
            (arReportPage >= rTotalPages ? "var(--text3)" : "var(--accent)") +
            ';border-radius:4px;cursor:pointer;font-size:11px;font-family:var(--sans)">下一页 ▶</button>' +
            '</div>')) +
    "</div>";
}

function arToggleSel(asin) {
  var i = arSelAsins.indexOf(asin);
  if (i >= 0) arSelAsins.splice(i, 1);
  else arSelAsins.push(asin);
  arExpIdx = null;
  renderAsinReport();
}
function arInvertSel(all) {
  arSelAsins = all.filter(function (a) {
    return !arSelAsins.includes(a);
  });
  arExpIdx = null;
  renderAsinReport();
}
function arSelectAll() {
  arSelAsins = window._asinListAll.slice();
  arExpIdx = null; arReportPage = 1;
  renderAsinReport();
}
function arInvertAll() {
  arSelAsins = window._asinListAll.filter(function (a) { return !arSelAsins.includes(a); });
  arExpIdx = null; arReportPage = 1;
  renderAsinReport();
}
function arSortByCol(key) {
  if (!key) return;
  if (arKwSort === key) arKwSort = key + "_asc";
  else if (arKwSort === key + "_asc") arKwSort = key;
  else arKwSort = key;
  arExpIdx = null;
  renderAsinReport();
}

function exportAsinReport() {
  if (!DB.kw || !DB.asin) {
    toast("请先上传搜索词报表和推广商品报表", "err");
    return;
  }
  const data = buildAsinKwData();
  if (!data) return;
  const asinList = DB.asin.items
    .map(function (a, i) {
      return {
        asin: a.asin,
        sku: a.sku,
        color: ["#5b7fff", "#10b981", "#f59e0b", "#ef4444", "#a855f7"][i % 5],
        data: data[a.asin],
      };
    })
    .filter(function (a) {
      return a.data;
    });
  const selList = asinList.filter(function (a) {
    return arSelAsins.includes(a.asin);
  });
  const wb = XLSX.utils.book_new();
  const sumRows = [
    [
      "ASIN",
      "SKU",
      "关联词数",
      "花费($)",
      "销售额($)",
      "ACOS",
      "ROAS",
      "点击",
      "展示",
      "CTR",
      "CVR",
      "订单",
      "CPC($)",
      "白耗资金($)",
    ],
  ];
  selList.forEach(function (a) {
    const s = a.data.summary;
    const w = a.data.keywords
      .filter(function (k) {
        return k.tag === "💸 白耗资金";
      })
      .reduce(function (t, k) {
        return t + k.spend;
      }, 0);
    sumRows.push([
      a.asin,
      a.sku,
      s.kwCount,
      +s.spend.toFixed(2),
      +s.sales.toFixed(2),
      +(s.acos * 100).toFixed(1),
      +(s.sales > 0 ? s.sales / s.spend : 0).toFixed(2),
      s.clicks,
      s.impressions,
      +(s.ctr * 100).toFixed(2),
      +(s.cvr * 100).toFixed(2),
      s.orders,
      +s.cpc.toFixed(2),
      +w.toFixed(2),
    ]);
  });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(sumRows), "汇总");
  const date = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, "ASIN搜索词报告_" + date + ".xlsx");
  toast("✓ Excel 已导出");
}

// ════════════════ AI TAB ═════════════════════
function renderAiTab() {
  const el = document.getElementById("ai-content");
  if (!el) return;
  const prov = AI_PROVIDERS[AI_CFG.provider] || AI_PROVIDERS.deepseek;
  const key = AI_CFG.key || "";
  const model = AI_CFG.model || prov.model;
  const customUrl = AI_CFG.customUrl || "";
  const hasKey = !!key.trim();
  const browserWarn =
    AI_CFG.provider === "openai" || AI_CFG.provider === "claude"
      ? '<div style="margin-top:8px;padding:8px 10px;border-radius:6px;background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.28);color:var(--yellow);font-size:10px;line-height:1.7">⚠ ' +
        prov.name +
        ' 官方不建议把 API Key 放在浏览器端；部分接口还可能因 CORS 失败。正式使用建议走你自己的后端代理 / Cloudflare Worker，再在"自定义"里填代理地址。</div>'
      : "";

  el.innerHTML =
    '<div class="sec-title">🤖 AI 智能分析</div>' +
    '<div class="sec-sub">基于已上传报表数据 · 支持多AI平台</div>' +
    // Provider selection
    '<div style="background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:14px 16px;margin-bottom:14px">' +
    '<div style="font-size:10px;font-weight:700;color:var(--text3);letter-spacing:0.7px;text-transform:uppercase;margin-bottom:10px">🔑 选择 AI 平台 & 配置 API Key</div>' +
    '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">' +
    Object.entries(AI_PROVIDERS)
      .map(function (e) {
        var id = e[0],
          p = e[1];
        var on = AI_CFG.provider === id;
        return (
          "<button onclick=\"selectProvider('" +
          id +
          '\')" style="display:inline-flex;align-items:center;gap:5px;padding:5px 12px;border-radius:20px;border:1.5px solid ' +
          (on ? "var(--accent)" : "var(--border2)") +
          ";background:" +
          (on ? "rgba(91,127,255,0.1)" : "var(--surface2)") +
          ";color:" +
          (on ? "var(--accent)" : "var(--text2)") +
          ';font-size:11px;font-weight:700;cursor:pointer;font-family:var(--sans)">' +
          p.icon +
          " " +
          p.name +
          "</button>"
        );
      })
      .join("") +
    "</div>" +
    '<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;flex-wrap:wrap">' +
    '<input type="password" id="ai-key-input" value="' +
    aiEsc(key) +
    '" placeholder="' +
    aiEsc(prov.keyPlaceholder) +
    '" style="flex:1;min-width:240px;background:var(--input-bg);border:1px solid var(--border2);color:var(--text);border-radius:6px;padding:7px 11px;font-size:12px;font-family:var(--mono);outline:none">' +
    '<input type="text" id="ai-model-input" value="' +
    aiEsc(model) +
    '" placeholder="模型名" style="width:190px;background:var(--input-bg);border:1px solid var(--border2);color:var(--text);border-radius:6px;padding:7px 11px;font-size:12px;font-family:var(--mono);outline:none">' +
    (AI_CFG.provider === "custom"
      ? '<input type="text" id="ai-url-input" value="' +
        aiEsc(customUrl) +
        '" placeholder="https://your-proxy.example.com/v1/chat/completions" style="flex:1;min-width:280px;background:var(--input-bg);border:1px solid var(--border2);color:var(--text);border-radius:6px;padding:7px 11px;font-size:11px;font-family:var(--mono);outline:none">'
      : "") +
    '<button onclick="saveAiConfig()" style="background:var(--accent);color:#fff;border:none;border-radius:6px;padding:7px 14px;font-size:11px;font-weight:700;cursor:pointer;font-family:var(--sans);white-space:nowrap">保存</button>' +
    '<button onclick="testAiConnection()" style="background:var(--surface2);color:var(--text2);border:1px solid var(--border2);border-radius:6px;padding:7px 14px;font-size:11px;font-weight:700;cursor:pointer;font-family:var(--sans);white-space:nowrap">测试连接</button></div>' +
    '<div style="font-size:10px;color:var(--text3);line-height:1.7">Key 仅存储在本地浏览器 localStorage · ' +
    (prov.keyLink
      ? '申请地址：<a href="' +
        prov.keyLink +
        '" target="_blank" style="color:var(--accent)">' +
        prov.keyLinkText +
        "</a>"
      : "") +
    " " +
    (!hasKey
      ? '<span style="color:var(--yellow);margin-left:8px">⚠ 请先填入 API Key</span>'
      : '<span style="color:var(--green);margin-left:8px">✓ 已配置</span>') +
    "</div>" +
    browserWarn +
    "</div>" +
    // Quick templates
    '<div style="background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:13px 15px;margin-bottom:14px">' +
    '<div style="font-size:10px;font-weight:700;color:var(--text3);letter-spacing:0.7px;text-transform:uppercase;margin-bottom:10px">⚡ 快速分析模板</div>' +
    '<div style="display:flex;gap:7px;flex-wrap:wrap">' +
    [
      {
        icon: "🔍",
        label: "全账户诊断",
        p: "全面分析我的亚马逊广告账户，找出最重要的3-5个问题并给出具体优化方案",
      },
      {
        icon: "💸",
        label: "止血建议",
        p: "找出所有正在烧钱但没有转化的词和投放，给出具体否定方案和预计节省金额",
      },
      {
        icon: "📈",
        label: "增长机会",
        p: "分析哪些词和活动表现优秀最值得加大投入，给出具体加预算和竞价建议",
      },
      {
        icon: "🏆",
        label: "高效词提取",
        p: "找出最值得单独建立精准广告组的搜索词，说明选词标准和建组建议",
      },
      {
        icon: "📦",
        label: "ASIN对比",
        p: "对比各ASIN广告表现，分析哪个效率最高、哪个最需要优化",
      },
      {
        icon: "📍",
        label: "广告位策略",
        p: "分析三个广告位的表现差异，给出竞价调整和溢价策略建议",
      },
      {
        icon: "🔑",
        label: "否定词建议",
        p: "基于搜索词数据给出系统性否定词建议，包括精准否定和词组否定",
      },
      {
        icon: "📊",
        label: "竞价策略",
        p: "根据ACOS、CVR和预算利用率，给出具体的竞价策略调整建议",
      },
    ]
      .map(function (b) {
        return (
          "<button onclick=\"askAI('" +
          b.p.replace(/'/g, "\\'") +
          "')\" style=\"display:inline-flex;align-items:center;gap:5px;padding:6px 12px;border-radius:7px;border:1px solid var(--border2);background:var(--surface2);color:var(--text2);cursor:pointer;font-size:11px;font-weight:600;font-family:var(--sans)\" onmouseover=\"this.style.borderColor='var(--accent)';this.style.color='var(--accent)'\" onmouseout=\"this.style.borderColor='var(--border2)';this.style.color='var(--text2)'\">" +
          b.icon +
          " " +
          b.label +
          "</button>"
        );
      })
      .join("") +
    "</div></div>" +
    // Chat area
    '<div style="background:var(--surface);border:1px solid var(--border);border-radius:10px;overflow:hidden">' +
    '<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid var(--border)">' +
    '<div style="font-size:11px;font-weight:700;color:var(--text2)">' +
    prov.icon +
    " " +
    prov.name +
    " · " +
    aiHistory.filter(function (m) {
      return m.role === "user";
    }).length +
    " 轮对话</div>" +
    '<div style="display:flex;gap:6px">' +
    (aiHistory.length
      ? '<button onclick="copyAiChat()" style="font-size:10px;color:var(--text3);background:var(--surface2);border:1px solid var(--border);border-radius:4px;padding:3px 9px;cursor:pointer;font-family:var(--sans)">⎘ 复制对话</button><button onclick="clearAiHistory()" style="font-size:10px;color:var(--text3);background:var(--surface2);border:1px solid var(--border);border-radius:4px;padding:3px 9px;cursor:pointer;font-family:var(--sans)">清空</button>'
      : "") +
    "</div></div>" +
    '<div id="ai-messages" style="min-height:180px;max-height:480px;overflow-y:auto;padding:14px 15px;display:flex;flex-direction:column;gap:12px">' +
    (aiHistory.length === 0
      ? '<div style="text-align:center;padding:36px 20px;color:var(--text3)"><div style="font-size:36px;margin-bottom:10px">🤖</div><div style="font-size:13px;font-weight:700;color:var(--text2);margin-bottom:6px">AI 广告分析助手</div><div style="font-size:11px;line-height:1.8">上传广告报表后，点击上方模板快速分析<br>建议先点"测试连接"，确认接口可用</div>' +
        (!hasKey
          ? '<div style="margin-top:12px;padding:8px 14px;background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.3);border-radius:6px;font-size:11px;color:var(--yellow)">⚠ 请先选择AI平台并填入 API Key</div>'
          : "") +
        "</div>"
      : aiHistory.map(msgBubble).join("")) +
    "</div>" +
    '<div style="border-top:1px solid var(--border);padding:10px 12px;display:flex;gap:8px;align-items:flex-end">' +
    '<textarea id="ai-input" placeholder="输入问题…（Enter 发送，Shift+Enter 换行）" rows="2" style="flex:1;background:var(--input-bg);border:1px solid var(--border2);color:var(--text);border-radius:7px;padding:8px 11px;font-size:12px;font-family:var(--sans);resize:none;outline:none;line-height:1.5" onkeydown="if(event.key===\'Enter\'&&!event.shiftKey){event.preventDefault();sendAiMsg();}"></textarea>' +
    '<button onclick="sendAiMsg()" style="background:var(--accent);color:#fff;border:none;border-radius:6px;padding:8px 16px;font-size:11px;font-weight:700;cursor:pointer;font-family:var(--sans);white-space:nowrap">发送 ↵</button></div></div>';

  setTimeout(function () {
    var m = document.getElementById("ai-messages");
    if (m) m.scrollTop = m.scrollHeight;
  }, 50);
}
