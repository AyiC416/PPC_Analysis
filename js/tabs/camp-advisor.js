/* ════════════════════════════════════════════
   Campaign Advisor — 活动级 AI 建议
   ════════════════════════════════════════════ */

function campAdvice(campName) {
  const camp = DB.kw && DB.kw.campaigns ? DB.kw.campaigns[campName] : null;
  const budget = DB.budget ? DB.budget[campName] : null;
  const place = DB.place ? DB.place[campName] : null;
  const advices = [], issues = [], strengths = [];
  if (!camp) return { advices: advices, issues: issues, strengths: strengths };

  const s = camp.stats, a = s.acos, tc = camp.tagCounts, total = camp.detailKws.length;
  const wastePct = (tc['白耗资金'] || 0) / total;

  if (a > 0.6) {
    issues.push('ACOS极高' + P(a));
    advices.push({ level: 'crit', text: '🔴 ACOS高达 ' + P(a) + '：① 广泛/词组竞价降15-25%；② 立即否定"白耗资金"词；③ 检查 Listing 主图/价格' });
  } else if (a > 0.35) {
    issues.push('ACOS偏高' + P(a));
    advices.push({ level: 'warn', text: '🟡 ACOS ' + P(a) + ' 偏高：① 低效词竞价降10-15%；② 高效词提取为精准组；③ 花费>$5零订单的词否定' });
  } else if (a > 0 && a <= 0.2) {
    strengths.push('ACOS优秀' + P(a));
    advices.push({ level: 'good', text: '🟢 ACOS ' + P(a) + ' 优秀！适度提升竞价10-15%，挖掘高效词建立精准广告组' });
  } else if (a > 0) {
    strengths.push('ACOS良好' + P(a));
    advices.push({ level: 'good', text: '🟢 ACOS ' + P(a) + ' 良好，维持策略，重点关注"潜力词"优化转化' });
  } else {
    issues.push('无转化');
    advices.push({ level: 'crit', text: '🔴 花费 ' + M(s.spend) + ' 零转化，检查广告链接的ASIN是否正确，核查 Listing 库存/Buy Box' });
  }

  if (wastePct > 0.25) {
    const ws = camp.detailKws.filter(function(k) { return k.tag === '白耗资金'; }).reduce(function(s, k) { return s + k.spend; }, 0);
    issues.push('白耗词占' + Math.round(wastePct * 100) + '%');
    advices.push({ level: 'crit', text: '💸 ' + (tc['白耗资金'] || 0) + '个词持续烧钱(占' + Math.round(wastePct * 100) + '%)，批量否定可节省约 ' + M(ws) });
  }

  if (budget) {
    if (budget.avgInBudget < 60 && a > 0 && a < 0.3) {
      strengths.push('优质但预算受限');
      advices.push({ level: 'good', text: '💰 ACOS优秀但预算仅' + budget.avgInBudget.toFixed(0) + '%时间充足，强烈建议日预算 ' + M(budget.budget) + '→' + M(budget.suggested) + '，预计多出销售额 ' + M(budget.missSalesMin) + '~' + M(budget.missSalesMax) });
    } else if (budget.avgInBudget < 60) {
      issues.push('预算仅' + budget.avgInBudget.toFixed(0) + '%时间充足');
      advices.push({ level: 'warn', text: '⏰ 预算过早耗尽(' + budget.avgInBudget.toFixed(0) + '%)，错失点击 ' + budget.missClickMin.toFixed(0) + '~' + budget.missClickMax.toFixed(0) + ' 次，但先优化ACOS再加预算' });
    }
  }

  if (place) {
    const top = place['顶部'], page = place['商品页'];
    if (top && page && top.acos > 0 && page.acos > top.acos * 2)
      advices.push({ level: 'warn', text: '📍 商品页ACOS(' + P(page.acos) + ')远高于顶部(' + P(top.acos) + ')，建议降低商品页竞价' });
    if (top && top.spend > 10 && top.orders === 0)
      advices.push({ level: 'warn', text: '📍 顶部花费 ' + M(top.spend) + ' 零转化，CTR=' + P(top.ctr) + '，流量有但不转化，深度优化 Listing 主图/价格/Review' });
    if (page && page.spend > 20 && page.orders === 0)
      advices.push({ level: 'crit', text: '📦 商品页花费 ' + M(page.spend) + ' 零转化，立即降低商品页出价或关闭' });
    if (top && top.acos > 0 && top.acos < 0.15)
      advices.push({ level: 'good', text: '🔝 顶部ACOS仅' + P(top.acos) + '，建议开启顶部搜索位置溢价 +20-30%' });
  }

  if (campName.includes('自动'))
    advices.push({ level: 'info', text: '🤖 自动投放：每2周挖掘高表现词到手动精准活动，白耗词加入否定词列表' });

  return { advices: advices, issues: issues, strengths: strengths };
}
