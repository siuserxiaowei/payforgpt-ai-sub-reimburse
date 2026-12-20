import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const Core = require(path.join(ROOT, "lib/finance-core.js"));

test("manifest.json adheres to strict MV3 zero-invasive permission policy", () => {
  const manifestPath = path.join(ROOT, "manifest.json");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

  assert.equal(manifest.manifest_version, 3);
  assert.equal(manifest.version, "1.0.1");
  assert.equal(manifest.default_locale, "zh_CN");
  assert.equal(manifest.name, "__MSG_extName__");
  assert.equal(manifest.short_name, "__MSG_extShortName__");
  assert.equal(manifest.description, "__MSG_extDesc__");
  assert.equal(manifest.homepage_url, "https://payforgpt.com/tools/ai-plan-selector");
  assert.equal(manifest.update_url, undefined, "Must not hardcode Chrome update_url");
  assert.deepEqual(manifest.permissions, ["storage"]);
  assert.equal(manifest.host_permissions, undefined);
  assert.equal(manifest.content_scripts, undefined);
  assert.ok(manifest.action && manifest.action.default_popup === "popup.html");

  for (const sz of ["16", "32", "48", "128"]) {
    assert.equal(manifest.icons[sz], `icons/icon-${sz}.png`);
    assert.equal(manifest.action.default_icon[sz], `icons/icon-${sz}.png`);
  }

  for (const loc of ["zh_CN", "zh_TW", "en"]) {
    const locFile = path.join(ROOT, "_locales", loc, "messages.json");
    assert.ok(fs.existsSync(locFile), `Missing locale file: ${loc}`);
    const msgs = JSON.parse(fs.readFileSync(locFile, "utf8"));
    assert.ok(msgs.extName.message.length <= 45, `${loc} extName exceeds 45 chars`);
    assert.ok(msgs.extShortName.message.length <= 12, `${loc} extShortName exceeds 12 chars`);
    assert.ok(msgs.extDesc.message.length <= 132, `${loc} extDesc exceeds 132 chars`);
  }
});

test("API vs Subscription math for OpenAI, Claude, and Gemini matches public rates", () => {
  // OpenAI: $2.50 in / $10.00 out per 1M
  // 1 req with 6000 in + 1500 out = 0.006*2.5 + 0.0015*10 = 0.015 + 0.015 = $0.03/req
  // 35 req/day * 22 days = 770 req/mo => $23.10/mo => RMB 23.10 * 7.25 = 167.475 -> 167.48
  const openai = Core.calculateApiVsSubscription({
    family: "openai",
    dailyRequests: 35,
    avgInputTokens: 6000,
    avgOutputTokens: 1500,
    cacheHitPercent: 0,
    workingDays: 22,
    fxRate: 7.25,
  });

  assert.equal(openai.monthlyRequests, 770);
  assert.ok(Math.abs(openai.costPerRequestUsd - 0.03) < 1e-9);
  assert.equal(openai.monthlyApiUsd, 23.1);
  assert.equal(openai.monthlyApiRmb, 167.48);
  assert.equal(openai.verdictCode, "tier-base");
  assert.equal(openai.recommendedTier.id, "chatgpt-plus");
  // Break-even for $20 at $0.03/req = ceil(20 / 0.03) = 667 req/mo => 667 / 22 = 30.32/day
  assert.equal(openai.baseTier.breakEvenMonthlyRequests, 667);
  assert.equal(openai.baseTier.breakEvenDailyRequests, 30.32);

  // Anthropic Claude: $3.00 in / $15.00 out per 1M
  // 100 req/day * 22 days = 2200 req/mo, 6k in + 1.5k out => 0.018 + 0.0225 = $0.0405/req => $89.10
  const claude = Core.calculateApiVsSubscription({
    family: "anthropic",
    dailyRequests: 100,
    avgInputTokens: 6000,
    avgOutputTokens: 1500,
    cacheHitPercent: 0,
    workingDays: 22,
    fxRate: 7.25,
  });
  assert.equal(claude.monthlyApiUsd, 89.1);
  assert.equal(claude.tiers[0].usd, 20);
  assert.equal(claude.tiers[1].usd, 100);
  assert.equal(claude.tiers[2].usd, 200);

  // Google Gemini: $1.25 in / $10.00 out per 1M, tiers $20 / $125 / $250
  const gemini = Core.calculateApiVsSubscription({
    family: "google",
    dailyRequests: 250,
    avgInputTokens: 18000,
    avgOutputTokens: 4000,
    cacheHitPercent: 0,
    workingDays: 22,
    fxRate: 7.25,
  });
  // Per req: 0.018*1.25 + 0.004*10 = 0.0225 + 0.04 = $0.0625 * 5500 = $343.75
  assert.equal(gemini.monthlyApiUsd, 343.75);
  assert.equal(gemini.verdictCode, "tier-top");
  assert.equal(gemini.recommendedTier.id, "gemini-ultra-20x");
  assert.equal(gemini.tiers[1].usd, 125);
  assert.equal(gemini.tiers[2].usd, 250);
});

test("Prompt cache hit rate strictly reduces input cost and raises break-even threshold", () => {
  const noCache = Core.calculateApiVsSubscription({
    family: "openai",
    dailyRequests: 40,
    avgInputTokens: 18000,
    avgOutputTokens: 500,
    cacheHitPercent: 0,
    workingDays: 22,
    fxRate: 7.25,
  });
  const cache50 = Core.calculateApiVsSubscription({
    family: "openai",
    dailyRequests: 40,
    avgInputTokens: 18000,
    avgOutputTokens: 500,
    cacheHitPercent: 50,
    workingDays: 22,
    fxRate: 7.25,
  });
  const cache70 = Core.calculateApiVsSubscription({
    family: "openai",
    dailyRequests: 40,
    avgInputTokens: 18000,
    avgOutputTokens: 500,
    cacheHitPercent: 70,
    workingDays: 22,
    fxRate: 7.25,
  });

  assert.ok(cache50.monthlyApiUsd < noCache.monthlyApiUsd);
  assert.ok(cache70.monthlyApiUsd < cache50.monthlyApiUsd);
  assert.ok(cache50.monthlyCacheSavedUsd > 0);
  assert.ok(
    cache70.baseTier.breakEvenMonthlyRequests > noCache.baseTier.breakEvenMonthlyRequests
  );

  // Light usage => API is cheaper than $20 subscription
  const light = Core.calculateApiVsSubscription({
    family: "openai",
    dailyRequests: 5,
    avgInputTokens: 1500,
    avgOutputTokens: 500,
    cacheHitPercent: 0,
    workingDays: 22,
    fxRate: 7.25,
  });
  assert.equal(light.verdictCode, "api-cheaper");
  assert.equal(light.recommendedTier, null);
  assert.ok(light.savingsRmb > 0);
});

test("3% China VAT input credit calculator computes exact pre-tax base and deductible VAT", () => {
  // 5 seats * 1 month * 1520 = 7600 => 7600 / 1.03 = 7378.64, VAT = 221.36
  const vat = Core.computeVatNetCost(7600, 0.03);
  assert.equal(vat.taxInclusiveTotal, 7600);
  assert.equal(vat.preTaxBase, 7378.64);
  assert.equal(vat.deductibleVat, 221.36);
  assert.equal(vat.effectiveNetCost, 7378.64);
  assert.equal(Core.round2(vat.preTaxBase + vat.deductibleVat), 7600);
  assert.equal(Core.VAT_SPECIAL_RATE, 0.03);

  // Zero / invalid safety
  const zeroVat = Core.computeVatNetCost(-100, 0.03);
  assert.equal(zeroVat.taxInclusiveTotal, 0);
  assert.equal(zeroVat.deductibleVat, 0);
});

test("buildFinanceMemo labels bulk VAT calculations as examples and includes the invoice contact in OA templates", () => {
  const bulk = Core.buildFinanceMemo({
    scenario: "enterprise-5-plus",
    invoiceType: "special-vat-3",
    plan: "20x",
    seats: 5,
    months: 3,
    companyTitlePreview: "星辰数智科技有限公司",
    departmentPurpose: "研发团队 Codex 编程辅助",
    oaPlatform: "finance-memo",
  });

  assert.equal(bulk.isBulk20x, true);
  assert.equal(bulk.isExactBulkPrice, false);
  assert.equal(bulk.invoiceType, "special-vat-3");
  assert.equal(bulk.estimatedUnitRmb, 1520);
  assert.equal(bulk.estimatedTotalRmb, 22800);
  assert.equal(bulk.vatBreakdown.vatRate, 0.03);
  assert.equal(bulk.vatBreakdown.preTaxBase, 22135.92);
  assert.equal(bulk.vatBreakdown.deductibleVat, 664.08);
  assert.match(bulk.memoText, /星辰数智科技有限公司/);
  assert.match(bulk.memoText, /试算示例.*¥1,520\/席\/月/);
  assert.match(bulk.memoText, /3% 增值税专用发票/);
  assert.match(bulk.memoText, /siuserxiaowei/);
  assert.match(bulk.memoText, /一对一专线手把手指导开通/);
  assert.match(bulk.memoText, /微信支付暂不可用/);
  assert.match(bulk.memoText, /不要|切勿开具“办公用品”/);

  // Legacy special-vat-6 input still computes cleanly at 3%
  const legacyCompat = Core.buildFinanceMemo({
    scenario: "enterprise-5-plus",
    invoiceType: "special-vat-6",
    plan: "plus",
    seats: 5,
    months: 1,
  });
  assert.equal(legacyCompat.invoiceType, "special-vat-3");
  assert.equal(legacyCompat.vatBreakdown.vatRate, 0.03);

  // Test DingTalk, Feishu, Weaver OA templates
  const ding = Core.buildFinanceMemo({
    scenario: "enterprise-5-plus",
    invoiceType: "special-vat-3",
    plan: "20x",
    seats: 5,
    months: 1,
    oaPlatform: "dingtalk",
  });
  assert.match(ding.memoText, /钉钉 OA 审批/);
  assert.match(ding.memoText, /¥7,600/);
  assert.match(ding.memoText, /3% 增值税专用发票/);
  assert.match(ding.memoText, /siuserxiaowei/);

  const feishu = Core.buildFinanceMemo({
    scenario: "personal-1-4",
    invoiceType: "ordinary-vat",
    plan: "plus",
    seats: 2,
    months: 1,
    oaPlatform: "feishu",
  });
  assert.match(feishu.memoText, /飞书审批/);
  assert.match(feishu.memoText, /国内数电普票票面税率 1%，专票票面税率 3%，含票实付金额另行报价/);
  assert.match(feishu.memoText, /siuserxiaowei/);

  const weaver = Core.buildFinanceMemo({
    scenario: "enterprise-5-plus",
    invoiceType: "special-vat-3",
    plan: "20x",
    seats: 6,
    months: 1,
    oaPlatform: "weaver",
  });
  assert.match(weaver.memoText, /泛微 OA 采购立项/);
  assert.match(weaver.memoText, /3% 专票/);
  assert.match(weaver.memoText, /三流一致/);

  // Test Claude plan tiers in reimbursement memo
  const claudeMemo = Core.buildFinanceMemo({
    scenario: "enterprise-5-plus",
    invoiceType: "special-vat-3",
    plan: "claude-max-5x",
    seats: 5,
    months: 1,
    oaPlatform: "feishu",
  });
  assert.equal(claudeMemo.isClaude, true);
  assert.equal(claudeMemo.isGemini, false);
  assert.match(claudeMemo.memoText, /Claude Max 5x/);
  assert.match(claudeMemo.memoText, /payforgpt\.com\/ai\/claude/);
  assert.match(claudeMemo.memoText, /一对一专线核对交付方式/);
});

test("all invoice types, memo templates and exported checklists use current invoice terms", () => {
  for (const invoiceType of ["ordinary-vat", "special-vat-3", "unsure-pdf-risk"]) {
    for (const oaPlatform of ["finance-memo", "dingtalk", "feishu", "weaver"]) {
      const memo = Core.buildFinanceMemo({ invoiceType, oaPlatform, plan: "20x", seats: 5 });
      assert.match(memo.memoText, /国内数电普票票面税率 1%，专票票面税率 3%，含票实付金额另行报价（付款前书面确认抬头、类目与开票时间）/);
      assert.match(memo.memoText, /siuserxiaowei（小伟）/);
      assert.equal(Boolean(memo.vatBreakdown), invoiceType === "special-vat-3");
    }
  }
  for (const [lang, terms] of [
    ["zh-CN", "国内数电普票票面税率 1%，专票票面税率 3%，含票实付金额另行报价"],
    ["zh-TW", "國內數電普票票面稅率 1%，專票票面稅率 3%，含票實付金額另行報價"],
    ["en", "Domestic China e-invoice (1% general / 3% VAT special invoice; tax-included total quoted separately before payment)"],
  ]) {
    const checklist = Core.buildChecklistMarkdown({ lang });
    assert.ok(checklist.includes(terms));
    assert.match(checklist, /siuserxiaowei/);
  }
});

test("buildFinanceMemo enforces Gemini iOS Turkey direct top-up disclosure boundary", () => {
  const geminiMemo = Core.buildFinanceMemo({
    scenario: "personal-1-4",
    invoiceType: "ordinary-vat",
    plan: "gemini-pro",
    seats: 1,
    months: 1,
    oaPlatform: "finance-memo",
  });

  assert.equal(geminiMemo.isGemini, true);
  assert.equal(geminiMemo.isBulk20x, false);
  assert.match(geminiMemo.memoText, /iOS 土区直充（质保订阅）/);
  assert.match(geminiMemo.memoText, /按剩余天数按比例退款/);
  assert.match(geminiMemo.memoText, /违规封号不换/);
  assert.match(geminiMemo.memoText, /不索要主账号密码与短信验证码/);
});

test("Overseas card fee calculator & Markdown checklist export for HK/MO/TW", () => {
  const hk = Core.calculateOverseasCardCost({
    region: "HK",
    monthlyUsd: 20,
    fxFeePercent: 1.95,
    includeTwDigitalTax: false,
    fxRateCny: 7.25,
  });
  assert.equal(hk.digitalTaxUsd, 0);
  assert.equal(hk.fxFeeUsd, 0.39);
  assert.equal(hk.totalUsd, 20.39);
  assert.equal(hk.annualHiddenFeeUsd, 4.68);

  const tw = Core.calculateOverseasCardCost({
    region: "TW",
    monthlyUsd: 200,
    fxFeePercent: 1.5,
    includeTwDigitalTax: true,
    fxRateCny: 7.25,
  });
  // 200 * 1.05 = 210; 210 * 1.015 = 213.15
  assert.equal(tw.digitalTaxUsd, 10);
  assert.equal(tw.fxFeeUsd, 3.15);
  assert.equal(tw.totalUsd, 213.15);
  assert.equal(tw.extraFeeUsd, 13.15);

  const md = Core.buildChecklistMarkdown({
    lang: "zh-CN",
    utmSource: "edge_addon",
    cardParams: { region: "TW", monthlyUsd: 200, fxFeePercent: 1.5, includeTwDigitalTax: true },
    checkedIds: ["hk-bank-3ds"],
  });
  assert.match(md, /AI 订阅跨境刷卡与国内报销核对清单/);
  assert.match(md, /- \[x\] \*\*\[香港港卡\]/);
  assert.match(md, /不要开「办公用品」/);
  assert.match(md, /payforgpt\.com\/qiye-caigou\?utm_source=edge_addon&utm_medium=extension_popup&utm_campaign=sub_reimburse/);
  assert.match(md, /siuserxiaowei/);
});
