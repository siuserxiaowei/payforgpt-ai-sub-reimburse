/**
 * PayForGPT — AI Subscription Cost & China VAT Reimbursement Core Engine
 * Zero dependencies. Dual browser global (window.PayForGptFinance) + Node.js CommonJS compatible.
 * 100% local computation — never performs network requests or transmits user input.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.PayForGptFinance = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var BULK_20X_SPECIAL_INVOICE_UNIT = 1520;
  var VAT_SPECIAL_RATE = 0.03;
  var DEFAULT_FX_RATE = 7.25;
  var DEFAULT_HKD_PER_USD = 7.8;
  var DEFAULT_TWD_PER_USD = 32.5;
  var CACHE_INPUT_DISCOUNT_FACTOR = 0.9; // Cached input tokens discounted by 90% (billed at 10%)

  var GEMINI_DISCLOSURE = {
    "zh-CN":
      "Gemini 在售为 iOS 土区直充（质保订阅）：非账号违规导致订阅掉落按剩余天数按比例退款，账号自身违规封号不换（详见 payforgpt.com/refund）。",
    "zh-TW":
      "Gemini 在售為 iOS 土區直充（質保訂閱）：非帳號違規導致訂閱掉落按剩餘天數按比例退款，帳號自身違規封號不換（詳見 payforgpt.com/refund）。",
    en:
      "Gemini Disclosure: Sold via iOS Turkey direct top-up (warranted subscription). Non-violation drops receive prorated refunds by remaining days; account bans caused by policy violations are not replaced (see payforgpt.com/refund).",
  };

  var CLAUDE_DISCLOSURE = {
    "zh-CN":
      "Claude 说明：账号与开通方式请先在实时价格页（payforgpt.com/price）核对当前库存，或参考 payforgpt.com/ai/claude 选型指南。",
    "zh-TW":
      "Claude 說明：帳號與開通方式請先在即時價格頁（payforgpt.com/price）核對當前庫存，或參考 payforgpt.com/ai/claude 選型指南。",
    en:
      "Claude Note: Check live stock and activation methods at payforgpt.com/price or review the guide at payforgpt.com/ai/claude.",
  };

  var INPUT_TOKEN_PRESETS = [
    { key: "short", tokens: 1500, label: { "zh-CN": "1.5k 问答", "zh-TW": "1.5k 問答", en: "1.5k Q&A" } },
    { key: "medium", tokens: 6000, label: { "zh-CN": "6k 代码/文档", "zh-TW": "6k 程式碼/文檔", en: "6k Code/Doc" } },
    { key: "large", tokens: 18000, label: { "zh-CN": "18k Agent 仓库", "zh-TW": "18k Agent 倉庫", en: "18k Agent Repo" } },
  ];

  var OUTPUT_TOKEN_PRESETS = [
    { key: "short", tokens: 500, label: { "zh-CN": "500 短回复", "zh-TW": "500 短回覆", en: "500 Short" } },
    { key: "medium", tokens: 1500, label: { "zh-CN": "1.5k 标准", "zh-TW": "1.5k 標準", en: "1.5k Std" } },
    { key: "large", tokens: 4000, label: { "zh-CN": "4k 长输出", "zh-TW": "4k 長輸出", en: "4k Long" } },
  ];

  var MODEL_FAMILIES = {
    openai: {
      id: "openai",
      name: "OpenAI",
      label: {
        "zh-CN": "OpenAI (GPT-5 / o-series)",
        "zh-TW": "OpenAI (GPT-5 / o-series)",
        en: "OpenAI (GPT-5 / o-series)",
      },
      inputPerMillion: 2.5,
      outputPerMillion: 10.0,
      tiers: [
        { id: "chatgpt-plus", name: "ChatGPT Plus", shortName: "Plus $20", usd: 20 },
        { id: "chatgpt-5x", name: "ChatGPT 5x (Pro 100)", shortName: "5x $100", usd: 100 },
        { id: "chatgpt-20x", name: "ChatGPT 20x (Pro 200)", shortName: "20x $200", usd: 200 },
      ],
    },
    anthropic: {
      id: "anthropic",
      name: "Claude",
      label: {
        "zh-CN": "Anthropic (Claude Sonnet / Opus)",
        "zh-TW": "Anthropic (Claude Sonnet / Opus)",
        en: "Anthropic (Claude Sonnet / Opus)",
      },
      inputPerMillion: 3.0,
      outputPerMillion: 15.0,
      tiers: [
        { id: "claude-pro", name: "Claude Pro", shortName: "Pro $20", usd: 20 },
        { id: "claude-max-5x", name: "Claude Max 5x", shortName: "Max 5x $100", usd: 100 },
        { id: "claude-max-20x", name: "Claude Max 20x", shortName: "Max 20x $200", usd: 200 },
      ],
    },
    google: {
      id: "google",
      name: "Gemini",
      label: {
        "zh-CN": "Google (Gemini 2.5 Pro)",
        "zh-TW": "Google (Gemini 2.5 Pro)",
        en: "Google (Gemini 2.5 Pro)",
      },
      inputPerMillion: 1.25,
      outputPerMillion: 10.0,
      tiers: [
        { id: "gemini-pro", name: "Gemini Pro", shortName: "Pro $20", usd: 20 },
        { id: "gemini-ultra-5x", name: "Google AI Ultra 5x", shortName: "Ultra 5x $125", usd: 125 },
        { id: "gemini-ultra-20x", name: "Google AI Ultra 20x", shortName: "Ultra 20x $250", usd: 250 },
      ],
    },
  };

  var PLAN_CATALOG = {
    plus: {
      id: "plus",
      officialUsd: 20,
      label: {
        "zh-CN": "ChatGPT Plus 月卡",
        "zh-TW": "ChatGPT Plus 月卡",
        en: "ChatGPT Plus Monthly",
      },
      isGemini: false,
    },
    "5x": {
      id: "5x",
      officialUsd: 100,
      label: {
        "zh-CN": "ChatGPT 5x 月卡（对齐官方 $100 Pro 100 档使用需求）",
        "zh-TW": "ChatGPT 5x 月卡（對齊官方 $100 Pro 100 檔使用需求）",
        en: "ChatGPT 5x Monthly (Aligned to $100 Pro 100 tier)",
      },
      isGemini: false,
    },
    "20x": {
      id: "20x",
      officialUsd: 200,
      label: {
        "zh-CN": "ChatGPT 20x 月卡（对齐官方 $200 Pro 200 档使用需求）",
        "zh-TW": "ChatGPT 20x 月卡（對齊官方 $200 Pro 200 檔使用需求）",
        en: "ChatGPT 20x Monthly (Aligned to $200 Pro 200 tier)",
      },
      isGemini: false,
    },
    "gemini-pro": {
      id: "gemini-pro",
      officialUsd: 20,
      label: {
        "zh-CN": "Gemini Pro 月卡（iOS 土区 · 质保订阅）",
        "zh-TW": "Gemini Pro 月卡（iOS 土區 · 質保訂閱）",
        en: "Gemini Pro Monthly (iOS TR Direct · Warranted)",
      },
      isGemini: true,
    },
    "gemini-ultra-5x": {
      id: "gemini-ultra-5x",
      officialUsd: 125,
      label: {
        "zh-CN": "Google AI Ultra 5x 月卡（iOS 土区 · 质保订阅）",
        "zh-TW": "Google AI Ultra 5x 月卡（iOS 土區 · 質保訂閱）",
        en: "Google AI Ultra 5x Monthly (iOS TR Direct · Warranted)",
      },
      isGemini: true,
    },
    "gemini-ultra-20x": {
      id: "gemini-ultra-20x",
      officialUsd: 250,
      label: {
        "zh-CN": "Google AI Ultra 20x 月卡（iOS 土区 · 质保订阅）",
        "zh-TW": "Google AI Ultra 20x 月卡（iOS 土區 · 質保訂閱）",
        en: "Google AI Ultra 20x Monthly (iOS TR Direct · Warranted)",
      },
      isGemini: true,
    },
  };

  var REGION_PRESETS = {
    HK: {
      code: "HK",
      defaultFxFeePercent: 1.95,
      defaultDigitalTax: false,
      label: { "zh-CN": "香港 HK", "zh-TW": "香港 HK", en: "Hong Kong (HK)" },
      note: {
        "zh-CN": "香港出口默认不在 OpenAI 支持名单，且多数港卡（HSBC/ZA/Mox）外币刷卡收取约 1.95% 跨境交易费（CBF/FX）。",
        "zh-TW": "香港出口預設不在 OpenAI 支援名單，且多數港卡（HSBC/ZA/Mox）外幣簽帳收取約 1.95% 跨境交易費（CBF/FX）。",
        en: "HK IP is outside OpenAI supported regions; most HK cards (HSBC/ZA/Mox) charge ~1.95% foreign currency fee (FX/CBF).",
      },
    },
    MO: {
      code: "MO",
      defaultFxFeePercent: 2.0,
      defaultDigitalTax: false,
      label: { "zh-CN": "澳门 MO", "zh-TW": "澳門 MO", en: "Macau (MO)" },
      note: {
        "zh-CN": "澳门出口默认不在 OpenAI 支持名单，部分澳门发卡行（BNU/中银澳门）存在境外商户风控拦截或 3DS 延迟。",
        "zh-TW": "澳門出口預設不在 OpenAI 支援名單，部分澳門發卡行（BNU/中銀澳門）存在境外商戶風控攔截或 3DS 延遲。",
        en: "Macau IP is outside OpenAI supported regions; local cards may trigger cross-border merchant blocks or 3DS delays.",
      },
    },
    TW: {
      code: "TW",
      defaultFxFeePercent: 1.5,
      defaultDigitalTax: true,
      label: { "zh-CN": "台湾 TW", "zh-TW": "台灣 TW", en: "Taiwan (TW)" },
      note: {
        "zh-CN": "台湾信用卡海外消费常规加收 1.5% 国际交易手续费，部分境外数字服务账单另含 5% 台湾营业税。",
        "zh-TW": "台灣信用卡海外消費常規加收 1.5% 國外交易手續費，部分境外電商帳單另含 5% 台灣營業稅。",
        en: "Taiwan cards typically charge 1.5% overseas transaction fee; cross-border digital subscriptions may include 5% Taiwan VAT.",
      },
    },
    "CN-INTL": {
      code: "CN-INTL",
      defaultFxFeePercent: 2.0,
      defaultDigitalTax: false,
      label: { "zh-CN": "内地外币卡", "zh-TW": "內地外幣卡", en: "Mainland Intl Card" },
      note: {
        "zh-CN": "内地发行双币/全币卡常被 Stripe/OpenAI 拒绝，且英文商业 Receipt 无中国税务监制章与 20 位电票号，无法直接公司报销。",
        "zh-TW": "內地發行雙幣/全幣卡常被 Stripe/OpenAI 拒絕，且英文商業 Receipt 無中國稅務監製章與 20 位電票號，無法直接公司報銷。",
        en: "Mainland-issued Visa/MC cards are frequently declined by Stripe/OpenAI, and English receipts cannot be used for China VAT reimbursement.",
      },
    },
  };

  function clamp(value, min, max) {
    var num = Number(value);
    if (!Number.isFinite(num)) return min;
    return Math.min(max, Math.max(min, num));
  }

  function round2(value) {
    if (!Number.isFinite(value)) return 0;
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  function formatRmb(amount, withDecimals) {
    var safe = Number.isFinite(amount) ? amount : 0;
    if (withDecimals) {
      return "¥" + round2(safe).toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    return "¥" + Math.round(safe).toLocaleString("zh-CN");
  }

  function formatUsd(amount) {
    var safe = Number.isFinite(amount) ? amount : 0;
    if (safe < 1) return "$" + safe.toFixed(3);
    if (safe < 10) return "$" + safe.toFixed(2);
    return "$" + safe.toFixed(1);
  }

  /**
   * 1. API vs Subscription Break-even Calculator
   */
  function calculateApiVsSubscription(params) {
    var p = params || {};
    var familyKey = MODEL_FAMILIES[p.family] ? p.family : "openai";
    var cfg = MODEL_FAMILIES[familyKey];

    var dailyRequests = clamp(p.dailyRequests !== undefined ? p.dailyRequests : 35, 0, 300);
    var avgInputTokens = clamp(p.avgInputTokens !== undefined ? p.avgInputTokens : 6000, 0, 100000);
    var avgOutputTokens = clamp(p.avgOutputTokens !== undefined ? p.avgOutputTokens : 1500, 0, 20000);
    var cacheHitPercent = clamp(p.cacheHitPercent !== undefined ? p.cacheHitPercent : 0, 0, 70);
    var workingDays = clamp(p.workingDays !== undefined ? p.workingDays : 22, 1, 31);
    var fxRate = clamp(p.fxRate !== undefined ? p.fxRate : DEFAULT_FX_RATE, 5.0, 10.0);

    var effectiveInputPerMillion =
      cfg.inputPerMillion * (1 - (cacheHitPercent / 100) * CACHE_INPUT_DISCOUNT_FACTOR);
    var uncachedInputCostPerReqUsd = (avgInputTokens / 1000000) * cfg.inputPerMillion;
    var inputCostPerReqUsd = (avgInputTokens / 1000000) * effectiveInputPerMillion;
    var outputCostPerReqUsd = (avgOutputTokens / 1000000) * cfg.outputPerMillion;
    var costPerRequestUsd = inputCostPerReqUsd + outputCostPerReqUsd;

    var monthlyRequests = dailyRequests * workingDays;
    var monthlyApiUsd = costPerRequestUsd * monthlyRequests;
    var monthlyApiRmb = monthlyApiUsd * fxRate;
    var monthlyCacheSavedUsd = (uncachedInputCostPerReqUsd - inputCostPerReqUsd) * monthlyRequests;
    var hasPositiveRequestCost = costPerRequestUsd > 0;

    var tiers = cfg.tiers.map(function (tier) {
      var subRmb = Math.round(tier.usd * fxRate);
      var diffUsd = monthlyApiUsd - tier.usd;
      var diffRmb = monthlyApiRmb - subRmb;
      var subSaves = monthlyApiUsd >= tier.usd;
      var breakEvenMonthlyRequests = hasPositiveRequestCost
        ? Math.ceil(tier.usd / costPerRequestUsd)
        : null;
      var breakEvenDailyRequests =
        breakEvenMonthlyRequests !== null ? round2(breakEvenMonthlyRequests / workingDays) : null;

      return {
        id: tier.id,
        name: tier.name,
        shortName: tier.shortName,
        usd: tier.usd,
        rmb: subRmb,
        diffUsd: round2(diffUsd),
        diffRmb: round2(diffRmb),
        subSaves: subSaves,
        breakEvenMonthlyRequests: breakEvenMonthlyRequests,
        breakEvenDailyRequests: breakEvenDailyRequests,
      };
    });

    // Determine recommended tier & savings verdict
    var baseTier = tiers[0];
    var midTier = tiers[1];
    var topTier = tiers[2];
    var verdictCode;
    var recommendedTier;
    var savingsUsd;
    var savingsRmb;

    if (monthlyApiUsd < baseTier.usd) {
      verdictCode = "api-cheaper";
      recommendedTier = null;
      savingsUsd = round2(baseTier.usd - monthlyApiUsd);
      savingsRmb = round2(baseTier.rmb - monthlyApiRmb);
    } else if (monthlyApiUsd < midTier.usd) {
      verdictCode = "tier-base";
      recommendedTier = baseTier;
      savingsUsd = round2(monthlyApiUsd - baseTier.usd);
      savingsRmb = round2(monthlyApiRmb - baseTier.rmb);
    } else if (monthlyApiUsd < topTier.usd) {
      verdictCode = "tier-mid";
      recommendedTier = midTier;
      savingsUsd = round2(monthlyApiUsd - midTier.usd);
      savingsRmb = round2(monthlyApiRmb - midTier.rmb);
    } else {
      verdictCode = "tier-top";
      recommendedTier = topTier;
      savingsUsd = round2(monthlyApiUsd - topTier.usd);
      savingsRmb = round2(monthlyApiRmb - topTier.rmb);
    }

    var maxBarRmb = Math.max(
      monthlyApiRmb,
      tiers[0].rmb,
      tiers[1].rmb,
      tiers[2].rmb,
      1
    );

    return {
      family: familyKey,
      familyConfig: cfg,
      inputs: {
        dailyRequests: dailyRequests,
        avgInputTokens: avgInputTokens,
        avgOutputTokens: avgOutputTokens,
        cacheHitPercent: cacheHitPercent,
        workingDays: workingDays,
        fxRate: fxRate,
      },
      effectiveInputPerMillion: round2(effectiveInputPerMillion),
      costPerRequestUsd: costPerRequestUsd,
      monthlyRequests: monthlyRequests,
      monthlyApiUsd: round2(monthlyApiUsd),
      monthlyApiRmb: round2(monthlyApiRmb),
      monthlyCacheSavedUsd: round2(monthlyCacheSavedUsd),
      tiers: tiers,
      baseTier: baseTier,
      verdictCode: verdictCode,
      recommendedTier: recommendedTier,
      savingsUsd: savingsUsd,
      savingsRmb: savingsRmb,
      maxBarRmb: maxBarRmb,
    };
  }

  /**
   * 2. 3% China VAT Input Credit Calculator (一般纳税人 3% 专票进项抵扣实算)
   */
  function computeVatNetCost(taxInclusiveTotalRmb, vatRate) {
    var rate = vatRate !== undefined && Number.isFinite(Number(vatRate)) ? Number(vatRate) : VAT_SPECIAL_RATE;
    var total = Math.max(0, Number.isFinite(Number(taxInclusiveTotalRmb)) ? Number(taxInclusiveTotalRmb) : 0);
    var preTaxBase = total / (1 + rate);
    var deductibleVat = total - preTaxBase;
    return {
      vatRate: rate,
      taxInclusiveTotal: round2(total),
      preTaxBase: round2(preTaxBase),
      deductibleVat: round2(deductibleVat),
      effectiveNetCost: round2(preTaxBase),
    };
  }

  /**
   * 3. Compliance Pitfall Checklist (China VAT & OA)
   */
  function getCompliancePitfalls(lang) {
    if (lang === "zh-TW") {
      return [
        {
          id: "no-office-supplies",
          severity: "high",
          title: "切勿開具「辦公用品」",
          detail: "應開具「現代服務*信息技術服務費」或「軟件技術服務費」，與 AI 軟件訂閱實際用途一致，避免財務或稅務稽核退單。",
        },
        {
          id: "overseas-pdf-risk",
          severity: "high",
          title: "海外英文 PDF Receipt 無國內稅務監製章",
          detail: "Stripe / OpenAI 英文商業收據無中國全國統一發票監製章、無 20 位數電票號與 18 位納稅人識別號，無法進電子稅務局查驗抵扣。",
        },
        {
          id: "three-flows-match",
          severity: "medium",
          title: "三流合一核對（合同 / 對公付款 / 發票抬頭一致）",
          detail: "企業 5 席以上走對公轉帳時，確保採購合同簽約方、對公付款帳戶與 3% 增值稅專用發票抬頭/稅號完全一致；個人墊付則備齊訂單號、水單與本人帳號訂閱頁截圖。",
        },
      ];
    }
    if (lang === "en") {
      return [
        {
          id: "no-office-supplies",
          severity: "high",
          title: "Never invoice as 'Office Supplies' (办公用品)",
          detail: "Use IT Service / Software Technical Service (信息技术服务 / 软件技术服务) so the tax category matches software subscription usage.",
        },
        {
          id: "overseas-pdf-risk",
          severity: "high",
          title: "Overseas English PDF Receipts fail China tax audits",
          detail: "Stripe/OpenAI commercial receipts lack China Tax Authority supervision seals, 20-digit e-fapiao numbers, and 18-digit company tax IDs.",
        },
        {
          id: "three-flows-match",
          severity: "medium",
          title: "Verify 'Three-Flow Alignment' (三流合一)",
          detail: "Contract entity, corporate bank transfer payer, and VAT invoice title/tax ID must match. Keep order ID, bank slip, and personal account screenshot.",
        },
      ];
    }
    return [
      {
        id: "no-office-supplies",
        severity: "high",
        title: "不要开「办公用品」",
        detail: "应选「信息技术服务*技术服务费」或「软件技术服务」，确保开票品目与 AI 软件订阅用途一致，避免财务或审计退单。",
      },
      {
        id: "overseas-pdf-risk",
        severity: "high",
        title: "海外英文 PDF Receipt 无税务监制章与 20 位电票号",
        detail: "Stripe / OpenAI 英文商业收据无中国税务局监制章、无 20 位数字电票号及公司 18 位税号，国内财务入账常因不合规退单。",
      },
      {
        id: "three-flows-match",
        severity: "medium",
        title: "三流合一：合同 / 对公付款 / 发票抬头一致",
        detail: "企业采购确保采购合同、对公银行付款账户与 3% 增值税专用发票抬头一致；个人垫付留存订单号凭证、付款水单与使用人本人账号订阅页截图。",
      },
    ];
  }

  /**
   * 4. China VAT Invoice & OA Reimbursement Memo Generator (100% consistent with payforgpt.com)
   */
  function buildFinanceMemo(form) {
    var f = form || {};
    var planKey = PLAN_CATALOG[f.plan] ? f.plan : "plus";
    var planCfg = PLAN_CATALOG[planKey];
    var seats = Math.round(clamp(f.seats !== undefined ? f.seats : 1, 1, 500));
    var months = Math.round(clamp(f.months !== undefined ? f.months : 1, 1, 12));
    var scenario = f.scenario === "enterprise-5-plus" ? "enterprise-5-plus" : "personal-1-4";
    var invoiceType =
      f.invoiceType === "special-vat-3" || f.invoiceType === "special-vat-6"
        ? "special-vat-3"
        : f.invoiceType === "unsure-pdf-risk"
          ? "unsure-pdf-risk"
          : "ordinary-vat";
    var oaPlatform =
      f.oaPlatform === "dingtalk" || f.oaPlatform === "feishu" || f.oaPlatform === "weaver"
        ? f.oaPlatform
        : "finance-memo";
    var fxRate = clamp(f.fxRate !== undefined ? f.fxRate : DEFAULT_FX_RATE, 5.0, 10.0);

    var planName = planCfg.label["zh-CN"];
    var isGemini = planCfg.isGemini;
    var isBulk20x = planKey === "20x" && seats >= 5;
    var companyDisplay = (f.companyTitlePreview || "").trim() || "【请填写本公司发票抬头】";
    var purposeDisplay = (f.departmentPurpose || "").trim() || "研发代码辅助、技术文档处理与检索";

    var estimatedUnitRmb = isBulk20x
      ? BULK_20X_SPECIAL_INVOICE_UNIT
      : Math.round(planCfg.officialUsd * fxRate);
    var estimatedTotalRmb = seats * months * estimatedUnitRmb;
    var vatBreakdown = computeVatNetCost(estimatedTotalRmb, VAT_SPECIAL_RATE);

    var pricingAndTaxRule = "";
    var recommendedPath = "";
    var paymentMethodNote = "";

    if (isBulk20x) {
      pricingAndTaxRule =
        "批量专票方案：ChatGPT 20x 5 席起享 ¥1,520/席/月（已含 3% 增值税专用发票税点 + 对公合同），" +
        seats +
        " 席 × " +
        months +
        " 个月预计含税总额 ¥" +
        estimatedTotalRmb.toLocaleString("zh-CN") +
        "（一般纳税人抵扣 3% 进项税约 " +
        formatRmb(vatBreakdown.deductibleVat, true) +
        " 后，实际净成本约 " +
        formatRmb(vatBreakdown.effectiveNetCost, true) +
        "；最终以双方确认的采购单为准）。";
      recommendedPath =
        "走部门/企业集中采购通道：5 席起支持签国内有限公司对公采购合同（电子签或盖章 PDF 当天可签）+ 企业对公银行转账 + 3% 增值税专用发票（企业开票专线微信：TokenBuddy）。";
      paymentMethodNote =
        "企业对公银行转账或支付宝付款（微信支付暂不可用）；可一次签约付款后按成员名单分批开通至各自本人账号（企业开票专线微信：TokenBuddy）。";
    } else if (invoiceType === "special-vat-3") {
      pricingAndTaxRule =
        planKey === "20x"
          ? "当前选择席位数不足 5 席：1–4 席支持国内数电普票（0 加点当天开）；5 席起支持 3% 增值税专用发票 + 对公合同（ChatGPT 20x 满 5 席可直接享 ¥1,520/席含 3% 专票税点）。若需零售专票核单，请联系企业开票专线微信：TokenBuddy。"
          : isGemini
            ? "当前选择 " +
              planName +
              "（" +
              seats +
              " 席 × " +
              months +
              " 个月）：1–4 席数电普票 0 加点当天开；5 席起支持 3% 增值税专用发票 + 对公合同及企业对公转账（专票核单请联系企业开票专线微信：TokenBuddy）。"
            : "当前选择 " +
              planName +
              "（" +
              seats +
              " 席 × " +
              months +
              " 个月）：1–4 席数电普票 0 加点当天开；5 席起支持 3% 增值税专用发票 + 对公合同（如财务强制要求专票或对公核单，付款前请联系企业开票专线微信：TokenBuddy 确认）。";
      recommendedPath =
        seats >= 5
          ? "走企业集中采购核单：5 席起支持 3% 增值税专用发票 + 对公采购合同 + 企业对公银行转账（企业开票专线微信：TokenBuddy）。"
          : "若财务接受国内数电普通发票，1–4 席可按页面原价 0 加点当天开普票；若必须抵扣 3% 进项专票，请加企业开票专线微信 TokenBuddy 确认或按 5 席起方案立项。";
      paymentMethodNote = "支持支付宝或人工/对公银行转账（微信支付暂不可用）；企业开票专线微信：TokenBuddy。";
    } else {
      pricingAndTaxRule =
        "国内数电普票 0 加点方案：1–4 席数电普票 0 加点当天开，5 席起支持 3% 增值税专用发票 + 对公合同；单价以 payforgpt.com/price 实时目录为准（企业开票专线微信：TokenBuddy）。";
      recommendedPath =
        invoiceType === "unsure-pdf-risk"
          ? "强烈建议向财务申请开具「国内数电普票（1–4 席 0 加点当天开）」或 5 席起「3% 增值税专用发票 + 对公合同」，避免提交海外英文 PDF 收据因无税务监制章与税号被财务退单。"
          : "个人垫付或小团队采购：站内支付宝或对公转账付款后，联系企业开票专线微信 TokenBuddy 提交抬头与税号，1–4 席数电普票 0 加点当天开。";
      paymentMethodNote =
        "支持支付宝（含绑定公务卡的支付宝支付）或人工/对公银行转账（微信支付暂不可用）；企业开票专线微信：TokenBuddy。";
    }

    var fulfillmentBoundary = isGemini
      ? "支持原号升级或独立账号交付，非多人拼车共享号；全程不索要主账号密码与短信验证码，遇问题可联系企业开票与服务专线微信 TokenBuddy 协助。"
      : "付款后在订单页按指引核对账号并提供临时 Session JSON 完成使用人本人账号免密自助开通（本站系统不入库保存；遇问题可联系企业开票与服务专线微信 TokenBuddy 协助），全程不需要提供账号密码、邮箱密码或短信验证码。";

    var invoiceCategoryTip = "建议开票品目：信息技术服务 / 软件技术服务（切勿开具“办公用品”）。";

    var vatLine =
      isBulk20x || invoiceType === "special-vat-3"
        ? "3% 专票进项抵扣参考（按估算含税 " +
          formatRmb(vatBreakdown.taxInclusiveTotal, true) +
          "）：不含税基数 " +
          formatRmb(vatBreakdown.preTaxBase, true) +
          " + 可抵扣进项税 " +
          formatRmb(vatBreakdown.deductibleVat, true) +
          "（一般纳税人实际净成本 " +
          formatRmb(vatBreakdown.effectiveNetCost, true) +
          "）。"
        : "票种参考：1–4 席国内数电增值税普通发票（0 加点当天开）；5 席起支持 3% 增值税专用发票 + 对公合同。";

    var memoText = "";

    if (oaPlatform === "dingtalk") {
      memoText = [
        "【钉钉 OA 审批 · AI 软件订阅采购 / 费用报销申请】",
        "一、申请事由：" + purposeDisplay,
        "二、采购明细：" + planName + " × " + seats + " 席 × " + months + " 个月（独立账号交付，非拼车号）",
        "三、发票抬头：" + companyDisplay,
        "四、开票与税点：" + pricingAndTaxRule,
        "   - " + vatLine,
        "   - " + invoiceCategoryTip,
        ...(isGemini ? ["   - Gemini 渠道边界：" + GEMINI_DISCLOSURE["zh-CN"]] : []),
        "五、付款与三流合一：" + paymentMethodNote + "（PayForGPT 国内有限公司主体开票，非海外英文 Receipt，避免无监制章/20 位电票号被退单）。",
        "六、安全与验收附件：国内增值税发票、订单号凭证、付款水单、本人账号订阅页截图" + (seats >= 5 ? "、国内采购合同" : "") + "。",
        "说明：PayForGPT 为独立第三方服务（非 OpenAI / Anthropic / Google 官方）。",
      ].join("\n");
    } else if (oaPlatform === "feishu") {
      memoText = [
        "【飞书审批｜AI 订阅工具采购与合规开票说明】",
        "- 发票抬头：" + companyDisplay,
        "- 业务用途：" + purposeDisplay,
        "- 采购规格：" + planName + "（" + seats + " 席 × " + months + " 个月，各自独立本人账号）",
        ...(isGemini ? ["- 渠道与质保说明：" + GEMINI_DISCLOSURE["zh-CN"]] : []),
        "- 票据与抵扣：" + pricingAndTaxRule,
        "- 进项测算：" + vatLine,
        "- 开票品目：" + invoiceCategoryTip,
        "- 付款通道：" + paymentMethodNote,
        "- 合规优势：对比海外官网英文 PDF 收据（无中国税务监制章与 20 位电票号），采用国内有限公司开具数电普票/3% 专票，满足三流合一与税前扣除要求。",
        "- 账号安全边界：" + fulfillmentBoundary,
        "- 归档材料：国内增值税电子发票 + 订单凭证 + 付款回单 + 订阅生效截图" + (seats >= 5 ? " + 采购合同" : "") + "。",
      ].join("\n");
    } else if (oaPlatform === "weaver") {
      memoText = [
        "《泛微 OA 采购立项与财务入账核对单 — AI 软件技术服务订阅》",
        "1. 需求部门/发票抬头：" + companyDisplay,
        "2. 采购标的与数量：" + planName + "，" + seats + " 席 × " + months + " 个月（独立账号交付）",
        "3. 业务背景与用途：" + purposeDisplay,
        ...(isGemini ? ["4. 渠道与质保边界：" + GEMINI_DISCLOSURE["zh-CN"]] : []),
        (isGemini ? "5" : "4") + ". 供应商与结算条款：通过 PayForGPT 国内有限公司主体采购（独立第三方服务，非 OpenAI/Anthropic/Google 官方）。" + paymentMethodNote,
        (isGemini ? "6" : "5") + ". 税务与入账口径：" + pricingAndTaxRule + " " + invoiceCategoryTip,
        "   " + vatLine,
        (isGemini ? "7" : "6") + ". 信息安全与三流合一：" + fulfillmentBoundary + " 合同、付款水单、增值税发票抬头保持三流一致。",
        (isGemini ? "8" : "7") + ". 验收交付物：20 位数字电票（普票或 3% 专票）、订单号、银行回单/支付凭证、使用人订阅页截图。",
      ].join("\n");
    } else {
      // Standard PayForGPT finance-memo (100% aligned with invoice-reimbursement-tool.tsx)
      memoText = [
        "《AI 订阅采购与国内发票报销核对说明》",
        "1. 申请抬头：" + companyDisplay,
        "2. 采购用途：" + purposeDisplay,
        "3. 拟购规格：" + planName + "，共 " + seats + " 席 × " + months + " 个月（各自独立账号交付，非多人共用拼车号）",
        ...(isGemini ? ["   - 渠道与售后边界：" + GEMINI_DISCLOSURE["zh-CN"]] : []),
        "4. 为什么不走海外官网绑卡报销：",
        "   - 海外官网仅提供英文商业 PDF Receipt/Invoice，无中国税务局监制章、无 20 位数字电票号及公司纳税人识别号，国内财务入账常因票据不合规退单；且员工个人外币信用卡存在绑卡拒付与汇率损耗。",
        "5. 本次国内合规开票与结算方案（PayForGPT 国内有限公司主体）：",
        "   - 票据与税点口径：" + pricingAndTaxRule,
        "   - 开票品目建议：" + invoiceCategoryTip,
        "   - 付款方式：" + paymentMethodNote,
        "   - 履约与信息安全边界：" + fulfillmentBoundary,
        "   - 验收与归档材料：国内增值税发票（数电普票或 3% 专票）、站内订单号凭证、付款水单及使用人本人账号订阅页面截图（支持签国内采购合同）。",
      ].join("\n");
    }

    return {
      scenario: scenario,
      invoiceType: invoiceType,
      plan: planKey,
      planName: planName,
      seats: seats,
      months: months,
      oaPlatform: oaPlatform,
      isGemini: isGemini,
      isBulk20x: isBulk20x,
      estimatedUnitRmb: estimatedUnitRmb,
      estimatedTotalRmb: estimatedTotalRmb,
      isExactBulkPrice: isBulk20x,
      vatBreakdown: vatBreakdown,
      pricingAndTaxRule: pricingAndTaxRule,
      recommendedPath: recommendedPath,
      paymentMethodNote: paymentMethodNote,
      geminiDisclosure: isGemini ? GEMINI_DISCLOSURE["zh-CN"] : "",
      memoText: memoText,
    };
  }

  /**
   * 5. HK / Macau / Taiwan & Cross-Border Card Fee Calculator
   */
  function calculateOverseasCardCost(params) {
    var p = params || {};
    var regionKey = REGION_PRESETS[p.region] ? p.region : "HK";
    var preset = REGION_PRESETS[regionKey];
    var monthlyUsd = clamp(p.monthlyUsd !== undefined ? p.monthlyUsd : 20, 1, 5000);
    var fxFeePercent = clamp(
      p.fxFeePercent !== undefined ? p.fxFeePercent : preset.defaultFxFeePercent,
      0,
      10
    );
    var includeTwDigitalTax =
      p.includeTwDigitalTax !== undefined ? Boolean(p.includeTwDigitalTax) : preset.defaultDigitalTax;
    var fxRateCny = clamp(p.fxRateCny !== undefined ? p.fxRateCny : DEFAULT_FX_RATE, 5.0, 10.0);

    var digitalTaxRate = includeTwDigitalTax ? 0.05 : 0;
    var digitalTaxUsd = monthlyUsd * digitalTaxRate;
    var billedBeforeFxUsd = monthlyUsd + digitalTaxUsd;
    var fxFeeUsd = billedBeforeFxUsd * (fxFeePercent / 100);
    var totalUsd = billedBeforeFxUsd + fxFeeUsd;
    var extraFeeUsd = totalUsd - monthlyUsd;
    var overheadPercent = monthlyUsd > 0 ? (extraFeeUsd / monthlyUsd) * 100 : 0;

    return {
      region: regionKey,
      regionPreset: preset,
      monthlyUsd: round2(monthlyUsd),
      fxFeePercent: round2(fxFeePercent),
      includeTwDigitalTax: includeTwDigitalTax,
      digitalTaxUsd: round2(digitalTaxUsd),
      fxFeeUsd: round2(fxFeeUsd),
      extraFeeUsd: round2(extraFeeUsd),
      totalUsd: round2(totalUsd),
      overheadPercent: round2(overheadPercent),
      estimatedRmb: round2(totalUsd * fxRateCny),
      estimatedHkd: round2(totalUsd * DEFAULT_HKD_PER_USD),
      estimatedTwd: round2(totalUsd * DEFAULT_TWD_PER_USD),
      annualHiddenFeeUsd: round2(extraFeeUsd * 12),
      annualHiddenFeeRmb: round2(extraFeeUsd * 12 * fxRateCny),
    };
  }

  /**
   * 6. Cross-Border & Card Troubleshooting Checklist
   */
  function getCrossBorderChecklist(lang) {
    if (lang === "zh-TW") {
      return [
        {
          id: "hk-region-block",
          tag: "香港 / 澳門",
          title: "確認網絡出口非 HK / MO（OpenAI 地區限制）",
          detail: "香港及澳門直連 IP 容易觸發登入阻擋或 Stripe 扣款失敗，請先切換至支援地區節點並確保時區/語言一致。",
        },
        {
          id: "hk-bank-3ds",
          tag: "香港港卡",
          title: "HSBC / ZA Bank / Mox 檢查 3DS 與海外簽帳額度",
          detail: "在銀行 App 確認已開啟「海外網上簽帳 / 境外商戶交易」與 3DS App 推送確認；注意約 1.95% 外幣跨境費（CBF）。",
        },
        {
          id: "tw-tax-fee",
          tag: "台灣卡",
          title: "台灣信用卡留意 1.5% 海外手續費 + 5% 境外營業稅",
          detail: "部分台灣發卡行需先開啟國外線上交易權限；帳單地址郵遞區號請與銀行預留資料保持一致。",
        },
        {
          id: "cn-vat-receipt",
          tag: "內地報銷",
          title: "公司報銷勿交英文 PDF Receipt，品目勿開「辦公用品」",
          detail: "1–4 席數電普票 0 加點當天開；5 席起支援 3% 增值稅專用發票 + 對公合同（20x ¥1,520/席含 3% 專票，企業開票專線微信：TokenBuddy）。",
        },
      ];
    }
    if (lang === "en") {
      return [
        {
          id: "hk-region-block",
          tag: "HK / MO",
          title: "Verify exit region is not HK / MO (OpenAI unsupported regions)",
          detail: "Direct HK/MO IPs commonly cause login blocks or Stripe declines. Use a supported region before billing.",
        },
        {
          id: "hk-bank-3ds",
          tag: "HK Cards",
          title: "HSBC / ZA Bank / Mox: check 3DS & overseas online limit",
          detail: "Enable overseas online payments & 3DS push approval in bank app; watch for ~1.95% FX/CBF surcharge.",
        },
        {
          id: "tw-tax-fee",
          tag: "Taiwan",
          title: "Taiwan cards: account for 1.5% FX fee + 5% digital VAT",
          detail: "Ensure overseas e-commerce is unlocked and billing postal code matches bank records.",
        },
        {
          id: "cn-vat-receipt",
          tag: "China VAT",
          title: "Avoid English PDF receipts & 'Office Supplies' invoice items",
          detail: "Use IT/Software Technical Service fapiao: 1–4 seats 0% markup e-fapiao same-day; 5+ seats 3% special VAT + contract (20x at ¥1,520/seat, WeChat: TokenBuddy).",
        },
      ];
    }
    return [
      {
        id: "hk-region-block",
        tag: "香港 / 澳门",
        title: "核对出口地区非 HK / MO（OpenAI 地区限制）",
        detail: "香港及澳门直连 IP 易触发登录阻挡或 Stripe 拒付，绑卡前需确认处于支持地区并保持环境稳定。",
      },
      {
        id: "hk-bank-3ds",
        tag: "香港港卡",
        title: "HSBC / ZA Bank / Mox 检查 3DS 与境外网购开关",
        detail: "在银行 App 确认开启「海外网上签账」与 3DS 验证推送；留意多数港卡约 1.95% 跨境外币手续费（CBF/FX）。",
      },
      {
        id: "tw-tax-fee",
        tag: "台湾卡",
        title: "台湾信用卡留意 1.5% 海外手续费 + 5% 境外营业税",
        detail: "确认已解除境外刷卡风控锁定，账单邮编与发卡行预留地址一致，避免 AVS/3DS 校验失败。",
      },
      {
        id: "cn-vat-receipt",
        tag: "内地报销",
        title: "公司报销勿交英文 PDF Receipt，品目勿开「办公用品」",
        detail: "1–4 席数电普票 0 加点当天开；5 席起支持 3% 增值税专票 + 对公合同（ChatGPT 20x ¥1,520/席含 3% 专票，企业开票专线微信：TokenBuddy）。",
      },
    ];
  }

  /**
   * 7. Exportable Markdown Checklist Report
   */
  function buildChecklistMarkdown(params) {
    var p = params || {};
    var lang = p.lang || "zh-CN";
    var cardCalc = calculateOverseasCardCost(p.cardParams || {});
    var checkedIds = Array.isArray(p.checkedIds) ? p.checkedIds : [];
    var items = getCrossBorderChecklist(lang);
    var pitfalls = getCompliancePitfalls(lang);

    var lines = [];
    if (lang === "en") {
      lines.push("# AI Subscription Cross-Border Billing & China VAT Checklist");
      lines.push("");
      lines.push("> Generated 100% locally by **PayForGPT AI Cost & VAT Helper** (independent third-party tool, not affiliated with OpenAI / Anthropic / Google).");
      lines.push("");
      lines.push("## 1. Overseas Card Real Cost Estimate");
      lines.push("- Region Preset: **" + cardCalc.regionPreset.label.en + "**");
      lines.push("- Official Monthly Price: **$" + cardCalc.monthlyUsd.toFixed(2) + "**");
      lines.push("- FX / Cross-Border Fee (" + cardCalc.fxFeePercent + "%): **$" + cardCalc.fxFeeUsd.toFixed(2) + "**");
      if (cardCalc.includeTwDigitalTax) {
        lines.push("- Taiwan 5% Digital VAT: **$" + cardCalc.digitalTaxUsd.toFixed(2) + "**");
      }
      lines.push("- Actual Monthly Charge: **$" + cardCalc.totalUsd.toFixed(2) + "** (≈ " + formatRmb(cardCalc.estimatedRmb, true) + " / HK$" + cardCalc.estimatedHkd.toFixed(1) + " / NT$" + Math.round(cardCalc.estimatedTwd) + ")");
      lines.push("- Annualized Extra Fees: **$" + cardCalc.annualHiddenFeeUsd.toFixed(2) + "/yr** (≈ " + formatRmb(cardCalc.annualHiddenFeeRmb) + "/yr)");
      lines.push("");
      lines.push("## 2. HK / MO / TW & Reimbursement Self-Check");
    } else if (lang === "zh-TW") {
      lines.push("# AI 訂閱跨境刷卡與國內報銷核對清單");
      lines.push("");
      lines.push("> 由 **PayForGPT AI 訂閱成本與報銷助手** 純本地生成（獨立第三方工具，非 OpenAI / Anthropic / Google 官方）。");
      lines.push("");
      lines.push("## 一、海外信用卡實付成本試算");
      lines.push("- 地區預設：**" + cardCalc.regionPreset.label["zh-TW"] + "**");
      lines.push("- 官方標價：**$" + cardCalc.monthlyUsd.toFixed(2) + "/月**");
      lines.push("- 跨境/外幣手續費（" + cardCalc.fxFeePercent + "%）：**$" + cardCalc.fxFeeUsd.toFixed(2) + "**");
      if (cardCalc.includeTwDigitalTax) {
        lines.push("- 台灣 5% 境外數位營業稅：**$" + cardCalc.digitalTaxUsd.toFixed(2) + "**");
      }
      lines.push("- 實際月付總額：**$" + cardCalc.totalUsd.toFixed(2) + "**（約 " + formatRmb(cardCalc.estimatedRmb, true) + " / HK$" + cardCalc.estimatedHkd.toFixed(1) + " / NT$" + Math.round(cardCalc.estimatedTwd) + "）");
      lines.push("- 全年隱形手續費/稅損：**$" + cardCalc.annualHiddenFeeUsd.toFixed(2) + "/年**（約 " + formatRmb(cardCalc.annualHiddenFeeRmb) + "/年）");
      lines.push("");
      lines.push("## 二、港澳台與內地合規核對項");
    } else {
      lines.push("# AI 订阅跨境刷卡与国内报销核对清单");
      lines.push("");
      lines.push("> 由 **PayForGPT AI 订阅成本与报销助手** 纯本地生成（独立第三方工具，非 OpenAI / Anthropic / Google 官方）。");
      lines.push("");
      lines.push("## 一、海外信用卡实付成本测算");
      lines.push("- 地区预设：**" + cardCalc.regionPreset.label["zh-CN"] + "**");
      lines.push("- 官方标价：**$" + cardCalc.monthlyUsd.toFixed(2) + "/月**");
      lines.push("- 跨境/外币手续费（" + cardCalc.fxFeePercent + "%）：**$" + cardCalc.fxFeeUsd.toFixed(2) + "**");
      if (cardCalc.includeTwDigitalTax) {
        lines.push("- 台湾 5% 境外数字营业税：**$" + cardCalc.digitalTaxUsd.toFixed(2) + "**");
      }
      lines.push("- 实际月付总额：**$" + cardCalc.totalUsd.toFixed(2) + "**（约 " + formatRmb(cardCalc.estimatedRmb, true) + " / HK$" + cardCalc.estimatedHkd.toFixed(1) + " / NT$" + Math.round(cardCalc.estimatedTwd) + "）");
      lines.push("- 全年隐形手续费/税损：**$" + cardCalc.annualHiddenFeeUsd.toFixed(2) + "/年**（约 " + formatRmb(cardCalc.annualHiddenFeeRmb) + "/年）");
      lines.push("");
      lines.push("## 二、港澳台与国内合规核对项");
    }

    items.forEach(function (item) {
      var mark = checkedIds.indexOf(item.id) !== -1 ? "x" : " ";
      lines.push("- [" + mark + "] **[" + item.tag + "] " + item.title + "** — " + item.detail);
    });

    lines.push("");
    lines.push(lang === "en" ? "## 3. China VAT Reimbursement Pitfalls" : lang === "zh-TW" ? "## 三、國內發票報銷避坑提醒" : "## 三、国内发票报销避坑提醒");
    pitfalls.forEach(function (pf) {
      lines.push("- **" + pf.title + "**：" + pf.detail);
    });

    var utmSource = p.utmSource || "edge_addon";
    var utmQuery = "utm_source=" + utmSource + "&utm_medium=extension_popup&utm_campaign=sub_reimburse";

    lines.push("");
    lines.push("---");
    lines.push("- AI 套餐与回本工具：https://payforgpt.com/tools/ai-plan-selector?" + utmQuery);
    lines.push("- 国内开票与报销核对：https://payforgpt.com/tools/invoice-reimbursement-check?" + utmQuery);
    lines.push("- 企业采购（5 席起 3% 专票 + 对公合同）：https://payforgpt.com/qiye-caigou?" + utmQuery);
    lines.push("- 实时价格目录：https://payforgpt.com/price?" + utmQuery);
    lines.push("- 付款与开票说明：支持支付宝与人工/对公银行转账（微信支付暂不可用）；企业开票专线微信：TokenBuddy。");

    return lines.join("\n");
  }

  return {
    BULK_20X_SPECIAL_INVOICE_UNIT: BULK_20X_SPECIAL_INVOICE_UNIT,
    VAT_SPECIAL_RATE: VAT_SPECIAL_RATE,
    DEFAULT_FX_RATE: DEFAULT_FX_RATE,
    CACHE_INPUT_DISCOUNT_FACTOR: CACHE_INPUT_DISCOUNT_FACTOR,
    GEMINI_DISCLOSURE: GEMINI_DISCLOSURE,
    CLAUDE_DISCLOSURE: CLAUDE_DISCLOSURE,
    INPUT_TOKEN_PRESETS: INPUT_TOKEN_PRESETS,
    OUTPUT_TOKEN_PRESETS: OUTPUT_TOKEN_PRESETS,
    MODEL_FAMILIES: MODEL_FAMILIES,
    PLAN_CATALOG: PLAN_CATALOG,
    REGION_PRESETS: REGION_PRESETS,
    clamp: clamp,
    round2: round2,
    formatRmb: formatRmb,
    formatUsd: formatUsd,
    calculateApiVsSubscription: calculateApiVsSubscription,
    computeVatNetCost: computeVatNetCost,
    getCompliancePitfalls: getCompliancePitfalls,
    buildFinanceMemo: buildFinanceMemo,
    calculateOverseasCardCost: calculateOverseasCardCost,
    getCrossBorderChecklist: getCrossBorderChecklist,
    buildChecklistMarkdown: buildChecklistMarkdown,
  };
});
