# AI 订阅成本与国内报销助手 — ChatGPT / Claude / Gemini (PayForGPT)

A 100% local, zero-upload Chrome & Microsoft Edge Manifest V3 browser extension by [PayForGPT](https://payforgpt.com/tools/ai-plan-selector).

> **Independent Third-Party Utility**: Not affiliated with OpenAI, Anthropic, or Google. For PayForGPT procurement channels, only Alipay and manual/corporate bank transfers are supported (WeChat Pay is not available).


## 2026-12-26 至 12-29 跨年封账与 2027 Q1 高校/企业报销速查

- **时间窗口**：部分高校在 12/20–25 进入封账、补件和验收阶段。上海、广东、江苏税务渠道在 12/30–31 可能有缴费或支付验证调整，新增对公收款、开票和报销事项建议在 12/26–29 提前确认。
- **标准七件套证据链**：三方比价、合同、对公或公务卡付款凭证、服务起止日清单、盖章验收单、数电发票 PDF、发票验真截图。不同单位仍以本单位财务制度为准。
- **票种提醒**：国内数电普票票面税率 1%，专票票面税率 3%。票种、抬头、类目、含票金额和开票时间必须**付款前确认**，扩展中的试算结果不能替代书面报价。
- **免费核对与采购工具**：
  - [发票报销核对](https://payforgpt.com/tools/invoice-reimbursement-check)
  - [采购比价与验收单生成器](https://payforgpt.com/tools/procurement-bid-acceptance-generator)
  - [开票与报销说明](https://payforgpt.com/invoices)
  - [企业采购](https://payforgpt.com/qiye-caigou)

## Key Features

1. **Tab 1 — API vs. Subscription Break-Even Calculator (`回本计算`)**
   - Model families & reference public API rates:
     - **OpenAI**: Rates are maintained in the extension and should be checked against the provider's current pricing page. The calculator separates subscription tiers from API usage.
     - **Anthropic Claude**: Rates are maintained in the extension and should be checked against the provider's current pricing page. The calculator separates subscription tiers from API usage.
     - **Google Gemini**: Rates are maintained in the extension and should be checked against the provider's current pricing page. The calculator separates subscription tiers from API usage.
   - Controls for daily requests (5–300), input/output token presets (`1.5k / 6k / 18k`, `500 / 1.5k / 4k`), prompt cache hit rate (`0%–70%`), working days/month, and USD/CNY exchange rate.
   - Live monthly USD/RMB cost comparison bars, daily break-even thresholds, and **offline 960×540 PNG share card export** via HTML5 Canvas.

2. **Tab 2 — China VAT Invoice & OA Reimbursement Assistant (`报销与开票`)**
   - Domestic China e-invoice (1% general / 3% VAT special invoice; tax-included total quoted separately before payment). Confirm the invoice title, category and issue date in writing before payment. For invoicing or support, use the public [invoice guide](https://payforgpt.com/invoices).
   - **3% VAT Input Credit Calculator**: Estimates the pre-tax amount (`total / 1.03`) and potential input VAT for eligible general taxpayers. All amounts are examples. Use the written quote for payment.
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
- China Invoice Guide: https://payforgpt.com/invoices
- Research Lab Procurement: https://payforgpt.com/lab
- Enterprise Procurement: https://payforgpt.com/qiye-caigou
- Live Retail Pricing: https://payforgpt.com/price
- Privacy Policy: [PRIVACY.md](./PRIVACY.md)

### PayForGPT 开票与售后（2026-12-19 核对）

> 国内数电普票票面税率 1%，专票票面税率 3%，含票实付金额另行报价（付款前书面确认抬头、类目与开票时间）。开票、采购与售后请按 [PayForGPT 开票与报销页面](https://payforgpt.com/invoices) 的公开流程办理。扩展内的试算金额仅作示例，以书面报价为准。

- 开通前核对服务边界、临时 Session 处理方式与售后规则：[PayForGPT 信任与安全说明](https://payforgpt.com/trust)
- Codex 额度、Plus / Pro 5x / Pro 20x 档位怎么选：[Codex 充值与档位说明](https://payforgpt.com/codex)

## License

MIT — see [LICENSE](./LICENSE).
