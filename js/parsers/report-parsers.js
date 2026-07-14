/* ════════════════════════════════════════════
   Report Parsers — 五种亚马逊广告报表解析
   ════════════════════════════════════════════ */

// ── RFC-4180 CSV 解析器 ──
function parseCSVText(text) {
  const rows = [];
  let row = [],
    field = "",
    inQuote = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i],
      n = text[i + 1];
    if (inQuote) {
      if (c === '"' && n === '"') {
        field += '"';
        i++;
      } else if (c === '"') {
        inQuote = false;
      } else {
        field += c;
      }
    } else {
      if (c === '"') {
        inQuote = true;
      } else if (c === ",") {
        row.push(field.trim());
        field = "";
      } else if (c === "\r" && n === "\n") {
        row.push(field.trim());
        rows.push(row);
        row = [];
        field = "";
        i++;
      } else if (c === "\n" || c === "\r") {
        row.push(field.trim());
        rows.push(row);
        row = [];
        field = "";
      } else {
        field += c;
      }
    }
  }
  if (field || row.length) {
    row.push(field.trim());
    rows.push(row);
  }
  return rows.filter(function (r) {
    return r.some(function (c) {
      return c !== "";
    });
  });
}

// ── 报表类型自动检测 ──
function detectReportType(headers) {
  const H = new Set(
    headers.map(function (h) {
      return String(h || "").trim();
    }),
  );
  if (H.has("客户搜索词")) return "kw"; // 列检测，存在则归类为此类报表,精准匹配
  if (H.has("推广的商品 SKU-Advertised product SKU") && H.has("推广的商品编号"))
    return "asin";
  if (H.has("广告位分类")) return "place";
  if (H.has("建议预算")) return "budget";
  if (H.has("投放方案编号")) return "tgt"; // 投放方案编号
  return null;
}

// ── 通用列索引查找 ──
function getIdx(headers, aliases) {
  for (let a = 0; a < aliases.length; a++) {
    const i = headers.findIndex(function (h) {
      return String(h || "").includes(aliases[a]);
    });
    if (i !== -1) return i;
  }
  return -1;
}

// ── 日期范围解析 ──
function parseDates(rows) {
  const dates = [];
  for (let i = 1; i < rows.length; i++) {
    const raw = rows[i][0];
    if (raw === null || raw === undefined || raw === "") continue;
    let d = "";
    if (typeof raw === "number") {
      const date = new Date(Math.round((raw - 25569) * 86400 * 1000));
      d = date.toISOString().slice(0, 10);
    } else {
      d = String(raw).trim().substring(0, 10);
    }
    if (d && d.match(/^\d{4}/)) dates.push(d);
  }
  if (!dates.length) return null;
  dates.sort();
  return { min: dates[0], max: dates[dates.length - 1] };
}

// ── 搜索词报表 ──
function parseKw(rows) {
  const H = rows[0].map(function (h) {
    return String(h || "").trim();
  });
  const C = {
    camp: getIdx(H, ["广告活动名称"]),
    adg: getIdx(H, ["广告组名称"]),
    kw: getIdx(H, ["客户搜索词"]),
    imp: getIdx(H, ["展示量"]),
    clk: getIdx(H, ["点击量"]),
    spd: getIdx(H, ["花费"]),
    sal: getIdx(H, ["7天总销售额"]),
    ord: getIdx(H, ["7天总订单数"]),
    mt: getIdx(H, ["匹配类型"]),
    tgt: getIdx(H, ["投放"]),
  };

  const detailMap = {},
    aggMap = {};
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const camp = String(r[C.camp] || "").trim(),
      adg = String(r[C.adg] || "").trim(),
      kw = String(r[C.kw] || "").trim();
    if (!kw || !camp) continue;
    const tgt = String(r[C.tgt] || ""),
      mtr = String(r[C.mt] || "").toUpperCase();
    const isAuto =
      AUTO_TYPES.some(function (t) {
        return tgt.toLowerCase().includes(t);
      }) ||
      mtr === "-" ||
      mtr === "";
    const mt = MATCH_MAP[mtr] || "自动";
    const imp = gn(r[C.imp]),
      clk = gn(r[C.clk]),
      spd = gn(r[C.spd]),
      sal = gn(r[C.sal]),
      ord = gn(r[C.ord]);
    const dk = camp + "|||" + adg + "|||" + kw;

    if (!detailMap[dk])
      detailMap[dk] = {
        keyword: kw,
        campaign: camp,
        adGroup: adg,
        matchType: mt,
        isAuto: isAuto,
        impressions: 0,
        clicks: 0,
        spend: 0,
        sales: 0,
        orders: 0,
      };
    detailMap[dk].impressions += imp;
    detailMap[dk].clicks += clk;
    detailMap[dk].spend += spd;
    detailMap[dk].sales += sal;
    detailMap[dk].orders += ord;

    if (!aggMap[kw])
      aggMap[kw] = {
        keyword: kw,
        matchType: mt,
        isAuto: isAuto,
        impressions: 0,
        clicks: 0,
        spend: 0,
        sales: 0,
        orders: 0,
        sources: [],
      };
    aggMap[kw].impressions += imp;
    aggMap[kw].clicks += clk;
    aggMap[kw].spend += spd;
    aggMap[kw].sales += sal;
    aggMap[kw].orders += ord;
    if (
      !aggMap[kw].sources.find(function (s) {
        return s.campaign === camp && s.adGroup === adg;
      })
    ) {
      aggMap[kw].sources.push({ campaign: camp, adGroup: adg, matchType: mt });
    }
  }

  const allDetail = Object.values(detailMap)
    .map(function (r) {
      return diagnose(r);
    })
    .sort(function (a, b) {
      return b.spend - a.spend;
    });
  const allAgg = Object.values(aggMap)
    .map(function (r) {
      const d = diagnose(r);
      d.sources = r.sources;
      d.isMultiCamp = r.sources.length > 1;
      return d;
    })
    .sort(function (a, b) {
      return b.spend - a.spend;
    });

  const campMap = {};
  allDetail.forEach(function (k) {
    const cn = k.campaign;
    if (!campMap[cn]) campMap[cn] = { name: cn, adGroups: {}, detailKws: [] };
    campMap[cn].detailKws.push(k);
    if (!campMap[cn].adGroups[k.adGroup])
      campMap[cn].adGroups[k.adGroup] = { name: k.adGroup, keywords: [] };
    campMap[cn].adGroups[k.adGroup].keywords.push(k);
  });

  const campaigns = {};
  Object.values(campMap).forEach(function (c) {
    c.stats = aggStats(c.detailKws);
    c.tagCounts = cntTags(c.detailKws);
    c.adGroupList = Object.values(c.adGroups).map(function (ag) {
      return Object.assign({}, ag, {
        stats: aggStats(ag.keywords),
        tagCounts: cntTags(ag.keywords),
      });
    });
    campaigns[c.name] = c;
  });

  return {
    campaigns: campaigns,
    allDetail: allDetail,
    allAgg: allAgg,
    dateRange: parseDates(rows),
  };
}

// ── 投放报表 ──
function parseTgt(rows) {
  const H = rows[0].map(function (h) {
    return String(h || "").trim();
  });
  const C = {
    camp: getIdx(H, ["广告活动名称"]),
    tgt: getIdx(H, ["投放"]),
    mt: getIdx(H, ["匹配类型"]),
    imp: getIdx(H, ["展示量"]),
    clk: getIdx(H, ["点击量"]),
    spd: getIdx(H, ["花费", "总成本"]),
    sal: getIdx(H, ["7天总销售额", "销售额"]),
    ord: getIdx(H, ["7天总订单数", "已售商品数量"]),
  };
  const agg = {};
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const tgt = String(r[C.tgt] || "").trim(),
      mt = String(r[C.mt] || "").toUpperCase(),
      camp = String(r[C.camp] || "");
    if (!tgt) continue;
    const key = tgt + "|||" + mt;
    if (!agg[key])
      agg[key] = {
        targeting: tgt,
        matchType: MATCH_MAP[mt] || mt || "自动",
        camps: new Set(),
        isAuto: AUTO_TYPES.includes(tgt.toLowerCase()),
        isAsin: tgt.startsWith("asin="),
        impressions: 0,
        clicks: 0,
        spend: 0,
        sales: 0,
        orders: 0,
      };
    agg[key].impressions += gn(r[C.imp]);
    agg[key].clicks += gn(r[C.clk]);
    agg[key].spend += gn(r[C.spd]);
    agg[key].sales += gn(r[C.sal]);
    agg[key].orders += gn(r[C.ord]);
    agg[key].camps.add(camp);
  }
  return Object.values(agg)
    .map(function (t) {
      const acos = t.sales > 0 ? t.spend / t.sales : t.spend > 0 ? 999 : 0;
      const cvr = t.clicks > 0 ? t.orders / t.clicks : 0,
        ctr = t.impressions > 0 ? t.clicks / t.impressions : 0;
      let tag = "⚪ 无花费";
      if (t.spend > 10 && t.orders === 0) tag = "💸 白耗";
      else if (acos > 0 && acos <= 0.15) tag = "🔥 高效";
      else if (acos > 0 && acos <= 0.3) tag = "✅ 良好";
      else if (acos > 0.5) tag = "🔴 亏损";
      else if (t.spend > 0) tag = "👁 待观察";
      return Object.assign({}, t, { acos: acos, cvr: cvr, ctr: ctr, tag: tag });
    })
    .sort(function (a, b) {
      return b.spend - a.spend;
    });
}

// ── 推广商品报表 ──
function parseAsin(rows) {
  const H = rows[0].map(function (h) {
    return String(h || "").trim();
  });
  const C = {
    camp: getIdx(H, ["广告活动名称"]),
    asin: getIdx(H, ["推广的商品编号"]),
    sku: getIdx(H, ["推广的商品 SKU-Advertised product SKU"]),
    parent: getIdx(H, ["推广的商品父级编号", "父ASIN"]),
    imp: getIdx(H, ["展示量"]),
    clk: getIdx(H, ["点击量"]),
    spd: getIdx(H, ["花费", "总成本"]),
    sal: getIdx(H, ["7天总销售额", "销售额"]),
    ord: getIdx(H, ["7天总订单数", "已售商品数量"]),
  };
  const agg = {};
  const rawCampAsin = {};
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const asin = String(r[C.asin] || "").trim();
    const sku = String(r[C.sku] || "").trim();
    const camp = String(r[C.camp] || "").trim();
    const parent = String(r[C.parent] || "").trim() || asin; // 父ASIN，没有则用子ASIN自身
    if (!asin) continue;
    if (camp) {
      if (!rawCampAsin[camp]) rawCampAsin[camp] = [];
      if (!rawCampAsin[camp].includes(asin)) rawCampAsin[camp].push(asin);
    }
    if (!agg[asin])
      agg[asin] = {
        asin: asin,
        sku: sku,
        parent: parent,
        camps: new Set(),
        impressions: 0,
        clicks: 0,
        spend: 0,
        sales: 0,
        orders: 0,
        campBreakdown: {},
      };
    agg[asin].impressions += gn(r[C.imp]);
    agg[asin].clicks += gn(r[C.clk]);
    agg[asin].spend += gn(r[C.spd]);
    agg[asin].sales += gn(r[C.sal]);
    agg[asin].orders += gn(r[C.ord]);
    if (camp) {
      agg[asin].camps.add(camp);
      if (!agg[asin].campBreakdown[camp])
        agg[asin].campBreakdown[camp] = { spend: 0, sales: 0, orders: 0 };
      agg[asin].campBreakdown[camp].spend += gn(r[C.spd]);
      agg[asin].campBreakdown[camp].sales += gn(r[C.sal]);
      agg[asin].campBreakdown[camp].orders += gn(r[C.ord]);
    }
  }
  const items = Object.values(agg)
    .map(function (a) {
      a.acos = a.sales > 0 ? a.spend / a.sales : a.spend > 0 ? 999 : 0;
      a.cvr = a.clicks > 0 ? a.orders / a.clicks : 0;
      a.ctr = a.impressions > 0 ? a.clicks / a.impressions : 0;
      return a;
    })
    .sort(function (a, b) {
      return b.spend - a.spend;
    });
  return { items: items, rawCampAsin: rawCampAsin };
}

// ── 预算报表 ──
function parseBudget(rows) {
  const H = rows[0].map(function (h) {
    return String(h || "").trim();
  });
  const C = {
    camp: getIdx(H, ["广告活动名称"]),
    budget: getIdx(H, ["预算"]),
    suggest: getIdx(H, ["建议预算"]),
    inbgt: getIdx(H, ["预算范围内的平均时间"]),
    strategy: getIdx(H, ["竞价策略"]),
    targeting: getIdx(H, ["定位类型"]),
    status: getIdx(H, ["状态"]),
    spend: getIdx(H, ["花费"]),
    sales: getIdx(H, ["7天总销售额"]),
    orders: getIdx(H, ["7天总订单数"]),
    msalemin: getIdx(H, ["预计错失的销售额范围（最小值）"]),
    msalemax: getIdx(H, [
      "预计错失的销售额范围（最大值）",
      "预计错失的销售额范围（最大",
    ]),
    mclkmin: getIdx(H, ["预计错失的点击量范围（最小值）"]),
    mclkmax: getIdx(H, [
      "预计错失的点击量范围（最大）",
      "预计错失的点击量范围（最大值）",
    ]),
  };
  const agg = {};
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const camp = String(r[C.camp] || "").trim();
    if (!camp) continue;
    if (!agg[camp])
      agg[camp] = {
        budget: 0,
        suggested: 0,
        spend: 0,
        sales: 0,
        orders: 0,
        inBudgetPcts: [],
        missSalesMin: 0,
        missSalesMax: 0,
        missClickMin: 0,
        missClickMax: 0,
        strategy: "",
        targeting: "",
        status: "",
      };
    const b = agg[camp];
    b.budget = gn(r[C.budget]);
    b.suggested = gn(r[C.suggest]);
    b.spend += gn(r[C.spend]);
    b.sales += gn(r[C.sales]);
    b.orders += gn(r[C.orders]);
    b.missSalesMin += gn(r[C.msalemin]);
    b.missSalesMax += gn(r[C.msalemax]);
    b.missClickMin += gn(r[C.mclkmin]);
    b.missClickMax += gn(r[C.mclkmax]);
    const pct = gn(r[C.inbgt]);
    if (pct > 0) b.inBudgetPcts.push(pct);
    if (C.strategy >= 0) b.strategy = String(r[C.strategy] || "");
    if (C.targeting >= 0) b.targeting = String(r[C.targeting] || "");
    if (C.status >= 0) b.status = String(r[C.status] || "");
  }
  Object.values(agg).forEach(function (b) {
    b.avgInBudget =
      b.inBudgetPcts.length > 0
        ? b.inBudgetPcts.reduce(function (a, v) {
            return a + v;
          }, 0) / b.inBudgetPcts.length
        : 100;
    b.acos = b.sales > 0 ? b.spend / b.sales : 0;
  });
  return agg;
}

// ── 广告位报表 ──
function parsePlace(rows) {
  const H = rows[0].map(function (h) {
    return String(h || "").trim();
  });
  const C = {
    camp: getIdx(H, ["广告活动名称"]),
    place: getIdx(H, ["放置", "广告位分类"]),
    imp: getIdx(H, ["展示量"]),
    clk: getIdx(H, ["点击量"]),
    spd: getIdx(H, ["花费", "总成本"]),
    sal: getIdx(H, ["7天总销售额", "销售额"]),
    ord: getIdx(H, ["7天总订单数", "已售商品数量"]),
  };
  const agg = {};
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const camp = String(r[C.camp] || "").trim(),
      plRaw = String(r[C.place] || "");
    const place = placeNorm(plRaw);
    if (!camp || !place) continue;
    if (!agg[camp]) agg[camp] = {};
    if (!agg[camp][place])
      agg[camp][place] = {
        spend: 0,
        sales: 0,
        orders: 0,
        clicks: 0,
        impressions: 0,
      };
    agg[camp][place].spend += gn(r[C.spd]);
    agg[camp][place].sales += gn(r[C.sal]);
    agg[camp][place].orders += gn(r[C.ord]);
    agg[camp][place].clicks += gn(r[C.clk]);
    agg[camp][place].impressions += gn(r[C.imp]);
  }
  Object.values(agg).forEach(function (camp) {
    Object.values(camp).forEach(function (p) {
      p.acos = p.sales > 0 ? p.spend / p.sales : p.spend > 0 ? 999 : 0;
      p.ctr = p.impressions > 0 ? p.clicks / p.impressions : 0;
      p.cvr = p.clicks > 0 ? p.orders / p.clicks : 0;
    });
  });
  return agg;
}
