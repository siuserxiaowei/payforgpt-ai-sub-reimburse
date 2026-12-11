(function () {
  "use strict";

  var Core = window.PayForGptFinance;
  if (!Core) return;

  var STORAGE_KEY = "payforgpt_ai_cost_reimburse_prefs_v1";

  var I18N = {
    "zh-CN": {
      appTitle: "AI 成本与报销助手",
      appSub: "纯本地零上传 · PayForGPT 工具",
      tabCalcMain: "回本计算",
      tabCalcSub: "API vs 订阅",
      tabReimburseMain: "报销与开票",
      tabReimburseSub: "普票/3%专票",
      tabCrossMain: "港澳与核对",
      tabCrossSub: "跨境/避坑",
      modelFamilyLabel: "模型家族与参考 API 费率",
      dailyRequestsLabel: "每日请求次数",
      unitPerDay: "次/天",
      inputTokensLabel: "单次输入 Token",
      outputTokensLabel: "单次输出 Token",
      cacheHitLabel: "Prompt 缓存命中率",
      cacheDiscountHint: "(命中 1 折)",
      workingDaysLabel: "每月工作天数",
      fxRateLabel: "参考汇率 USD/CNY",
      apiEstimateKicker: "API 月度估算",
      exportPngBtn: "导出分享卡 (PNG)",
      copyCalcBtn: "复制测算摘要",
      privacyBanner: "本地隐私保护：公司抬头仅暂存于当前内存用于生成说明单，绝不写入存储或上传服务器。",
      scenarioLabel: "1. 报销场景",
      scenarioPersonal: "个人垫付 (1–4 席)",
      scenarioEnterprise: "企业集采 (5 席+)",
      planTierLabel: "2. 计划档位",
      seatsLabel: "席位",
      invoiceTypeLabel: "3. 财务票据要求",
      monthsLabel: "月数",
      companyTitleLabel: "公司抬头（选填·仅内存）",
      purposeLabel: "采购用途（选填）",
      vatCardTitle: "税点规则与 3% 专票抵扣实算",
      vatTotalLabel: "含税总额",
      vatPreTaxLabel: "不含税基数",
      vatCreditLabel: "3% 可抵扣进项",
      oaTemplateLabel: "一键生成 OA 报销说明单",
      oaFinance: "财务说明单",
      oaDingtalk: "钉钉 OA",
      oaFeishu: "飞书审批",
      oaWeaver: "泛微 OA",
      copyMemoBtn: "一键复制 OA 说明单",
      pitfallsTitle: "国内报销常见退单避坑",
      cardCalcTitle: "港澳台 / 外币信用卡隐形汇损测算",
      subAmountLabel: "月订阅美元标价",
      fxFeeLabel: "外币跨境手续费 (FX/CBF)",
      twTaxLabel: "计入台湾 5% 境外数字服务营业税",
      actualMonthlyLabel: "实际月扣款",
      annualExtraLabel: "全年隐形税费",
      checklistTitle: "港卡 3DS / 地区限制 / 报销自查清单",
      exportMdBtn: "导出核对清单 (.md)",
      copyMdBtn: "复制清单",
      linkEnterprise: "企业采购(3%专票)",
      linkPrice: "实时价格",
      linkGuide: "报销指南",
      footerDisclaimer: "独立第三方工具（非 OpenAI / Anthropic / Google 官方）· 企业开票微信：TokenBuddy · 仅支持支付宝与对公银行转账",
      badgeApiCheaper: "API 按量更省",
      badgeSubCheaper: "包月更划算",
      recTag: "推荐",
      copiedToast: "已复制到剪贴板",
      pngExportedToast: "已生成并下载 960×540 分享卡 PNG",
      mdExportedToast: "已导出 Markdown 核对清单 (.md)",
      perMonth: "/ 月",
      perYear: "/ 年",
      breakEvenPrefix: "回本临界点：每天 ≥ ",
      breakEvenSuffix: " 次",
      apiBarName: "API 按量估算",
      vatBadgeBulk: "5 席 ¥1,520 含 3% 专票",
      vatBadgeSpecial: "3% 专票抵扣测算",
      vatBadgeOrdinary: "1–4 席普票 0 加点当天开",
      vatBadgePdfRisk: "建议改开国内普票",
    },
    "zh-TW": {
      appTitle: "AI 成本與報銷助手",
      appSub: "純本地零上傳 · PayForGPT 工具",
      tabCalcMain: "回本計算",
      tabCalcSub: "API vs 訂閱",
      tabReimburseMain: "報銷與開票",
      tabReimburseSub: "普票/3%專票",
      tabCrossMain: "港澳與核對",
      tabCrossSub: "跨境/避坑",
      modelFamilyLabel: "模型家族與參考 API 費率",
      dailyRequestsLabel: "每日請求次數",
      unitPerDay: "次/天",
      inputTokensLabel: "單次輸入 Token",
      outputTokensLabel: "單次輸出 Token",
      cacheHitLabel: "Prompt 快取命中率",
      cacheDiscountHint: "(命中 1 折)",
      workingDaysLabel: "每月工作天數",
      fxRateLabel: "參考匯率 USD/CNY",
      apiEstimateKicker: "API 月度估算",
      exportPngBtn: "匯出分享卡 (PNG)",
      copyCalcBtn: "複製測算摘要",
      privacyBanner: "本地隱私保護：公司抬頭僅暫存於當前記憶體用於生成說明單，絕不寫入儲存空間或上傳伺服器。",
      scenarioLabel: "1. 報銷場景",
      scenarioPersonal: "個人墊付 (1–4 席)",
      scenarioEnterprise: "企業集採 (5 席+)",
      planTierLabel: "2. 方案檔位",
      seatsLabel: "席位",
      invoiceTypeLabel: "3. 財務票據要求",
      monthsLabel: "月數",
      companyTitleLabel: "公司抬頭（選填·僅記憶體）",
      purposeLabel: "採購用途（選填）",
      vatCardTitle: "稅點規則與 3% 專票抵扣實算",
      vatTotalLabel: "含稅總額",
      vatPreTaxLabel: "不含稅基數",
      vatCreditLabel: "3% 可抵扣進項",
      oaTemplateLabel: "一鍵生成 OA 報銷說明單",
      oaFinance: "財務說明單",
      oaDingtalk: "釘釘 OA",
      oaFeishu: "飛書審批",
      oaWeaver: "泛微 OA",
      copyMemoBtn: "一鍵複製 OA 說明單",
      pitfallsTitle: "國內報銷常見退單避坑",
      cardCalcTitle: "港澳台 / 外幣信用卡隱形匯損測算",
      subAmountLabel: "月訂閱美元標價",
      fxFeeLabel: "外幣跨境手續費 (FX/CBF)",
      twTaxLabel: "計入台灣 5% 境外數位服務營業稅",
      actualMonthlyLabel: "實際月扣款",
      annualExtraLabel: "全年隱形稅費",
      checklistTitle: "港卡 3DS / 地區限制 / 報銷自查清單",
      exportMdBtn: "匯出核對清單 (.md)",
      copyMdBtn: "複製清單",
      linkEnterprise: "企業採購(3%專票)",
      linkPrice: "即時價格",
      linkGuide: "報銷指南",
      footerDisclaimer: "獨立第三方工具（非 OpenAI / Anthropic / Google 官方）· 企業開票微信：TokenBuddy · 僅支援支付寶與對公銀行轉帳",
      badgeApiCheaper: "API 按量更省",
      badgeSubCheaper: "包月更划算",
      recTag: "推薦",
      copiedToast: "已複製到剪貼簿",
      pngExportedToast: "已生成並下載 960×540 分享卡 PNG",
      mdExportedToast: "已匯出 Markdown 核對清單 (.md)",
      perMonth: "/ 月",
      perYear: "/ 年",
      breakEvenPrefix: "回本臨界點：每天 ≥ ",
      breakEvenSuffix: " 次",
      apiBarName: "API 按量估算",
      vatBadgeBulk: "5 席 ¥1,520 含 3% 專票",
      vatBadgeSpecial: "3% 專票抵扣測算",
      vatBadgeOrdinary: "1–4 席普票 0 加點當天開",
      vatBadgePdfRisk: "建議改開國內普票",
    },
    en: {
      appTitle: "AI Cost & VAT Helper",
      appSub: "100% Local · Zero Upload · PayForGPT",
      tabCalcMain: "Break-Even",
      tabCalcSub: "API vs Sub",
      tabReimburseMain: "China VAT",
      tabReimburseSub: "3% / OA Memo",
      tabCrossMain: "HK/MO/TW",
      tabCrossSub: "FX & Checklist",
      modelFamilyLabel: "Model Family & Reference API Rate",
      dailyRequestsLabel: "Daily Requests",
      unitPerDay: "/day",
      inputTokensLabel: "Avg Input Tokens",
      outputTokensLabel: "Avg Output Tokens",
      cacheHitLabel: "Prompt Cache Hit Rate",
      cacheDiscountHint: "(90% off hit)",
      workingDaysLabel: "Working Days / Mo",
      fxRateLabel: "USD/CNY FX Rate",
      apiEstimateKicker: "Estimated Monthly API",
      exportPngBtn: "Export Card (PNG)",
      copyCalcBtn: "Copy Summary",
      privacyBanner: "Local Privacy: Company title stays in RAM only for memo formatting — never saved to storage or uploaded.",
      scenarioLabel: "1. Procurement Scenario",
      scenarioPersonal: "Personal (1–4 seats)",
      scenarioEnterprise: "Enterprise (5+ seats)",
      planTierLabel: "2. Plan Tier",
      seatsLabel: "Seats",
      invoiceTypeLabel: "3. China VAT Invoice Type",
      monthsLabel: "Months",
      companyTitleLabel: "Company Title (RAM-only)",
      purposeLabel: "Purpose (Optional)",
      vatCardTitle: "Tax Rule & 3% VAT Input Credit",
      vatTotalLabel: "Tax-Incl. Total",
      vatPreTaxLabel: "Pre-Tax Base",
      vatCreditLabel: "3% Input Credit",
      oaTemplateLabel: "One-Click China OA Memo Generator",
      oaFinance: "Finance Memo",
      oaDingtalk: "DingTalk",
      oaFeishu: "Feishu",
      oaWeaver: "Weaver OA",
      copyMemoBtn: "Copy OA Memo",
      pitfallsTitle: "China Reimbursement Pitfalls",
      cardCalcTitle: "HK / MO / TW Overseas Card Fee Calculator",
      subAmountLabel: "Official Monthly USD Price",
      fxFeeLabel: "Foreign Currency Fee (FX/CBF)",
      twTaxLabel: "Include Taiwan 5% Digital VAT",
      actualMonthlyLabel: "Actual Monthly Charge",
      annualExtraLabel: "Annual Extra Fees",
      checklistTitle: "HK/MO/TW 3DS & China VAT Checklist",
      exportMdBtn: "Export Checklist (.md)",
      copyMdBtn: "Copy Markdown",
      linkEnterprise: "Enterprise (3% VAT)",
      linkPrice: "Live Pricing",
      linkGuide: "Reimburse Guide",
      footerDisclaimer: "Independent 3rd-party tool · Corporate VAT WeChat: TokenBuddy · Alipay & corporate bank transfer only",
      badgeApiCheaper: "API is Cheaper",
      badgeSubCheaper: "Subscription Wins",
      recTag: "Best",
      copiedToast: "Copied to clipboard",
      pngExportedToast: "Exported 960×540 PNG share card",
      mdExportedToast: "Downloaded Markdown checklist (.md)",
      perMonth: "/mo",
      perYear: "/yr",
      breakEvenPrefix: "Break-even: ≥ ",
      breakEvenSuffix: " req/day",
      apiBarName: "API Pay-As-You-Go",
      vatBadgeBulk: "5+ Seats ¥1,520 incl. 3% VAT",
      vatBadgeSpecial: "3% VAT Credit Calc",
      vatBadgeOrdinary: "1–4 Seats 0% Same-Day",
      vatBadgePdfRisk: "Avoid English PDF Receipt",
    },
  };

  // State (non-sensitive persisted via chrome.storage.local; sensitive text strictly RAM-only)
  var state = {
    lang: "zh-CN",
    activeTab: "calc",
    // Tab 1
    family: "openai",
    dailyRequests: 35,
    avgInputTokens: 6000,
    avgOutputTokens: 1500,
    cacheHitPercent: 0,
    workingDays: 22,
    fxRate: 7.25,
    // Tab 2 (non-sensitive)
    scenario: "personal-1-4",
    plan: "plus",
    seats: 1,
    months: 1,
    invoiceType: "ordinary-vat",
    oaPlatform: "finance-memo",
    // Tab 3
    region: "HK",
    monthlyUsd: 20,
    fxFeePercent: 1.95,
    includeTwDigitalTax: false,
    checkedIds: [],
  };

  // Strictly RAM-only sensitive inputs (never persisted to storage)
  var ramOnly = {
    companyTitlePreview: "",
    departmentPurpose: "",
  };

  var lastApiCalc = null;
  var lastMemoOutput = null;

  function getUtmSource() {
    return typeof navigator !== "undefined" &&
      navigator.userAgent &&
      navigator.userAgent.indexOf("Edg/") !== -1
      ? "edge_addon"
      : "chrome_extension";
  }

  function withUtm(baseUrl) {
    var cleanBase = String(baseUrl || "").split("?")[0];
    return cleanBase + "?utm_source=" + getUtmSource() + "&utm_medium=extension_popup&utm_campaign=sub_reimburse";
  }

  function updateFooterLinks() {
    var entEl = document.getElementById("link-enterprise");
    var priceEl = document.getElementById("link-price");
    var guideEl = document.getElementById("link-guide");
    if (entEl) entEl.href = withUtm("https://payforgpt.com/qiye-caigou");
    if (priceEl) priceEl.href = withUtm("https://payforgpt.com/price");
    if (guideEl) guideEl.href = withUtm("https://payforgpt.com/tools/invoice-reimbursement-check");
  }

  function t(key) {
    var dict = I18N[state.lang] || I18N["zh-CN"];
    return dict[key] || I18N["zh-CN"][key] || key;
  }

  function showToast(elId, msg) {
    var el = document.getElementById(elId);
    if (!el) return;
    el.textContent = msg;
    clearTimeout(el._timer);
    el._timer = setTimeout(function () {
      el.textContent = "";
    }, 2600);
  }

  function savePreferences() {
    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
      var toSave = {};
      toSave[STORAGE_KEY] = {
        lang: state.lang,
        activeTab: state.activeTab,
        family: state.family,
        dailyRequests: state.dailyRequests,
        avgInputTokens: state.avgInputTokens,
        avgOutputTokens: state.avgOutputTokens,
        cacheHitPercent: state.cacheHitPercent,
        workingDays: state.workingDays,
        fxRate: state.fxRate,
        scenario: state.scenario,
        plan: state.plan,
        seats: state.seats,
        months: state.months,
        invoiceType: state.invoiceType,
        oaPlatform: state.oaPlatform,
        region: state.region,
        monthlyUsd: state.monthlyUsd,
        fxFeePercent: state.fxFeePercent,
        includeTwDigitalTax: state.includeTwDigitalTax,
        checkedIds: state.checkedIds,
      };
      try {
        chrome.storage.local.set(toSave);
      } catch (_) {}
    }
  }

  function loadPreferences(callback) {
    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
      try {
        chrome.storage.local.get([STORAGE_KEY], function (res) {
          var saved = res && res[STORAGE_KEY];
          if (saved && typeof saved === "object") {
            Object.keys(state).forEach(function (k) {
              if (saved[k] !== undefined) state[k] = saved[k];
            });
            if (state.invoiceType === "special-vat-6") {
              state.invoiceType = "special-vat-3";
            }
          }
          callback();
        });
        return;
      } catch (_) {}
    }
    callback();
  }

  function applyStaticI18n() {
    document.documentElement.lang = state.lang;
    document.getElementById("app-title").textContent = t("appTitle");
    document.getElementById("app-subtitle").textContent = t("appSub");
    document.getElementById("footer-disclaimer").textContent = t("footerDisclaimer");
    updateFooterLinks();

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    });

    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-lang") === state.lang);
    });
  }

  function syncTabsUI() {
    document.querySelectorAll(".tab-btn").forEach(function (btn) {
      var isAct = btn.getAttribute("data-tab") === state.activeTab;
      btn.classList.toggle("active", isAct);
      btn.setAttribute("aria-selected", isAct ? "true" : "false");
    });
    document.querySelectorAll(".panel").forEach(function (panel) {
      panel.classList.toggle("active", panel.id === "panel-" + state.activeTab);
    });
  }

  function renderTab1() {
    var calc = Core.calculateApiVsSubscription({
      family: state.family,
      dailyRequests: state.dailyRequests,
      avgInputTokens: state.avgInputTokens,
      avgOutputTokens: state.avgOutputTokens,
      cacheHitPercent: state.cacheHitPercent,
      workingDays: state.workingDays,
      fxRate: state.fxRate,
    });
    lastApiCalc = calc;

    // Sync controls
    document.querySelectorAll("#family-selector .seg-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-family") === state.family);
    });
    document.getElementById("rate-pill").textContent =
      "$" + calc.familyConfig.inputPerMillion.toFixed(2) + " / $" + calc.familyConfig.outputPerMillion.toFixed(2) + " per 1M";
    document.getElementById("daily-requests").value = String(state.dailyRequests);
    document.getElementById("daily-requests-val").textContent = String(state.dailyRequests);
    document.getElementById("cache-hit").value = String(state.cacheHitPercent);
    document.getElementById("cache-hit-val").textContent = state.cacheHitPercent + "%";
    document.getElementById("working-days").value = String(state.workingDays);
    document.getElementById("fx-rate").value = String(state.fxRate);

    document.querySelectorAll("#input-token-chips .chip").forEach(function (btn) {
      btn.classList.toggle("active", Number(btn.getAttribute("data-tokens")) === state.avgInputTokens);
    });
    document.querySelectorAll("#output-token-chips .chip").forEach(function (btn) {
      btn.classList.toggle("active", Number(btn.getAttribute("data-tokens")) === state.avgOutputTokens);
    });

    // Verdict
    document.getElementById("api-monthly-rmb").textContent = Core.formatRmb(calc.monthlyApiRmb);
    document.getElementById("api-monthly-usd").textContent =
      Core.formatUsd(calc.monthlyApiUsd) + " " + t("perMonth");

    var badge = document.getElementById("verdict-badge");
    var summary = document.getElementById("verdict-summary");

    if (calc.verdictCode === "api-cheaper") {
      badge.className = "badge badge-amber";
      badge.textContent = t("badgeApiCheaper");
      if (state.lang === "en") {
        summary.textContent =
          "At " + calc.monthlyRequests + " req/mo, API saves ~" + Core.formatRmb(calc.savingsRmb) +
          "/mo vs " + calc.baseTier.name + " ($" + calc.baseTier.usd + ").";
      } else if (state.lang === "zh-TW") {
        summary.textContent =
          "每月 " + calc.monthlyRequests + " 次請求下，API 按量比 " + calc.baseTier.name +
          " 省約 " + Core.formatRmb(calc.savingsRmb) + "/月（滿 " +
          (calc.baseTier.breakEvenDailyRequests || "-") + " 次/天起包月回本）。";
      } else {
        summary.textContent =
          "每月 " + calc.monthlyRequests + " 次请求下，API 按量比 " + calc.baseTier.name +
          " 约省 " + Core.formatRmb(calc.savingsRmb) + "/月（每天 ≥ " +
          (calc.baseTier.breakEvenDailyRequests || "-") + " 次即包月回本）。";
      }
    } else {
      badge.className = "badge badge-emerald";
      badge.textContent = t("badgeSubCheaper");
      var rec = calc.recommendedTier;
      if (state.lang === "en") {
        summary.textContent =
          "Recommended: " + rec.name + " ($" + rec.usd + "/mo ≈ " + Core.formatRmb(rec.rmb) +
          ") — saves ~" + Core.formatRmb(calc.savingsRmb) + "/mo vs pay-as-you-go API.";
      } else if (state.lang === "zh-TW") {
        summary.textContent =
          "推薦檔位：" + rec.name + "（約 " + Core.formatRmb(rec.rmb) +
          "/月），相比 API 按量約省 " + Core.formatRmb(calc.savingsRmb) + "/月。";
      } else {
        summary.textContent =
          "推荐档位：" + rec.name + "（约 " + Core.formatRmb(rec.rmb) +
          "/月），相比 API 按量约省 " + Core.formatRmb(calc.savingsRmb) + "/月。";
      }
    }

    // Bars
    var barsEl = document.getElementById("cost-bars");
    barsEl.innerHTML = "";

    var rows = [
      {
        name: t("apiBarName"),
        valText: Core.formatRmb(calc.monthlyApiRmb) + " (" + Core.formatUsd(calc.monthlyApiUsd) + ")",
        pct: Math.min(100, Math.max(4, (calc.monthlyApiRmb / calc.maxBarRmb) * 100)),
        fillClass: "api",
        rec: calc.verdictCode === "api-cheaper",
        sub:
          state.lang === "en"
            ? calc.monthlyRequests + " req/mo · ~" + Core.formatUsd(calc.costPerRequestUsd) + "/req"
            : calc.monthlyRequests + " 次/月 · 单次约 " + Core.formatUsd(calc.costPerRequestUsd),
      },
    ];

    calc.tiers.forEach(function (tier) {
      var isRec = calc.recommendedTier && calc.recommendedTier.id === tier.id;
      var beText =
        tier.breakEvenDailyRequests !== null
          ? t("breakEvenPrefix") + tier.breakEvenDailyRequests + t("breakEvenSuffix") +
            " (" + tier.breakEvenMonthlyRequests + (state.lang === "en" ? "/mo)" : " 次/月)")
          : "";
      rows.push({
        name: tier.name,
        valText: Core.formatRmb(tier.rmb) + " ($" + tier.usd + ")",
        pct: Math.min(100, Math.max(4, (tier.rmb / calc.maxBarRmb) * 100)),
        fillClass: isRec ? "recommended" : "",
        rec: isRec,
        sub: beText,
      });
    });

    rows.forEach(function (row) {
      var item = document.createElement("div");
      item.className = "bar-item";

      var meta = document.createElement("div");
      meta.className = "bar-meta";

      var nameSpan = document.createElement("span");
      nameSpan.className = "bar-name";
      nameSpan.textContent = row.name;
      if (row.rec) {
        var tag = document.createElement("span");
        tag.className = "rec-tag";
        tag.textContent = t("recTag");
        nameSpan.appendChild(tag);
      }

      var valSpan = document.createElement("span");
      valSpan.className = "bar-val";
      valSpan.textContent = row.valText;

      meta.appendChild(nameSpan);
      meta.appendChild(valSpan);

      var track = document.createElement("div");
      track.className = "bar-track";
      var fill = document.createElement("div");
      fill.className = "bar-fill" + (row.fillClass ? " " + row.fillClass : "");
      fill.style.width = row.pct.toFixed(1) + "%";
      track.appendChild(fill);

      var sub = document.createElement("div");
      sub.className = "bar-sub";
      sub.textContent = row.sub;

      item.appendChild(meta);
      item.appendChild(track);
      item.appendChild(sub);
      barsEl.appendChild(item);
    });

    // Disclosure note for Gemini/Claude
    var discEl = document.getElementById("calc-disclosure");
    if (state.family === "google") {
      discEl.textContent = Core.GEMINI_DISCLOSURE[state.lang] || Core.GEMINI_DISCLOSURE["zh-CN"];
    } else if (state.family === "anthropic") {
      discEl.textContent = Core.CLAUDE_DISCLOSURE[state.lang] || Core.CLAUDE_DISCLOSURE["zh-CN"];
    } else {
      discEl.textContent =
        state.lang === "en"
          ? "OpenAI Note: 1–4 seats 0% markup e-fapiao same-day; 5+ seats 3% special VAT + contract (20x ¥1,520/seat). WeChat: TokenBuddy."
          : state.lang === "zh-TW"
            ? "OpenAI 說明：1–4 席數電普票 0 加點當天開；5 席起支援 3% 增值稅專票 + 對公合同（20x ¥1,520/席）。企業開票微信：TokenBuddy。"
            : "OpenAI 说明：1–4 席数电普票 0 加点当天开；5 席起支持 3% 增值税专票 + 对公合同（ChatGPT 20x ¥1,520/席）。企业开票专线微信：TokenBuddy。";
    }
  }

  function renderTab2() {
    // Sync form controls
    document.querySelectorAll("#scenario-selector .seg-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-scenario") === state.scenario);
    });
    document.getElementById("reimburse-plan").value = state.plan;
    document.getElementById("reimburse-seats").value = String(state.seats);
    document.getElementById("reimburse-months").value = String(state.months);
    document.getElementById("reimburse-invoice-type").value = state.invoiceType;

    document.querySelectorAll("#oa-platform-tabs .oa-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-oa") === state.oaPlatform);
    });

    var output = Core.buildFinanceMemo({
      scenario: state.scenario,
      plan: state.plan,
      seats: state.seats,
      months: state.months,
      invoiceType: state.invoiceType,
      oaPlatform: state.oaPlatform,
      companyTitlePreview: ramOnly.companyTitlePreview,
      departmentPurpose: ramOnly.departmentPurpose,
      fxRate: state.fxRate,
    });
    lastMemoOutput = output;

    // VAT Badge & Rule Text
    var badge = document.getElementById("vat-mode-badge");
    if (output.isBulk20x) {
      badge.className = "badge badge-emerald";
      badge.textContent = t("vatBadgeBulk");
    } else if (state.invoiceType === "special-vat-3") {
      badge.className = "badge badge-emerald";
      badge.textContent = t("vatBadgeSpecial");
    } else if (state.invoiceType === "unsure-pdf-risk") {
      badge.className = "badge badge-amber";
      badge.textContent = t("vatBadgePdfRisk");
    } else {
      badge.className = "badge badge-emerald";
      badge.textContent = t("vatBadgeOrdinary");
    }

    document.getElementById("vat-rule-text").textContent = output.pricingAndTaxRule;

    // Gemini disclosure warning
    var geminiBox = document.getElementById("gemini-warning");
    if (output.isGemini) {
      geminiBox.textContent = Core.GEMINI_DISCLOSURE[state.lang] || Core.GEMINI_DISCLOSURE["zh-CN"];
      geminiBox.classList.remove("hidden");
    } else {
      geminiBox.classList.add("hidden");
    }

    // 3% VAT Metrics
    var metricsEl = document.getElementById("vat-metrics");
    if (output.isBulk20x || state.invoiceType === "special-vat-3") {
      metricsEl.classList.remove("hidden");
      document.getElementById("vm-total").textContent = Core.formatRmb(output.vatBreakdown.taxInclusiveTotal, true);
      document.getElementById("vm-pretax").textContent = Core.formatRmb(output.vatBreakdown.preTaxBase, true);
      document.getElementById("vm-credit").textContent = Core.formatRmb(output.vatBreakdown.deductibleVat, true);
    } else {
      metricsEl.classList.add("hidden");
    }

    // Memo preview
    document.getElementById("oa-memo-output").value = output.memoText;

    // Compliance Pitfalls
    var pitfalls = Core.getCompliancePitfalls(state.lang);
    var listEl = document.getElementById("pitfall-list");
    listEl.innerHTML = "";
    pitfalls.forEach(function (pf) {
      var li = document.createElement("li");
      li.className = "pitfall-item " + pf.severity;
      var title = document.createElement("div");
      title.className = "pitfall-title";
      title.textContent = pf.title;
      var desc = document.createElement("div");
      desc.className = "pitfall-desc";
      desc.textContent = pf.detail;
      li.appendChild(title);
      li.appendChild(desc);
      listEl.appendChild(li);
    });
  }

  function renderTab3() {
    document.querySelectorAll("#region-selector .seg-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-region") === state.region);
    });
    document.querySelectorAll("#usd-amount-chips .chip").forEach(function (btn) {
      btn.classList.toggle("active", Number(btn.getAttribute("data-usd")) === state.monthlyUsd);
    });

    var calc = Core.calculateOverseasCardCost({
      region: state.region,
      monthlyUsd: state.monthlyUsd,
      fxFeePercent: state.fxFeePercent,
      includeTwDigitalTax: state.includeTwDigitalTax,
      fxRateCny: state.fxRate,
    });

    document.getElementById("region-note").textContent =
      calc.regionPreset.note[state.lang] || calc.regionPreset.note["zh-CN"];
    document.getElementById("fx-fee-slider").value = String(state.fxFeePercent);
    document.getElementById("fx-fee-val").textContent = state.fxFeePercent.toFixed(2) + "%";
    document.getElementById("tw-digital-tax").checked = Boolean(state.includeTwDigitalTax);

    document.getElementById("cc-total-usd").textContent = "$" + calc.totalUsd.toFixed(2);
    document.getElementById("cc-equiv").textContent =
      "≈ " + Core.formatRmb(calc.estimatedRmb, true) +
      " · HK$" + Math.round(calc.estimatedHkd) +
      " · NT$" + Math.round(calc.estimatedTwd);

    document.getElementById("cc-annual-extra").textContent =
      "$" + calc.annualHiddenFeeUsd.toFixed(2) + " " + t("perYear");
    document.getElementById("cc-overhead").textContent =
      (state.lang === "en" ? "Markup +" : "额外溢价 +") +
      calc.overheadPercent.toFixed(2) + "% (≈ " + Core.formatRmb(calc.annualHiddenFeeRmb) + ")";

    // Checklist
    var items = Core.getCrossBorderChecklist(state.lang);
    var container = document.getElementById("crossborder-checklist");
    container.innerHTML = "";
    items.forEach(function (item) {
      var isChecked = state.checkedIds.indexOf(item.id) !== -1;
      var label = document.createElement("label");
      label.className = "check-item" + (isChecked ? " checked" : "");

      var cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = isChecked;
      cb.addEventListener("change", function () {
        var idx = state.checkedIds.indexOf(item.id);
        if (cb.checked && idx === -1) state.checkedIds.push(item.id);
        if (!cb.checked && idx !== -1) state.checkedIds.splice(idx, 1);
        savePreferences();
        renderTab3();
      });

      var body = document.createElement("div");
      var top = document.createElement("div");
      var tag = document.createElement("span");
      tag.className = "check-tag";
      tag.textContent = item.tag;
      var title = document.createElement("span");
      title.className = "check-title";
      title.textContent = item.title;
      top.appendChild(tag);
      top.appendChild(title);

      var detail = document.createElement("div");
      detail.className = "check-detail";
      detail.textContent = item.detail;

      body.appendChild(top);
      body.appendChild(detail);
      label.appendChild(cb);
      label.appendChild(body);
      container.appendChild(label);
    });
  }

  function renderAll() {
    applyStaticI18n();
    syncTabsUI();
    renderTab1();
    renderTab2();
    renderTab3();
  }

  /**
   * Local Canvas 960x540 PNG Share Card Export (100% offline, zero network)
   */
  function exportShareCardPng() {
    if (!lastApiCalc) return;
    var calc = lastApiCalc;
    var W = 960;
    var H = 540;
    var canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    function roundRect(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }

    // Ivory background with emerald top accent
    ctx.fillStyle = "#faf8f4";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#047857";
    ctx.fillRect(0, 0, W, 10);

    // Outer card shell
    roundRect(36, 34, W - 72, H - 68, 22);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#d1fae5";
    ctx.stroke();

    // Header kicker & badge
    ctx.fillStyle = "#047857";
    ctx.font = "700 15px 'PingFang SC', -apple-system, sans-serif";
    ctx.fillText("PAYFORGPT · AI 订阅成本与回本测算卡", 68, 78);

    var isApiCheaper = calc.verdictCode === "api-cheaper";
    var badgeText = isApiCheaper ? t("badgeApiCheaper") : t("badgeSubCheaper");
    roundRect(W - 224, 52, 156, 36, 18);
    ctx.fillStyle = isApiCheaper ? "#fffbeb" : "#ecfdf5";
    ctx.fill();
    ctx.strokeStyle = isApiCheaper ? "#fcd34d" : "#6ee7b7";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = isApiCheaper ? "#92400e" : "#065f46";
    ctx.font = "800 15px 'PingFang SC', -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(badgeText, W - 146, 75);
    ctx.textAlign = "left";

    // Headline
    ctx.fillStyle = "#0f172a";
    ctx.font = "800 30px 'PingFang SC', -apple-system, sans-serif";
    var headline = calc.familyConfig.name + "：API 月估 " + Core.formatRmb(calc.monthlyApiRmb) + " (" + Core.formatUsd(calc.monthlyApiUsd) + ") vs 包月订阅";
    ctx.fillText(headline, 68, 126);

    ctx.fillStyle = "#475569";
    ctx.font = "500 16px 'PingFang SC', -apple-system, sans-serif";
    var subLine =
      "每天 " + calc.inputs.dailyRequests + " 次 × " + calc.inputs.workingDays +
      " 天 (" + calc.monthlyRequests + " 次/月) · 输入 " + calc.inputs.avgInputTokens +
      " / 输出 " + calc.inputs.avgOutputTokens + " tokens · 缓存命中 " +
      calc.inputs.cacheHitPercent + "% · 汇率 " + calc.inputs.fxRate;
    ctx.fillText(subLine, 68, 158);

    // 3 Metric Boxes
    var metricBoxes = [
      {
        k: "API 按量月估",
        v: Core.formatRmb(calc.monthlyApiRmb) + "/月",
        s: Core.formatUsd(calc.monthlyApiUsd) + " · 单次 " + Core.formatUsd(calc.costPerRequestUsd),
      },
      {
        k: "$20 档回本临界点",
        v: (calc.baseTier.breakEvenDailyRequests || "-") + " 次/天",
        s: "约 " + (calc.baseTier.breakEvenMonthlyRequests || "-") + " 次/月即 " + calc.baseTier.name + " 回本",
      },
      {
        k: isApiCheaper ? "API 预计月省" : "推荐档位月省",
        v: Core.formatRmb(calc.savingsRmb) + "/月",
        s: isApiCheaper ? "低于 " + calc.baseTier.name + " 月费" : "推荐 " + calc.recommendedTier.name + " ($" + calc.recommendedTier.usd + ")",
      },
    ];

    metricBoxes.forEach(function (box, idx) {
      var bx = 68 + idx * 282;
      roundRect(bx, 182, 264, 96, 14);
      ctx.fillStyle = idx === 2 ? "#ecfdf5" : "#faf8f4";
      ctx.fill();
      ctx.strokeStyle = idx === 2 ? "#a7f3d0" : "#e2e8f0";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = "#64748b";
      ctx.font = "700 13px 'PingFang SC', -apple-system, sans-serif";
      ctx.fillText(box.k, bx + 16, 208);

      ctx.fillStyle = idx === 2 ? "#065f46" : "#0f172a";
      ctx.font = "800 24px 'PingFang SC', -apple-system, sans-serif";
      ctx.fillText(box.v, bx + 16, 240);

      ctx.fillStyle = "#475569";
      ctx.font = "500 12.5px 'PingFang SC', -apple-system, sans-serif";
      ctx.fillText(box.s, bx + 16, 264);
    });

    // Bar comparison rows
    var barRows = [
      { label: "API 按量估算", rmb: calc.monthlyApiRmb, usd: calc.monthlyApiUsd, color: "#0f172a" },
    ];
    calc.tiers.forEach(function (tier) {
      var isRec = calc.recommendedTier && calc.recommendedTier.id === tier.id;
      barRows.push({
        label: tier.name,
        rmb: tier.rmb,
        usd: tier.usd,
        color: isRec ? "#047857" : "#94a3b8",
      });
    });

    barRows.forEach(function (row, idx) {
      var ry = 310 + idx * 38;
      ctx.fillStyle = "#0f172a";
      ctx.font = "700 14px 'PingFang SC', -apple-system, sans-serif";
      ctx.fillText(row.label, 68, ry + 14);

      var trackX = 270;
      var trackW = 460;
      roundRect(trackX, ry + 2, trackW, 16, 8);
      ctx.fillStyle = "#e2e8f0";
      ctx.fill();

      var fillW = Math.max(14, Math.min(trackW, (row.rmb / calc.maxBarRmb) * trackW));
      roundRect(trackX, ry + 2, fillW, 16, 8);
      ctx.fillStyle = row.color;
      ctx.fill();

      ctx.fillStyle = "#334155";
      ctx.font = "700 14px ui-monospace, Menlo, monospace";
      ctx.fillText(Core.formatRmb(row.rmb) + " ($" + Number(row.usd).toFixed(row.usd < 10 ? 2 : 0) + ")", 746, ry + 15);
    });

    // Footer divider & attribution
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(68, 464);
    ctx.lineTo(W - 68, 464);
    ctx.stroke();

    ctx.fillStyle = "#047857";
    ctx.font = "700 14px 'PingFang SC', -apple-system, sans-serif";
    ctx.fillText("payforgpt.com/tools/ai-plan-selector", 68, 490);

    ctx.fillStyle = "#64748b";
    ctx.font = "500 12.5px 'PingFang SC', -apple-system, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("纯浏览器本地生成 · 独立第三方工具（非 OpenAI/Anthropic/Google 官方）", W - 68, 490);
    ctx.textAlign = "left";

    canvas.toBlob(function (blob) {
      if (!blob) return;
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "payforgpt-ai-cost-" + calc.family + ".png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1000);
      showToast("calc-toast", t("pngExportedToast"));
    }, "image/png");
  }

  function copyText(text, toastId) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(toastId, t("copiedToast"));
      }).catch(function () {
        fallbackCopy(text, toastId);
      });
    } else {
      fallbackCopy(text, toastId);
    }
  }

  function fallbackCopy(text, toastId) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(toastId, t("copiedToast"));
    } catch (_) {}
    ta.remove();
  }

  function buildCalcSummaryText() {
    if (!lastApiCalc) return "";
    var c = lastApiCalc;
    return [
      "【AI 订阅 vs API 回本测算 · PayForGPT】",
      "模型家族：" + c.familyConfig.label["zh-CN"] + "（输入 $" + c.familyConfig.inputPerMillion + " / 输出 $" + c.familyConfig.outputPerMillion + " per 1M）",
      "使用参数：每天 " + c.inputs.dailyRequests + " 次 × " + c.inputs.workingDays + " 天 = " + c.monthlyRequests + " 次/月",
      "单次长度：输入 " + c.inputs.avgInputTokens + " / 输出 " + c.inputs.avgOutputTokens + " tokens · 缓存命中 " + c.inputs.cacheHitPercent + "%",
      "API 月估：" + Core.formatUsd(c.monthlyApiUsd) + " / 月（约 " + Core.formatRmb(c.monthlyApiRmb) + "，汇率 " + c.inputs.fxRate + "）",
      "$20 档回本临界点：每天 ≥ " + (c.baseTier.breakEvenDailyRequests || "-") + " 次（约 " + (c.baseTier.breakEvenMonthlyRequests || "-") + " 次/月）",
      c.verdictCode === "api-cheaper"
        ? "结论：当前用量下 API 按量更省，比 " + c.baseTier.name + " 约省 " + Core.formatRmb(c.savingsRmb) + "/月"
        : "结论：推荐 " + c.recommendedTier.name + "（约 " + Core.formatRmb(c.recommendedTier.rmb) + "/月），相比 API 按量约省 " + Core.formatRmb(c.savingsRmb) + "/月",
      "在线工具：" + withUtm("https://payforgpt.com/tools/ai-plan-selector"),
    ].join("\n");
  }

  function exportChecklistMd() {
    var md = Core.buildChecklistMarkdown({
      lang: state.lang,
      utmSource: getUtmSource(),
      cardParams: {
        region: state.region,
        monthlyUsd: state.monthlyUsd,
        fxFeePercent: state.fxFeePercent,
        includeTwDigitalTax: state.includeTwDigitalTax,
        fxRateCny: state.fxRate,
      },
      checkedIds: state.checkedIds,
    });
    var blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "payforgpt-crossborder-reimburse-checklist.md";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
    showToast("cross-toast", t("mdExportedToast"));
  }

  function bindEvents() {
    // Language Switcher
    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.lang = btn.getAttribute("data-lang");
        savePreferences();
        renderAll();
      });
    });

    // Main Tabs
    document.querySelectorAll(".tab-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.activeTab = btn.getAttribute("data-tab");
        savePreferences();
        syncTabsUI();
      });
    });

    // Tab 1 controls
    document.querySelectorAll("#family-selector .seg-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.family = btn.getAttribute("data-family");
        savePreferences();
        renderTab1();
      });
    });

    document.getElementById("daily-requests").addEventListener("input", function (e) {
      state.dailyRequests = Number(e.target.value);
      savePreferences();
      renderTab1();
    });

    document.querySelectorAll("#input-token-chips .chip").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.avgInputTokens = Number(btn.getAttribute("data-tokens"));
        savePreferences();
        renderTab1();
      });
    });

    document.querySelectorAll("#output-token-chips .chip").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.avgOutputTokens = Number(btn.getAttribute("data-tokens"));
        savePreferences();
        renderTab1();
      });
    });

    document.getElementById("cache-hit").addEventListener("input", function (e) {
      state.cacheHitPercent = Number(e.target.value);
      savePreferences();
      renderTab1();
    });

    document.getElementById("working-days").addEventListener("change", function (e) {
      state.workingDays = Core.clamp(e.target.value, 1, 31);
      savePreferences();
      renderTab1();
    });

    document.getElementById("fx-rate").addEventListener("change", function (e) {
      state.fxRate = Core.clamp(e.target.value, 5.0, 10.0);
      savePreferences();
      renderAll();
    });

    document.getElementById("btn-export-png").addEventListener("click", exportShareCardPng);
    document.getElementById("btn-copy-calc").addEventListener("click", function () {
      copyText(buildCalcSummaryText(), "calc-toast");
    });

    // Tab 2 controls
    document.querySelectorAll("#scenario-selector .seg-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var next = btn.getAttribute("data-scenario");
        state.scenario = next;
        if (next === "enterprise-5-plus") {
          state.seats = Math.max(state.seats, 5);
          state.invoiceType = "special-vat-3";
          if (state.plan === "plus") state.plan = "20x";
        } else {
          state.seats = Math.min(state.seats, 4);
          if (state.invoiceType === "special-vat-3" || state.invoiceType === "special-vat-6") {
            state.invoiceType = "ordinary-vat";
          }
        }
        savePreferences();
        renderTab2();
      });
    });

    document.getElementById("reimburse-plan").addEventListener("change", function (e) {
      state.plan = e.target.value;
      savePreferences();
      renderTab2();
    });

    document.getElementById("reimburse-seats").addEventListener("input", function (e) {
      var val = Math.round(Core.clamp(e.target.value || 1, 1, 500));
      state.seats = val;
      state.scenario = val >= 5 ? "enterprise-5-plus" : "personal-1-4";
      savePreferences();
      renderTab2();
    });

    document.getElementById("reimburse-months").addEventListener("input", function (e) {
      state.months = Math.round(Core.clamp(e.target.value || 1, 1, 12));
      savePreferences();
      renderTab2();
    });

    document.getElementById("reimburse-invoice-type").addEventListener("change", function (e) {
      state.invoiceType = e.target.value;
      savePreferences();
      renderTab2();
    });

    // RAM-only sensitive inputs — never call savePreferences()
    document.getElementById("company-title").addEventListener("input", function (e) {
      ramOnly.companyTitlePreview = e.target.value;
      renderTab2();
    });

    document.getElementById("dept-purpose").addEventListener("input", function (e) {
      ramOnly.departmentPurpose = e.target.value;
      renderTab2();
    });

    document.querySelectorAll("#oa-platform-tabs .oa-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.oaPlatform = btn.getAttribute("data-oa");
        savePreferences();
        renderTab2();
      });
    });

    document.getElementById("btn-copy-memo").addEventListener("click", function () {
      if (lastMemoOutput) {
        copyText(lastMemoOutput.memoText, "memo-toast");
      }
    });

    // Tab 3 controls
    document.querySelectorAll("#region-selector .seg-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var region = btn.getAttribute("data-region");
        state.region = region;
        var preset = Core.REGION_PRESETS[region];
        if (preset) {
          state.fxFeePercent = preset.defaultFxFeePercent;
          state.includeTwDigitalTax = preset.defaultDigitalTax;
        }
        savePreferences();
        renderTab3();
      });
    });

    document.querySelectorAll("#usd-amount-chips .chip").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.monthlyUsd = Number(btn.getAttribute("data-usd"));
        savePreferences();
        renderTab3();
      });
    });

    document.getElementById("fx-fee-slider").addEventListener("input", function (e) {
      state.fxFeePercent = Number(e.target.value);
      savePreferences();
      renderTab3();
    });

    document.getElementById("tw-digital-tax").addEventListener("change", function (e) {
      state.includeTwDigitalTax = e.target.checked;
      savePreferences();
      renderTab3();
    });

    document.getElementById("btn-export-md").addEventListener("click", exportChecklistMd);
    document.getElementById("btn-copy-md").addEventListener("click", function () {
      var md = Core.buildChecklistMarkdown({
        lang: state.lang,
        utmSource: getUtmSource(),
        cardParams: {
          region: state.region,
          monthlyUsd: state.monthlyUsd,
          fxFeePercent: state.fxFeePercent,
          includeTwDigitalTax: state.includeTwDigitalTax,
          fxRateCny: state.fxRate,
        },
        checkedIds: state.checkedIds,
      });
      copyText(md, "cross-toast");
    });
  }

  loadPreferences(function () {
    bindEvents();
    renderAll();
  });
})();
