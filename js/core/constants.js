/* ════════════════════════════════════════════
   Constants — Amazon PPC Tool
   ════════════════════════════════════════════ */

// 自动投放类型标识关键词
const AUTO_TYPES = ["close-match", "loose-match", "substitutes", "complements"];

// 匹配类型中英文映射
const MATCH_MAP = {
  BROAD: "广泛",
  PHRASE: "词组",
  EXACT: "精准",
  "-": "自动",
  "": "自动",
  TARGETING_EXPRESSION_PREDEFINED: "自动",
  TARGETING_EXPRESSION: "自动",
};

// 广告位标准化映射
const PLACE_KEYS = {
  亚马逊站内的搜索结果顶部: "顶部",
  亚马逊站内搜索结果的其余位置: "其余",
  亚马逊站内的商品页面: "商品页",
  亚马逊站外: "站外",
  "Top of Search on-Amazon": "顶部",
  "Detail Page on-Amazon": "商品页",
  "Other on-Amazon": "其余",
  "Off Amazon": "站外",
};

// 广告位图标
const PLACE_ICON = {
  顶部: "🔝",
  其余: "📋",
  商品页: "📦",
  站外: "🌐",
};

// 站点配置
const SITE_CONFIGS = {
  US: {
    name: "美国站",
    flag: "🇺🇸",
    currency: "USD",
    symbol: "$",
    locale: "en-US",
  },
  DE: {
    name: "德国站",
    flag: "🇩🇪",
    currency: "EUR",
    symbol: "€",
    locale: "de-DE",
  },
  UK: {
    name: "英国站",
    flag: "🇬🇧",
    currency: "GBP",
    symbol: "£",
    locale: "en-GB",
  },
  FR: {
    name: "法国站",
    flag: "🇫🇷",
    currency: "EUR",
    symbol: "€",
    locale: "fr-FR",
  },
  JP: {
    name: "日本站",
    flag: "🇯🇵",
    currency: "JPY",
    symbol: "¥",
    locale: "ja-JP",
  },
  CA: {
    name: "加拿大站",
    flag: "🇨🇦",
    currency: "CAD",
    symbol: "C$",
    locale: "en-CA",
  },
};

// 国家名到站点代码的映射（从报表中"国家/地区"列识别）
const COUNTRY_TO_SITE = {
  美国: "US",
  "United States": "US",
  US: "US",
  德国: "DE",
  Germany: "DE",
  Deutschland: "DE",
  DE: "DE",
  英国: "UK",
  "United Kingdom": "UK",
  GB: "UK",
  法国: "FR",
  France: "FR",
  FR: "FR",
  日本: "JP",
  Japan: "JP",
  JP: "JP",
  加拿大: "CA",
  Canada: "CA",
  CA: "CA",
};
