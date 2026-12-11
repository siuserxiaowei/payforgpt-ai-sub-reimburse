# AI 订阅成本与国内报销助手 — ChatGPT / Claude / Gemini (PayForGPT)

A 100% local, zero-upload Chrome & Microsoft Edge Manifest V3 browser extension by [PayForGPT](https://payforgpt.com/tools/ai-plan-selector).

> **Independent Third-Party Utility**: Not affiliated with OpenAI, Anthropic, or Google. For PayForGPT procurement channels, only Alipay and manual/corporate bank transfers are supported (WeChat Pay is not available).

## Key Features

1. **Tab 1 — API vs. Subscription Break-Even Calculator (`回本计算`)**
   - Model families & reference public API rates:
     - **OpenAI**: `$2.50 / $10.00` per 1M tokens — `ChatGPT Plus ($20)`, `ChatGPT 5x ($100)`, `ChatGPT 20x ($200)`
     - **Anthropic Claude**: `$3.00 / $15.00` per 1M tokens — `Claude Pro ($20)`, `Claude Max 5x ($100)`, `Claude Max 20x ($200)`
     - **Google Gemini**: `$1.25 / $10.00` per 1M tokens — `Gemini Pro ($20)`, `Google AI Ultra 5x ($125)`, `Google AI Ultra 20x ($250)`
   - Controls for daily requests (5–300), input/output token presets (`1.5k / 6k / 18k`, `500 / 1.5k / 4k`), prompt cache hit rate (`0%–70%`), working days/month, and USD/CNY exchange rate.
   - Live monthly USD/RMB cost comparison bars, daily break-even thresholds, and **offline 960×540 PNG share card export** via HTML5 Canvas.

2. **Tab 2 — China VAT Invoice & OA Reimbursement Assistant (`报销与开票`)**
   - Supports `1–4 席` domestic e-fapiao ordinary VAT invoice (0% tax markup, same-day issue) and `5+ 席` enterprise procurement (`ChatGPT 20x` from 5 seats at `¥1,520/seat/mo` inclusive of **3% VAT special invoice**, corporate bank transfer & domestic contract).
   - **3% VAT Input Credit Calculator**: Breaks down tax-inclusive total into pre-tax base (`total / 1.03`) and deductible 3% input VAT for China general taxpayers (一般纳税人).
   - **One-Click OA Memo Templates**: Tailored copy for **财务核对说明单**, **钉钉 OA**, **飞书审批**, and **泛微 OA**.
   - **Compliance Pitfall Checklist**: Flags `"办公用品"` category rejections, overseas English PDF receipt rejections, and "three-flow alignment" (三流合一), plus Gemini iOS Turkey direct top-up warranty disclosure.
   - **Strict Privacy**: Company invoice title stays strictly in RAM and is never saved to `chrome.storage.local` or transmitted over any network.

3. **Tab 3 — HK / Macau / Taiwan & Cross-Border Card Helper (`港澳与核对`)**
   - Calculates real overseas card monthly cost & annualized hidden surcharge (1.5%–3.5% FX/CBF fee + optional Taiwan 5% cross-border digital VAT) with RMB / HKD / TWD equivalents.
   - Interactive HK (HSBC / ZA / Mox 3DS & region lock), MO, TW, and China VAT troubleshooting checklist with one-click **Markdown (`.md`) export**.

4. **Trilingual UI (`简体中文` / `繁體中文` / `English`) & Minimal Permissions**
   - `"permissions": ["storage"]` ONLY — zero `host_permissions`, zero content scripts, zero cookies/tabs/history access.

## Local Development & Verification

```bash
# Run unit tests (Node.js built-in test runner)
node --test tests/finance-core.test.mjs

# Regenerate extension icons (16, 32, 48, 128 px)
python3 scripts/gen-icons.py

# Render Chrome Web Store & Edge Add-ons 24-bit RGB PNG assets
python3 scripts/render-store-assets.py

# Build clean runtime-only extension zip package
bash scripts/build-zip.sh
```

## Load Unpacked in Chrome or Microsoft Edge

1. Open `chrome://extensions` (or `edge://extensions`).
2. Enable **Developer mode**.
3. Click **Load unpacked** and select this repository folder.

## Links

- Web AI Plan & Break-Even Tool: https://payforgpt.com/tools/ai-plan-selector
- China Invoice & Reimbursement Guide: https://payforgpt.com/tools/invoice-reimbursement-check
- Enterprise Procurement (5+ Seats 3% VAT): https://payforgpt.com/qiye-caigou
- Live Retail Pricing: https://payforgpt.com/price
- Privacy Policy: [PRIVACY.md](./PRIVACY.md)

### 2026-12 口径更新与延伸入口

> **2026-12 开票口径更新**：国内合规企业主体开具的增值税专用发票已统一为 **3% 小规模/小微企业增值税专用发票**（1–4 席数电普票 0 加点当天开；5 席起或企业/高校对公支持 3% 专票、对公转账与盖章合同），旧版“6% 专票”表述已停用。开票与企业采购请付款前加专线微信 `siuserxiaowei`（小伟）核对抬头与付款方式（普通个人订单核单与售后维持客服微信 `TokenBuddy`）。

- 开通前核对服务边界、临时 Session 处理方式与售后规则：[PayForGPT 信任与安全说明](https://payforgpt.com/trust)
- Codex 额度、Plus / Pro 5x / Pro 20x 档位怎么选：[Codex 充值与档位说明](https://payforgpt.com/codex)

## License

MIT — see [LICENSE](./LICENSE).
