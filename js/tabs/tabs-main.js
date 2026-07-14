/* ════════════════════════════════════════════
   Main Tabs: Action, Overview, Campaigns, Keywords
   ════════════════════════════════════════════ */

// ════════════════ ACTION TAB ════════════════
function renderActionTab() {
  if (!DB.kw && !DB.budget && !DB.place && !DB.tgt && !DB.asin) return;
  const actions = [];

  // ── 预算驱动 ──
  if (DB.budget) {
    Object.entries(DB.budget).forEach(function (e) {
      const camp = e[0],
        b = e[1];
      if (b.avgInBudget < 60 && b.acos > 0 && b.acos < 0.3) {
        actions.push({
          p: 3,
          camp: camp,
          title: "💰 加日预算",
          what:
            "ACOS仅 " +
            P(b.acos) +
            "，但预算每天仅 " +
            b.avgInBudget.toFixed(0) +
            "% 时间充足，流量被截断",
          path:
            "广告管理 → 广告活动列表 → 找到「" +
            camp +
            "」→ 点击活动名称 → 右上角「编辑活动」→ 修改「每日预算」",
          action:
            "将日预算从 <b>" +
            M(b.budget) +
            "</b> 提升至 <b>" +
            M(b.suggested) +
            "</b>（亚马逊建议值）",
          effect:
            "预计每日多获得 " +
            b.missClickMin.toFixed(0) +
            "~" +
            b.missClickMax.toFixed(0) +
            " 次点击，多出销售额 " +
            M(b.missSalesMin) +
            "~" +
            M(b.missSalesMax),
        });
      }
      if (b.acos > 0.5 && b.spend > 50) {
        actions.push({
          p: 1,
          camp: camp,
          title: "🔴 降整体竞价",
          what: "活动 ACOS 高达 " + P(b.acos) + "，整体亏损严重",
          path:
            "广告管理 → 广告活动列表 → 找到「" +
            camp +
            "」→ 点击进入 → 广告组列表 → 逐一点击广告组 → 关键词/投放列表",
          action:
            "将所有广泛匹配和词组匹配的出价 <b>降低 20-25%</b>（例如 $1.50 → $1.20），精准匹配降低 10-15%",
          effect: "预计2周内ACOS下降至目标范围，同步进行否定词操作效果更佳",
        });
      }
    });
  }

  // ── 广告位驱动 ──
  if (DB.place) {
    Object.entries(DB.place).forEach(function (e) {
      const camp = e[0],
        places = e[1];
      const page = places["商品页"],
        top = places["顶部"];
      if (page && page.spend > 30 && page.orders === 0) {
        actions.push({
          p: 1,
          camp: camp,
          title: "📦 关闭商品页位置",
          what:
            "商品页面位置花费 " +
            M(page.spend) +
            "，点击 " +
            page.clicks +
            " 次，但 <b>零转化零订单</b>，纯粹浪费",
          path:
            "广告管理 → 广告活动列表 → 找到「" +
            camp +
            "」→ 点击活动名称 → 广告组 → 关键词/投放列表",
          action:
            "调整各个投放的基础竞价，再回到广告活动-竞价调整，拉高除商品页之外的位置加价",
          effect:
            "每日节省约 " +
            M(page.spend / 30) +
            " 无效花费，预算集中到转化更好的搜索位置",
        });
      }
      if (top && top.spend > 20 && top.orders === 0) {
        actions.push({
          p: 2,
          camp: camp,
          title: "🖼 优化Listing承接能力",
          what:
            "搜索结果顶部 CTR " +
            P(top.ctr) +
            "（有人点击），但花费 " +
            M(top.spend) +
            " 零转化，说明 Listing 页面留不住买家",
          path: "亚马逊卖家后台 → 库存 → 管理库存 → 找到对应ASIN → 编辑",
          action:
            "① 主图换成白底高清大图，产品占画面≥85%<br>② 核查价格是否高于同类竞品超过15%<br>③ 确认 Review 数≥10且评分≥4.0<br>④ 检查 Buy Box 是否被抢占",
          effect: "Listing 优化后通常1-2周内转化率回升，顶部流量才值得继续投",
        });
      }
      if (top && top.acos > 0 && top.acos < 0.15) {
        actions.push({
          p: 3,
          camp: camp,
          title: "🔝 开启顶部位置溢价",
          what:
            "顶部位置 ACOS 仅 " +
            P(top.acos) +
            "，是账户最优质的流量来源，当前未设溢价，错失更多曝光",
          path:
            "广告管理 → 广告活动列表 → 找到「" +
            camp +
            "」→ 点击活动名称 → 顶部「广告位」标签页",
          action:
            "找到「搜索结果顶部（首页）」行 → 将「调整竞价」设为 <b>+25%</b>（建议范围 +20%~+30%）",
          effect:
            "顶部曝光量预计提升20-30%，当前ACOS优秀可承受溢价带来的少量成本增加",
        });
      }
    });
  }

  // ── 搜索词驱动 ──
  if (DB.kw) {
    const wasteKws = DB.kw.allDetail
      .filter(function (k) {
        return k.tag === "白耗资金" && k.spend > 15;
      })
      .sort(function (a, b) {
        return b.spend - a.spend;
      })
      .slice(0, 10);
    if (wasteKws.length > 0) {
      const byCamp = {};
      wasteKws.forEach(function (k) {
        if (!byCamp[k.campaign]) byCamp[k.campaign] = [];
        byCamp[k.campaign].push(k);
      });
      Object.entries(byCamp).forEach(function (e) {
        const camp = e[0],
          kws = e[1];
        const tw = kws.reduce(function (s, k) {
          return s + k.spend;
        }, 0);
        actions.push({
          p: 1,
          camp: camp,
          title: "💸 否定 " + kws.length + " 个白耗词",
          what:
            "这些词合计花费 <b>" +
            M(tw) +
            "</b>，点击均有但 <b>零转化零订单</b>，持续亏损",
          path:
            "广告管理 → 广告活动列表 → 找到「" +
            camp +
            "」→ 点击进入 → 左侧「否定投放」或进入广告组 → 「否定关键词」",
          action:
            "逐一添加以下词为<b>精准否定</b>（Negative Exact）：<br>" +
            kws
              .map(function (k) {
                return (
                  "&nbsp;&nbsp;• <code>" +
                  k.keyword +
                  "</code> (已花费 " +
                  M(k.spend) +
                  "，" +
                  k.clicks +
                  "次点击)"
                );
              })
              .join("<br>"),
          effect: "立即停止对这些词的无效出价，每日节省约 " + M(tw / 30),
        });
      });
    }

    Object.values(DB.kw.campaigns).forEach(function (c) {
      if (c.stats.acos > 0.6 && c.stats.spend > 50) {
        const topWaste = c.detailKws
          .filter(function (k) {
            return k.tag === "白耗资金" || k.tag === "低效词";
          })
          .sort(function (a, b) {
            return b.spend - a.spend;
          })
          .slice(0, 5);
        actions.push({
          p: 1,
          camp: c.name,
          title: "🚨 紧急降ACOS",
          what:
            "活动整体 ACOS 高达 " +
            P(c.stats.acos) +
            "，花费 " +
            M(c.stats.spend) +
            " 严重亏损",
          path:
            "广告管理 → 广告活动列表 → 找到「" +
            c.name +
            "」→ 点击进入 → 广告组 → 关键词",
          action:
            "① 暂停花费最高的白耗词：" +
            topWaste
              .map(function (k) {
                return "<code>" + k.keyword + "</code>";
              })
              .join("、") +
            "<br>② 所有广泛匹配出价降低 <b>25%</b><br>③ 词组匹配出价降低 <b>15%</b>",
          effect: "预计1周内ACOS下降10-20个百分点，建议每3天复查一次竞价",
        });
      }
    });

    const effKws = DB.kw.allAgg
      .filter(function (k) {
        return k.tag === "高效词" || k.tag === "高转化词";
      })
      .slice(0, 6);
    if (effKws.length > 0) {
      actions.push({
        p: 3,
        camp: "搜索词 → 精准活动",
        title: "⭐ 提取 " + effKws.length + " 个高效词建精准组",
        what: "这些词转化优秀，目前混在广泛/自动活动中，竞价被稀释，单独建精准组可最大化ROI",
        path: "广告管理 → 创建广告活动 → 商品推广 → 手动投放 → 关键词投放",
        action:
          "新建活动命名「精准-高效词-[日期]」，添加以下词并选择<b>精准匹配</b>：<br>" +
          effKws
            .map(function (k) {
              return (
                "&nbsp;&nbsp;• <code>" +
                k.keyword +
                "</code> (ACOS " +
                P(k.acos) +
                "，" +
                k.orders +
                "单，建议出价 " +
                Md(k.cpc * 1.1) +
                ")"
              );
            })
            .join("<br>"),
        effect: "精准匹配减少无关流量，同类词中ACOS通常比广泛匹配低30-50%",
      });
    }
  }

  // ── 投放驱动 ──
  if (DB.tgt) {
    const asinWaste = DB.tgt.filter(function (t) {
      return t.isAsin && t.spend > 10 && t.orders === 0;
    });
    if (asinWaste.length > 0) {
      actions.push({
        p: 1,
        camp: "ASIN定向",
        title: "🚫 暂停 " + asinWaste.length + " 个无效ASIN定向",
        what: "以下ASIN定向花费较高但 <b>零转化</b>，说明定向商品与你的产品关联性差或竞争力不足",
        path: "广告管理 → 广告活动列表 → 找到包含ASIN定向的活动 → 进入广告组 → 「投放」标签页",
        action:
          "找到以下ASIN定向，点击状态切换为<b>「暂停」</b>：<br>" +
          asinWaste
            .map(function (t) {
              return (
                "&nbsp;&nbsp;• <code>" +
                t.targeting +
                "</code> (花费 " +
                M(t.spend) +
                "，" +
                t.clicks +
                "次点击)"
              );
            })
            .join("<br>"),
        effect: "立即停止无效 ASIN 定向的花费，预算释放给表现好的关键词",
      });
    }
  }

  actions.sort(function (a, b) {
    return a.p - b.p;
  });

  const kws = DB.kw ? DB.kw.allDetail : [];
  const gs = aggStats(kws);
  const wasteTotal = kws
    .filter(function (k) {
      return k.tag === "白耗资金";
    })
    .reduce(function (s, k) {
      return s + k.spend;
    }, 0);

  var actionCard = function (a, cls) {
    return (
      '<div class="action-item ' +
      cls +
      '" style="flex-direction:column;gap:0">' +
      '<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">' +
      '<div class="action-pri">' +
      (cls === "p1" ? "🔴 紧急" : cls === "p2" ? "🟡 重要" : "🟢 优化") +
      "</div>" +
      '<div style="font-size:13px;font-weight:800;color:var(--text);flex:1">' +
      a.title +
      "</div>" +
      '<span class="action-camp">📢 ' +
      a.camp +
      "</span></div>" +
      '<div style="display:grid;gap:7px;padding-left:4px">' +
      '<div style="display:flex;gap:8px;align-items:flex-start"><span style="font-size:10px;font-weight:700;color:var(--text3);min-width:36px;padding-top:1px;text-transform:uppercase">问题</span><span style="font-size:12px;color:var(--text2);line-height:1.7">' +
      a.what +
      "</span></div>" +
      '<div style="display:flex;gap:8px;align-items:flex-start"><span style="font-size:10px;font-weight:700;color:var(--accent);min-width:36px;padding-top:1px;text-transform:uppercase">路径</span><span style="font-size:11px;color:var(--text3);line-height:1.7;font-family:var(--mono)">' +
      a.path +
      "</span></div>" +
      '<div style="display:flex;gap:8px;align-items:flex-start;background:' +
      (cls === "p1"
        ? "rgba(239,68,68,0.05)"
        : cls === "p2"
          ? "rgba(245,158,11,0.05)"
          : "rgba(16,185,129,0.05)") +
      ";border-radius:6px;padding:8px 10px;border-left:3px solid " +
      (cls === "p1"
        ? "var(--red)"
        : cls === "p2"
          ? "var(--yellow)"
          : "var(--green)") +
      '">' +
      '<span style="font-size:10px;font-weight:700;color:' +
      (cls === "p1"
        ? "var(--red)"
        : cls === "p2"
          ? "var(--yellow)"
          : "var(--green)") +
      ';min-width:36px;padding-top:1px;text-transform:uppercase">操作</span>' +
      '<span style="font-size:12px;color:var(--text);line-height:1.9">' +
      a.action +
      "</span></div>" +
      '<div style="display:flex;gap:8px;align-items:flex-start"><span style="font-size:10px;font-weight:700;color:var(--green);min-width:36px;padding-top:1px;text-transform:uppercase">预期</span><span style="font-size:11px;color:var(--text2);line-height:1.7">' +
      a.effect +
      "</span></div></div></div>"
    );
  };

  var secH = function (title, items, cls) {
    return items.length
      ? '<div style="margin-bottom:22px"><div style="font-size:10px;font-weight:700;color:var(--text3);letter-spacing:1px;text-transform:uppercase;margin-bottom:10px;display:flex;align-items:center;gap:8px">' +
          title +
          '<span style="font-size:10px;background:var(--surface2);border:1px solid var(--border);padding:1px 8px;border-radius:10px;color:var(--text3);font-weight:600">' +
          items.length +
          '项</span></div><div class="action-list">' +
          items
            .map(function (a) {
              return actionCard(a, cls);
            })
            .join("") +
          "</div></div>"
      : "";
  };

  document.getElementById("action-content").innerHTML =
    '<div class="sec-title">⚡ 综合优化清单</div>' +
    '<div class="sec-sub">每项均含后台操作路径和具体数值 · 按优先级排序</div>' +
    '<div class="stat-row" style="margin-bottom:20px">' +
    (DB.kw
      ? '<div class="scard"><div class="sl">总花费</div><div class="sv" style="color:var(--red)">' +
        M(gs.spend) +
        "</div></div>"
      : "") +
    (DB.kw
      ? '<div class="scard"><div class="sl">总销售额</div><div class="sv" style="color:var(--green)">' +
        M(gs.sales) +
        "</div></div>"
      : "") +
    (DB.kw
      ? '<div class="scard"><div class="sl">综合ACOS</div><div class="sv" style="color:' +
        AC(gs.acos) +
        '">' +
        (gs.acos > 9 ? "∞" : P(gs.acos)) +
        "</div></div>"
      : "") +
    (DB.kw
      ? '<div class="scard"><div class="sl">⚠ 白耗资金</div><div class="sv" style="color:var(--pink)">' +
        M(wasteTotal) +
        "</div></div>"
      : "") +
    (DB.budget
      ? '<div class="scard"><div class="sl">预计错失销售</div><div class="sv" style="color:var(--yellow)">' +
        M(
          Object.values(DB.budget).reduce(function (s, b) {
            return s + b.missSalesMin;
          }, 0),
        ) +
        "起</div></div>"
      : "") +
    "</div>" +
    secH(
      "🔴 立即处理（今日完成）",
      actions.filter(function (a) {
        return a.p === 1;
      }),
      "p1",
    ) +
    secH(
      "🟡 本周优化（3天内完成）",
      actions.filter(function (a) {
        return a.p === 2;
      }),
      "p2",
    ) +
    secH(
      "🟢 持续优化（下周规划）",
      actions.filter(function (a) {
        return a.p === 3;
      }),
      "p3",
    ) +
    (actions.length === 0
      ? '<div class="empty"><div class="ei">✅</div>暂无优化建议，或请上传更多报表</div>'
      : "") +
    '<div style="margin-top:20px;padding:12px 14px;background:var(--surface);border:1px dashed var(--border2);border-radius:8px;text-align:center;cursor:pointer" onclick="document.getElementById(\'fileInput\').click()"><div style="font-size:12px;color:var(--text3)">📂 继续上传其他报表以获取更多建议</div></div>';
}

// ════════════════ OVERVIEW TAB ════════════════
function renderOverview() {
  if (!DB.kw) return;
  const all = DB.kw.allDetail,
    gs = aggStats(all),
    waste = all.filter(function (k) {
      return k.tag === "白耗资金";
    });
  const camps = Object.values(DB.kw.campaigns).sort(function (a, b) {
    return b.stats.spend - a.stats.spend;
  });

  document.getElementById("overview-content").innerHTML =
    '<div class="sec-title">📊 总览</div>' +
    '<div class="sec-sub">' +
    Object.keys(DB.kw.campaigns).length +
    "个广告活动 · " +
    DB.kw.allAgg.length +
    "条聚合词 · " +
    DB.kw.allDetail.length +
    "条明细</div>" +
    '<div class="stat-row">' +
    [
      { l: "广告活动", v: Object.keys(DB.kw.campaigns).length + "个" },
      { l: "搜索词(聚合)", v: DB.kw.allAgg.length + "条" },
      { l: "总花费", v: M(gs.spend), c: "var(--red)" },
      { l: "总销售额", v: M(gs.sales), c: "var(--green)" },
      { l: "总订单", v: gs.orders + "单", c: "var(--accent)" },
      { l: "综合ACOS", v: gs.acos > 9 ? "∞" : P(gs.acos), c: AC(gs.acos) },
      { l: "CVR", v: P(gs.cvr) },
      {
        l: "⚠ 白耗资金",
        v:
          waste.length +
          "词/" +
          M(
            waste.reduce(function (s, k) {
              return s + k.spend;
            }, 0),
          ),
        c: "var(--pink)",
      },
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
    "</div>" +
    // ── 广告活动概览（可滚动） ──
    '<div style="font-size:12px;font-weight:700;margin-bottom:9px">广告活动概览</div>' +
    '<div style="max-height:500px;overflow-y:auto;margin-bottom:18px;border:1px solid var(--border);border-radius:8px;padding:8px">' +
    camps
      .map(function (c) {
        const s = c.stats,
          a = s.acos;
        return (
          '<div class="camp-card"><div style="display:flex;align-items:center;gap:12px;padding:11px 14px"><div style="flex:1;min-width:0"><div class="camp-name">' +
          c.name +
          '</div><div class="camp-tags">' +
          Object.entries(c.tagCounts)
            .sort(function (a, b) {
              return b[1] - a[1];
            })
            .map(function (e) {
              return (
                tagH(e[0]) +
                '<span style="font-size:10px;color:var(--text3);margin-right:3px"> ' +
                e[1] +
                "</span>"
              );
            })
            .join("") +
          '</div></div><div class="camp-metrics">' +
          [
            { l: "花费", v: M(s.spend), c: "var(--red)" },
            { l: "销售额", v: M(s.sales), c: "var(--green)" },
            { l: "ACOS", v: a > 9 ? "∞" : P(a), c: AC(a) },
            { l: "订单", v: s.orders, c: "var(--accent)" },
          ]
            .map(function (m) {
              return (
                '<div class="cm"><div class="cml">' +
                m.l +
                '</div><div class="cmv" style="color:' +
                m.c +
                '">' +
                m.v +
                "</div></div>"
              );
            })
            .join("") +
          "<button onclick=\"goCamp('" +
          esc(c.name) +
          '\')" style="background:rgba(91,127,255,0.12);border:1px solid rgba(91,127,255,0.25);color:var(--accent);border-radius:5px;padding:4px 9px;font-size:10px;font-weight:600;cursor:pointer;font-family:var(--sans)">详情→</button></div></div></div>'
        );
      })
      .join("") +
    "</div>" +
    // ── 商品表现（可滚动） ──
    (DB.asin
      ? '<div style="font-size:12px;font-weight:700;margin-bottom:9px">商品表现</div>' +
        '<div class="asin-row" style="max-height:400px;overflow-y:auto;border:1px solid var(--border);border-radius:8px;padding:8px">' +
        DB.asin.items
          .map(function (a) {
            return (
              '<div class="asin-card"><div class="asin-code">' +
              a.asin +
              '</div><div class="asin-sku">' +
              a.sku +
              '</div><div class="asin-stat-grid"><div class="asin-stat"><div class="asl">花费</div><div class="asv" style="color:var(--red)">' +
              M(a.spend) +
              '</div></div><div class="asin-stat"><div class="asl">销售额</div><div class="asv" style="color:var(--green)">' +
              M(a.sales) +
              '</div></div><div class="asin-stat"><div class="asl">ACOS</div><div class="asv" style="color:' +
              AC(a.acos) +
              '">' +
              (a.acos > 9 ? "∞" : P(a.acos)) +
              '</div></div><div class="asin-stat"><div class="asl">订单</div><div class="asv" style="color:var(--accent)">' +
              a.orders +
              "</div></div></div></div>"
            );
          })
          .join("") +
        "</div>"
      : "");
}

// ════════════════ CAMPAIGNS TAB ══════════════
function renderCampsTab() {
  if (!DB.kw) return;
  const camps = Object.values(DB.kw.campaigns).sort(function (a, b) {
    return b.stats.spend - a.stats.spend;
  });

  // ── 分页 ──
  var PAGE = 25;
  var totalPages = Math.ceil(camps.length / PAGE) || 1;
  if (campPage > totalPages) campPage = totalPages;
  if (campPage < 1) campPage = 1;
  var pageCamps = camps.slice((campPage - 1) * PAGE, campPage * PAGE);

  document.getElementById("camps-content").innerHTML =
    '<div class="sec-title">🏕 广告活动分析</div>' +
    '<div class="sec-sub">' +
    camps.length +
    "个广告活动 · 点击展开查看建议</div>" +
    pageCamps
      .map(function (c) {
        const s = c.stats,
          a = s.acos,
          id = "cc_" + c.name.replace(/\W/g, "_"),
          adv = campAdvice(c.name),
          place = DB.place ? DB.place[c.name] : null,
          budget = DB.budget ? DB.budget[c.name] : null;
        return (
          '<div class="camp-card"><div class="camp-hdr" onclick="toggleEl(\'' +
          id +
          '\')"><div style="flex:1;min-width:0"><div class="camp-name">' +
          c.name +
          '</div><div class="camp-tags">' +
          adv.issues
            .map(function (i) {
              return (
                '<span class="ctag" style="color:var(--red);border-color:rgba(239,68,68,0.3);background:rgba(239,68,68,0.07)">⚠ ' +
                i +
                "</span>"
              );
            })
            .join("") +
          adv.strengths
            .map(function (st) {
              return (
                '<span class="ctag" style="color:var(--green);border-color:rgba(16,185,129,0.3);background:rgba(16,185,129,0.07)">✓ ' +
                st +
                "</span>"
              );
            })
            .join("") +
          '<span style="font-size:10px;color:var(--text3)">' +
          c.adGroupList.length +
          "个广告组 · " +
          c.detailKws.length +
          "条词</span></div></div>" +
          '<div class="camp-metrics">' +
          [
            { l: "花费", v: M(s.spend), c: "var(--red)" },
            { l: "销售", v: M(s.sales), c: "var(--green)" },
            { l: "ACOS", v: a > 9 ? "∞" : P(a), c: AC(a) },
            { l: "订单", v: s.orders, c: "var(--accent)" },
          ]
            .map(function (m) {
              return (
                '<div class="cm"><div class="cml">' +
                m.l +
                '</div><div class="cmv" style="color:' +
                m.c +
                '">' +
                m.v +
                "</div></div>"
              );
            })
            .join("") +
          '<div style="color:var(--text3);font-size:11px">▼</div></div></div>' +
          '<div id="' +
          id +
          '" style="display:none"><div class="camp-body">' +
          (place
            ? '<div style="margin-bottom:13px"><div class="col-title" style="margin-bottom:8px">📍 广告位表现</div><div class="place-grid">' +
              ["顶部", "其余", "商品页"]
                .map(function (pl) {
                  const p = place[pl];
                  if (!p)
                    return (
                      '<div class="place-box"><div class="place-label">' +
                      (PLACE_ICON[pl] || "") +
                      " " +
                      pl +
                      '</div><div style="font-size:11px;color:var(--text3)">无数据</div></div>'
                    );
                  const ac = p.acos > 9 ? "∞" : P(p.acos);
                  const maxS = Math.max.apply(
                    null,
                    ["顶部", "其余", "商品页"].map(function (x) {
                      return (place[x] ? place[x].spend : 0) || 0;
                    }),
                  );
                  return (
                    '<div class="place-box"><div class="place-label">' +
                    (PLACE_ICON[pl] || "") +
                    " " +
                    pl +
                    '</div><div class="place-acos" style="color:' +
                    AC(p.acos) +
                    '">' +
                    ac +
                    '</div><div class="place-sub">' +
                    M(p.spend) +
                    " · " +
                    p.orders +
                    "单 · CTR " +
                    P(p.ctr) +
                    "</div>" +
                    (p.spend > 10 && p.orders === 0
                      ? '<div style="font-size:10px;color:var(--red);margin-top:3px">⚠ 零转化</div>'
                      : p.acos > 0 && p.acos < 0.15
                        ? '<div style="font-size:10px;color:var(--green);margin-top:3px">✓ 优质位置</div>'
                        : "") +
                    '<div class="place-bar-wrap"><div class="place-bar" style="width:' +
                    (maxS > 0 ? (p.spend / maxS) * 100 : 0) +
                    "%;background:" +
                    AC(p.acos) +
                    '"></div></div></div>'
                  );
                })
                .join("") +
              "</div></div>"
            : "") +
          '<div class="two-col"><div class="col-box"><div class="col-title">词标签分布</div><div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:9px">' +
          Object.entries(c.tagCounts)
            .sort(function (a, b) {
              return b[1] - a[1];
            })
            .map(function (e) {
              return (
                '<div style="display:flex;align-items:center;gap:3px">' +
                tagH(e[0]) +
                '<span style="font-size:10px;color:var(--text3);font-family:var(--mono)">' +
                e[1] +
                "</span></div>"
              );
            })
            .join("") +
          '</div><div style="display:grid;grid-template-columns:repeat(2,1fr);gap:5px">' +
          [
            { l: "CTR", v: P(s.ctr) },
            { l: "CVR", v: P(s.cvr) },
            { l: "CPC", v: Md(s.cpc) },
            { l: "点击量", v: N(s.clicks) },
          ]
            .map(function (m) {
              return (
                '<div class="asin-stat"><div class="asl">' +
                m.l +
                '</div><div class="asv" style="font-size:12px">' +
                m.v +
                "</div></div>"
              );
            })
            .join("") +
          '</div></div><div class="col-box"><div class="col-title">广告组列表</div>' +
          c.adGroupList
            .map(function (ag) {
              return (
                "<div onclick=\"goCamp('" +
                esc(c.name) +
                "');setTimeout(function(){goAdg('" +
                esc(ag.name) +
                '\')},30)" style="display:flex;align-items:center;gap:6px;padding:5px 8px;background:var(--surface);border-radius:5px;margin-bottom:3px;border:1px solid var(--border);cursor:pointer"><div style="flex:1;min-width:0;font-size:11px;color:var(--text2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' +
                ag.name +
                '</div><div style="font-size:10px;color:var(--text3);font-family:var(--mono)">' +
                ag.keywords.length +
                '</div><div style="font-size:10px;font-weight:700;font-family:var(--mono);color:' +
                AC(ag.stats.acos) +
                '">' +
                (ag.stats.acos > 9 ? "∞" : P(ag.stats.acos)) +
                "</div></div>"
              );
            })
            .join("") +
          (budget
            ? '<div style="margin-top:7px;padding:7px 9px;background:var(--surface);border-radius:5px;border:1px solid var(--border)"><div class="col-title" style="margin-bottom:4px">💰 预算</div><div style="font-size:11px;color:var(--text2)">' +
              M(budget.budget) +
              "/天 → 建议 " +
              M(budget.suggested) +
              '</div><div class="budget-bar-wrap"><div class="budget-bar" style="width:' +
              Math.min(100, budget.avgInBudget) +
              "%;background:" +
              (budget.avgInBudget > 80
                ? "var(--green)"
                : budget.avgInBudget > 50
                  ? "var(--yellow)"
                  : "var(--red)") +
              '"></div></div><div style="font-size:10px;color:var(--text3)">预算内 ' +
              budget.avgInBudget.toFixed(0) +
              "% · 错失销售 " +
              M(budget.missSalesMin) +
              "~" +
              M(budget.missSalesMax) +
              "</div></div>"
            : "") +
          "</div></div>" +
          '<div class="ai-box"><div class="ai-title">优化建议 — ' +
          c.name +
          "</div>" +
          adv.advices
            .map(function (a) {
              return (
                '<div class="ai-line ' + a.level + '">' + a.text + "</div>"
              );
            })
            .join("") +
          "</div>" +
          "<button onclick=\"goCamp('" +
          esc(c.name) +
          "');showTab('keywords',document.querySelector('.hdr-tab:nth-child(4)'))\" style=\"margin-top:10px;background:rgba(91,127,255,0.1);border:1px solid rgba(91,127,255,0.25);color:var(--accent);border-radius:5px;padding:5px 12px;font-size:11px;font-weight:600;cursor:pointer;font-family:var(--sans)\">查看该活动搜索词 →</button>" +
          "</div></div></div>"
        );
      })
      .join("") +
    // ── 活动分页条 ──
    (totalPages <= 1
      ? ""
      : '<div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-top:14px">' +
        '<span style="font-size:10px;color:var(--text3);margin-right:8px">共 ' +
        camps.length +
        " 个活动 / " +
        totalPages +
        " 页</span>" +
        '<button onclick="campPage=' +
        (campPage - 1) +
        ';renderCampsTab()" ' +
        (campPage <= 1 ? "disabled" : "") +
        ' style="padding:3px 10px;border:1px solid var(--border2);background:var(--surface2);color:' +
        (campPage <= 1 ? "var(--text3)" : "var(--accent)") +
        ';border-radius:4px;cursor:pointer;font-size:11px;font-family:var(--sans)">◀ 上一页</button>' +
        '<span style="font-size:11px;color:var(--text2);margin:0 8px;font-family:var(--mono)">' +
        campPage +
        " / " +
        totalPages +
        "</span>" +
        '<button onclick="campPage=' +
        (campPage + 1) +
        ';renderCampsTab()" ' +
        (campPage >= totalPages ? "disabled" : "") +
        ' style="padding:3px 10px;border:1px solid var(--border2);background:var(--surface2);color:' +
        (campPage >= totalPages ? "var(--text3)" : "var(--accent)") +
        ';border-radius:4px;cursor:pointer;font-size:11px;font-family:var(--sans)">下一页 ▶</button>' +
        "</div>");
}
