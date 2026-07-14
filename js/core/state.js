/* ════════════════════════════════════════════
   State Management — Amazon PPC Tool
   集中管理所有全局状态，替代原来50+零散全局变量
   ════════════════════════════════════════════ */

// ── 多站点数据 ──
// 每个站点拥有独立的 db, dates, campAsinMap, asinCampMap, asinSkuMap
const SITES = {};
let activeSite = "US";

// ── UI 状态 ──
let selCamp = null; // 当前选中的广告活动
let selAdg = null; // 当前选中的广告组
let kwView = "agg"; // 搜索词视图: 'agg' | 'detail'
let kwTag = "全部"; // 搜索词标签筛选
let kwExpIdx = null; // 展开的搜索词索引
let kwPage = 1; // 搜索词分页-当前页码
let kwPageSize = 50; // 搜索词分页-每页条数
let campPage = 1; // 活动列表分页-当前页码
let tgtPage = 1; // 投放列表分页-当前页码

// ── ASIN Report 状态 ──
let arSelAsins = [];
let arKwSort = "spend";
let arKwTag = "全部";
let arKwQ = "";
let arExpIdx = null;
let arExpandedParents = {}; // 父ASIN展开状态
let arReportPage = 1; // ASIN报告关键词表分页
let placeFilter = ""; // 广告位活动搜索
let tgtTagFilter = "全部"; // ← 加这行

// ── AI 状态 ──
let aiHistory = [];
let aiLoading = false;
const AI_TIMEOUT_MS = 90000;

// ── 兼容 DB / DB_DATES 别名（旧代码使用） ──
function getDB() {
  return (
    (SITES[activeSite] && SITES[activeSite].db) || {
      kw: null,
      tgt: null,
      asin: null,
      budget: null,
      place: null,
    }
  );
}
function getDates() {
  return (SITES[activeSite] && SITES[activeSite].dates) || {};
}
function getCampAsinMap() {
  return (SITES[activeSite] && SITES[activeSite].campAsinMap) || {};
}
function getAsinSkuMap() {
  return (SITES[activeSite] && SITES[activeSite].asinSkuMap) || {};
}

// 通过 Object.defineProperty 让 DB / DB_DATES 等旧全局变量自动指向当前站点
Object.defineProperty(window, "DB", { get: getDB });
Object.defineProperty(window, "DB_DATES", { get: getDates });
Object.defineProperty(window, "campAsinMap", {
  get: getCampAsinMap,
  set: function (v) {
    if (SITES[activeSite]) SITES[activeSite].campAsinMap = v;
  },
});
Object.defineProperty(window, "asinSkuMap", {
  get: getAsinSkuMap,
  set: function (v) {
    if (SITES[activeSite]) SITES[activeSite].asinSkuMap = v;
  },
});

// ── 站点初始化 ──
function ensureSite(siteCode) {
  if (!SITES[siteCode]) {
    SITES[siteCode] = {
      db: { kw: null, tgt: null, asin: null, budget: null, place: null },
      dates: { kw: null, tgt: null, asin: null, budget: null, place: null },
      campAsinMap: {},
      asinCampMap: {},
      asinSkuMap: {},
    };
  }
}

// ── 从报表数据中检测站点 ──
function detectSiteFromRows(rows) {
  const H = rows[0].map(function (h) {
    return String(h || "").trim();
  });
  const ci = H.findIndex(function (h) {
    return h.includes("国家");
  });
  if (ci >= 0) {
    for (let i = 1; i < Math.min(rows.length, 10); i++) {
      const v = String(rows[i][ci] || "").trim();
      if (v && COUNTRY_TO_SITE[v]) return COUNTRY_TO_SITE[v];
    }
  }
  const cc = H.findIndex(function (h) {
    return h === "货币";
  });
  if (cc >= 0) {
    for (let i = 1; i < Math.min(rows.length, 5); i++) {
      const v = String(rows[i][cc] || "").trim();
      if (v === "EUR") return "DE";
      if (v === "GBP") return "UK";
      if (v === "JPY") return "JP";
      if (v === "CAD") return "CA";
      if (v === "USD") return "US";
    }
  }
  return "US";
}

// ── 用户自定义阈值配置 ──
let CFG = {
  targetAcos: 0.25, // 目标ACOS
  goodAcos: 0.2, // 优秀ACOS
  maxAcos: 0.4, // 亏损线
  targetCvr: 0.03, // 目标CVR
  goodCvr: 0.08, // 优秀CVR
  minClicks: 10, // 最少点击数
  minImpressions: 200, // 最少展示数
  minSpend: 5, // 最少花费
  bidUpGood: 0.15, // 优质词加价比例
  bidDownBad: 0.25, // 差词降价比例
};

function saveCFG() {
  try {
    localStorage.setItem("amz_cfg", JSON.stringify(CFG));
  } catch (e) {}
}

function loadCFG() {
  try {
    const s = localStorage.getItem("amz_cfg");
    if (s) {
      const c = JSON.parse(s);
      Object.assign(CFG, c);
    }
  } catch (e) {}
}

// ── AI 配置 ──
function loadAiCfg() {
  try {
    const s = localStorage.getItem("amz_ai_cfg");
    return s ? JSON.parse(s) : {};
  } catch (e) {
    return {};
  }
}

function saveAiCfg(cfg) {
  try {
    localStorage.setItem("amz_ai_cfg", JSON.stringify(cfg));
  } catch (e) {}
}

let AI_CFG = loadAiCfg();
if (!AI_CFG.provider) AI_CFG.provider = "deepseek";

// ── Welcome Overlay ──
function closeWelcome() {
  document.getElementById("welcome-overlay").style.display = "none";
  try {
    localStorage.setItem("amz_welcomed", "1");
  } catch (e) {}
}

function checkWelcome() {
  try {
    if (!localStorage.getItem("amz_welcomed"))
      document.getElementById("welcome-overlay").style.display = "flex";
  } catch (e) {
    document.getElementById("welcome-overlay").style.display = "flex";
  }
}

// 初始化
loadCFG();
