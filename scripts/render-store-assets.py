#!/usr/bin/env python3
"""Render exact Chrome Web Store & Edge Add-ons 24-bit RGB PNG assets using headless Chrome + Pillow."""
import base64
import subprocess
import tempfile
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "store-assets"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"


def data_uri_png(path: Path) -> str:
    return "data:image/png;base64," + base64.b64encode(path.read_bytes()).decode("ascii")


def shared_css() -> str:
    return """
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%; height: 100%; overflow: hidden;
      font-family: "PingFang SC", "PingFang TC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .canvas-1280 {
      width: 1280px; height: 800px;
      color: #0f172a;
      display: flex; align-items: center; justify-content: space-between;
      padding: 52px 68px;
      position: relative;
    }
    .left { width: 650px; display: flex; flex-direction: column; gap: 20px; }
    .pill {
      display: inline-flex; align-items: center; gap: 10px; width: fit-content;
      padding: 8px 16px; border-radius: 999px;
      background: #ecfdf5; border: 1px solid #a7f3d0;
      color: #065f46; font-size: 14.5px; font-weight: 800;
    }
    .pill img { width: 22px; height: 22px; border-radius: 5px; }
    h1 { font-size: 44px; line-height: 1.22; font-weight: 800; letter-spacing: -0.02em; color: #0f172a; }
    h1 span { color: #047857; }
    .sub { font-size: 18.5px; line-height: 1.58; color: #334155; font-weight: 500; }
    .features { display: flex; flex-direction: column; gap: 12px; margin-top: 4px; }
    .feat {
      display: flex; align-items: flex-start; gap: 14px;
      background: rgba(255,255,255,0.92);
      border: 1px solid #e2e8f0; border-radius: 15px;
      padding: 14px 17px;
      box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
    }
    .feat-dot {
      width: 28px; height: 28px; border-radius: 8px;
      background: #047857; color: #ffffff;
      font-size: 14px; font-weight: 800;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      margin-top: 2px;
    }
    .feat-title { font-size: 16.5px; font-weight: 800; color: #0f172a; }
    .feat-desc { font-size: 13.5px; color: #475569; margin-top: 3px; line-height: 1.45; }
    .brand-foot { margin-top: 4px; font-size: 14px; color: #475569; font-weight: 600; }
    .brand-foot strong { color: #047857; }

    /* Popup Shell */
    .popup-shell {
      width: 446px;
      background: #faf8f4;
      border-radius: 20px;
      border: 1px solid #cbd5e1;
      box-shadow: 0 28px 60px rgba(6, 95, 70, 0.18), 0 8px 20px rgba(15, 23, 42, 0.08);
      overflow: hidden;
    }
    .topbar {
      display: flex; align-items: center; justify-content: space-between;
      padding: 14px 16px; background: #ffffff; border-bottom: 1px solid #e2e8f0;
    }
    .brand { display: flex; align-items: center; gap: 10px; }
    .brand img { width: 30px; height: 30px; border-radius: 8px; }
    .b-title { font-size: 15px; font-weight: 800; color: #0f172a; }
    .b-sub { font-size: 11.5px; color: #64748b; }
    .lang { display: inline-flex; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; background: #faf8f4; }
    .lang span { padding: 4px 8px; font-size: 11.5px; font-weight: 700; color: #64748b; }
    .lang span.active { background: #047857; color: #ffffff; }
    .tabs {
      display: grid; grid-template-columns: repeat(3, 1fr);
      background: #ffffff; border-bottom: 1px solid #e2e8f0;
    }
    .tab { text-align: center; padding: 9px 4px 8px; border-bottom: 3px solid transparent; color: #64748b; }
    .tab.active { color: #047857; border-bottom-color: #047857; background: #f0fdf4; }
    .tab .tm { display: block; font-size: 13px; font-weight: 800; }
    .tab .ts { display: block; font-size: 10px; font-weight: 600; opacity: 0.85; }
    .pbody { padding: 14px 15px; display: flex; flex-direction: column; gap: 10px; }
    .pcard { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 13px; padding: 13px; }
    .pcard.em { border-color: #a7f3d0; background: linear-gradient(180deg, #ffffff 0%, #f0fdf4 100%); }
    .phead { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
    .ptitle { font-size: 13px; font-weight: 800; color: #0f172a; }
    .pbadge {
      background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46;
      font-size: 11px; font-weight: 800; padding: 3px 9px; border-radius: 999px;
    }
    .pbadge.amber { background: #fffbeb; border-color: #fcd34d; color: #92400e; }
    .pbtn {
      background: #047857; color: #ffffff; text-align: center;
      font-size: 12.5px; font-weight: 800; padding: 9px 12px; border-radius: 9px;
    }
    .pbtn.sec { background: #ffffff; color: #0f172a; border: 1px solid #cbd5e1; }
    .pfoot { padding: 11px 16px 13px; background: #ffffff; border-top: 1px solid #e2e8f0; }
    .flinks { display: flex; justify-content: space-between; font-size: 12px; font-weight: 800; color: #047857; }
    .fnote { margin-top: 5px; text-align: center; font-size: 10.5px; color: #64748b; }
    """


def screenshot_1_html(icon_uri: str) -> str:
    return f"""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><style>
{shared_css()}
body {{ background: radial-gradient(circle at 82% 18%, #d1fae5 0%, #faf8f4 46%, #f3efe6 100%); }}
.seg3 {{ display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-bottom: 10px; }}
.seg3 span {{ text-align: center; padding: 6px; border-radius: 8px; font-size: 12px; font-weight: 700; border: 1px solid #e2e8f0; background: #faf8f4; color: #334155; }}
.seg3 span.on {{ background: #047857; border-color: #047857; color: #ffffff; }}
.kv-bar {{ display: flex; justify-content: space-between; font-size: 12px; font-weight: 700; color: #334155; margin-top: 6px; }}
.kv-bar strong {{ color: #047857; }}
.slider {{ height: 6px; background: #e2e8f0; border-radius: 999px; margin-top: 6px; position: relative; }}
.slider-fill {{ width: 32%; height: 100%; background: #047857; border-radius: 999px; }}
.money-row {{ display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }}
.money-big {{ font-size: 24px; font-weight: 800; color: #0f172a; }}
.money-big small {{ font-size: 12px; color: #64748b; font-weight: 700; margin-left: 4px; }}
.bar-row {{ margin-top: 8px; }}
.bar-lbl {{ display: flex; justify-content: space-between; font-size: 11.5px; font-weight: 700; color: #0f172a; margin-bottom: 3px; }}
.bar-lbl .rec {{ background: #047857; color: #fff; font-size: 9.5px; padding: 1px 5px; border-radius: 4px; margin-left: 5px; }}
.track {{ height: 8px; background: #e2e8f0; border-radius: 999px; overflow: hidden; }}
.fill {{ height: 100%; border-radius: 999px; }}
.bar-sub {{ font-size: 10.5px; color: #64748b; margin-top: 2px; }}
.btn-grid {{ display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 10px; }}
</style></head><body>
<div class="canvas-1280">
  <div class="left">
    <div class="pill"><img src="{icon_uri}" /> PayForGPT · 简 / 繁 / EN 三语纯本地扩展</div>
    <h1>一键算清 <span>API vs 包月订阅</span><br/>ChatGPT · Claude · Gemini</h1>
    <p class="sub">输入每日请求次数、单次 Token 长度与 Prompt 缓存命中率，实时对比三大家族 $20 / $100 / $200 档位回本临界点，支持本地导出 960×540 分享卡 PNG。</p>
    <div class="features">
      <div class="feat">
        <div class="feat-dot">1</div>
        <div>
          <div class="feat-title">三大家族公开 API 费率精准对标</div>
          <div class="feat-desc">内置 OpenAI ($2.5/$10)、Claude ($3/$15)、Gemini ($1.25/$10) 费率与 0%–70% 缓存命中减免模型。</div>
        </div>
      </div>
      <div class="feat">
        <div class="feat-dot">2</div>
        <div>
          <div class="feat-title">自动计算各档位每日回本临界点</div>
          <div class="feat-desc">一眼看清每天满多少次请求时，Plus / 5x / 20x / Max / Ultra 包月比 API 按量更省钱。</div>
        </div>
      </div>
      <div class="feat">
        <div class="feat-dot">3</div>
        <div>
          <div class="feat-title">零敏感权限 · 仅申请 storage 保存偏好</div>
          <div class="feat-desc">零 host_permissions、零内容脚本、不读 Cookie 与网页，纯浏览器本地离线运行。</div>
        </div>
      </div>
    </div>
    <div class="brand-foot">网页版完整选型工具：<strong>payforgpt.com/tools/ai-plan-selector</strong></div>
  </div>

  <div class="popup-shell">
    <div class="topbar">
      <div class="brand">
        <img src="{icon_uri}" />
        <div>
          <div class="b-title">AI 成本与报销助手</div>
          <div class="b-sub">纯本地零上传 · PayForGPT 工具</div>
        </div>
      </div>
      <div class="lang"><span class="active">简体</span><span>繁體</span><span>EN</span></div>
    </div>
    <div class="tabs">
      <div class="tab active"><span class="tm">回本计算</span><span class="ts">API vs 订阅</span></div>
      <div class="tab"><span class="tm">报销与开票</span><span class="ts">普票/3%专票</span></div>
      <div class="tab"><span class="tm">港澳与核对</span><span class="ts">跨境/避坑</span></div>
    </div>
    <div class="pbody">
      <div class="pcard">
        <div class="phead">
          <span class="ptitle">模型家族与参考 API 费率</span>
          <span class="pbadge">$2.50 / $10.00 per 1M</span>
        </div>
        <div class="seg3"><span class="on">OpenAI</span><span>Claude</span><span>Gemini</span></div>
        <div class="kv-bar"><span>每日请求次数（22 天/月 · 6k/1.5k）</span><strong>95 次/天</strong></div>
        <div class="slider"><div class="slider-fill"></div></div>
        <div class="kv-bar" style="margin-top:8px;"><span>Prompt 缓存命中率（命中 1 折）</span><strong>20%</strong></div>
      </div>
      <div class="pcard em">
        <div class="money-row">
          <div>
            <div style="font-size:11px;color:#64748b;font-weight:700;">API 月度估算</div>
            <div class="money-big">¥414 <small>$57.1 / 月</small></div>
          </div>
          <span class="pbadge">包月更划算</span>
        </div>
        <div style="font-size:11.5px;color:#334155;font-weight:600;">推荐 ChatGPT Plus（约 ¥145/月），相比 API 按量约省 ¥269/月。</div>
        <div class="bar-row">
          <div class="bar-lbl"><span>API 按量估算</span><span>¥414 ($57.1)</span></div>
          <div class="track"><div class="fill" style="width:28.5%;background:#0f172a;"></div></div>
        </div>
        <div class="bar-row">
          <div class="bar-lbl"><span>ChatGPT Plus <span class="rec">推荐</span></span><span>¥145 ($20)</span></div>
          <div class="track"><div class="fill" style="width:10%;background:#047857;"></div></div>
          <div class="bar-sub">回本临界点：每天 ≥ 33.3 次 (733 次/月)</div>
        </div>
        <div class="bar-row">
          <div class="bar-lbl"><span>ChatGPT 5x (Pro 100)</span><span>¥725 ($100)</span></div>
          <div class="track"><div class="fill" style="width:50%;background:#94a3b8;"></div></div>
          <div class="bar-sub">回本临界点：每天 ≥ 166.5 次 (3664 次/月)</div>
        </div>
        <div class="bar-row">
          <div class="bar-lbl"><span>ChatGPT 20x (Pro 200)</span><span>¥1,450 ($200)</span></div>
          <div class="track"><div class="fill" style="width:100%;background:#94a3b8;"></div></div>
          <div class="bar-sub">回本临界点：每天 ≥ 333.0 次 (7327 次/月)</div>
        </div>
        <div class="btn-grid">
          <div class="pbtn">导出分享卡 (PNG)</div>
          <div class="pbtn sec">复制测算摘要</div>
        </div>
      </div>
    </div>
    <div class="pfoot">
      <div class="flinks"><span>企业采购(3%专票)</span><span>实时价格</span><span>报销指南</span></div>
      <div class="fnote">独立第三方工具 · 微信 TokenBuddy · 仅支付宝/对公转账</div>
    </div>
  </div>
</div>
</body></html>"""


def screenshot_2_html(icon_uri: str) -> str:
    return f"""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><style>
{shared_css()}
body {{ background: radial-gradient(circle at 18% 82%, #d1fae5 0%, #faf8f4 48%, #f3efe6 100%); }}
.vat-grid {{ display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; margin-top: 9px; }}
.vbox {{ background: #ffffff; border: 1px solid #e2e8f0; border-radius: 9px; padding: 8px 7px; }}
.vbox.hl {{ background: #ecfdf5; border-color: #a7f3d0; }}
.vk {{ font-size: 10px; color: #64748b; font-weight: 700; display: block; }}
.vv {{ font-size: 13px; color: #0f172a; font-weight: 800; font-family: ui-monospace, Menlo, monospace; margin-top: 2px; display: block; }}
.vbox.hl .vv {{ color: #065f46; }}
.oa-row {{ display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; margin-bottom: 8px; }}
.oa-row span {{ text-align: center; padding: 5px 2px; border-radius: 7px; font-size: 11px; font-weight: 700; border: 1px solid #e2e8f0; background: #faf8f4; color: #334155; }}
.oa-row span.on {{ background: #047857; border-color: #047857; color: #ffffff; }}
.memo {{
  background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px;
  padding: 9px 10px; font-family: ui-monospace, Menlo, monospace; font-size: 10.8px; line-height: 1.5; color: #0f172a;
  white-space: pre-line;
}}
.priv {{
  background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 9px; padding: 7px 10px;
  font-size: 11px; color: #065f46; font-weight: 700;
}}
</style></head><body>
<div class="canvas-1280">
  <div class="left">
    <div class="pill"><img src="{icon_uri}" /> 国内数电普票 (0 加点) · 3% 增值税专票抵扣</div>
    <h1><span>3% 专票抵扣实算</span><br/>一键生成钉钉 / 飞书 / 泛微 OA</h1>
    <p class="sub">告别海外英文 PDF Receipt 财务退单！1–4 席数电普票 0 加点当天开，5 席起支持 3% 专票 + 对公合同（20x ¥1,520/席），企业开票专线微信 TokenBuddy。</p>
    <div class="features">
      <div class="feat">
        <div class="feat-dot">1</div>
        <div>
          <div class="feat-title">3% 增值税专用发票进项抵扣精准拆解</div>
          <div class="feat-desc">自动按 含税总额 ÷ 1.03 拆出不含税基数与可抵扣 3% 进项税额，直观展示一般纳税人实际净成本。</div>
        </div>
      </div>
      <div class="feat">
        <div class="feat-dot">2</div>
        <div>
          <div class="feat-title">4 套主流企业审批模板一键复制</div>
          <div class="feat-desc">内置财务核对说明单、钉钉 OA、飞书审批、泛微 OA 格式，附带三流合一与验收材料清单。</div>
        </div>
      </div>
      <div class="feat">
        <div class="feat-dot">3</div>
        <div>
          <div class="feat-title">报销避坑提醒：切勿开具“办公用品”</div>
          <div class="feat-desc">明确提示选用“信息技术服务 / 软件技术服务”品目，并清晰披露 Gemini 土区质保边界。</div>
        </div>
      </div>
    </div>
    <div class="brand-foot">企业采购与合同通道：<strong>payforgpt.com/qiye-caigou</strong></div>
  </div>

  <div class="popup-shell">
    <div class="topbar">
      <div class="brand">
        <img src="{icon_uri}" />
        <div>
          <div class="b-title">AI 成本与报销助手</div>
          <div class="b-sub">纯本地零上传 · PayForGPT 工具</div>
        </div>
      </div>
      <div class="lang"><span class="active">简体</span><span>繁體</span><span>EN</span></div>
    </div>
    <div class="tabs">
      <div class="tab"><span class="tm">回本计算</span><span class="ts">API vs 订阅</span></div>
      <div class="tab active"><span class="tm">报销与开票</span><span class="ts">普票/3%专票</span></div>
      <div class="tab"><span class="tm">港澳与核对</span><span class="ts">跨境/避坑</span></div>
    </div>
    <div class="pbody">
      <div class="priv">本地隐私保护：公司抬头仅暂存于当前内存，绝不写入存储或上传服务器。</div>
      <div class="pcard em">
        <div class="phead">
          <span class="ptitle">ChatGPT 20x · 5 席 × 1 个月</span>
          <span class="pbadge">5 席 ¥1,520 含 3% 专票</span>
        </div>
        <div style="font-size:11.5px;color:#334155;line-height:1.48;">
          批量专票方案：ChatGPT 20x 5 席起享 ¥1,520/席/月（已含 3% 增值税专票 + 对公合同），企业开票微信：TokenBuddy。
        </div>
        <div class="vat-grid">
          <div class="vbox"><span class="vk">含税总额</span><span class="vv">¥7,600.00</span></div>
          <div class="vbox"><span class="vk">不含税基数</span><span class="vv">¥7,378.64</span></div>
          <div class="vbox hl"><span class="vk">3% 可抵扣进项</span><span class="vv">¥221.36</span></div>
        </div>
      </div>
      <div class="pcard">
        <div class="phead"><span class="ptitle">一键生成 OA 报销说明单</span></div>
        <div class="oa-row">
          <span>财务说明单</span><span>钉钉 OA</span><span class="on">飞书审批</span><span>泛微 OA</span>
        </div>
        <div class="memo">【飞书审批｜AI 订阅工具采购与合规开票说明】
- 发票抬头：星辰数智科技有限公司
- 采购规格：ChatGPT 20x 月卡（5 席 × 1 个月，独立账号）
- 进项测算：含税 ¥7,600.00 = 基数 ¥7,378.64 + 抵扣 ¥221.36
- 开票品目：信息技术服务/软件技术服务（切勿开“办公用品”）
- 付款通道：对公转账/支付宝 · 开票专线微信 TokenBuddy</div>
        <div class="pbtn" style="margin-top:9px;">一键复制 OA 说明单</div>
      </div>
    </div>
    <div class="pfoot">
      <div class="flinks"><span>企业采购(3%专票)</span><span>实时价格</span><span>报销指南</span></div>
      <div class="fnote">独立第三方工具 · 微信 TokenBuddy · 仅支付宝/对公转账</div>
    </div>
  </div>
</div>
</body></html>"""


def screenshot_3_html(icon_uri: str) -> str:
    return f"""<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8"><style>
{shared_css()}
body {{ background: radial-gradient(circle at 80% 80%, #d1fae5 0%, #faf8f4 48%, #f3efe6 100%); }}
.seg4 {{ display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; margin-bottom: 8px; }}
.seg4 span {{ text-align: center; padding: 6px 2px; border-radius: 7px; font-size: 11px; font-weight: 700; border: 1px solid #e2e8f0; background: #faf8f4; color: #334155; }}
.seg4 span.on {{ background: #047857; border-color: #047857; color: #ffffff; }}
.cc-grid {{ display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 8px; }}
.cc {{ background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 10px; padding: 9px 10px; }}
.cc.warn {{ background: #fffbeb; border-color: #fcd34d; }}
.cck {{ font-size: 10.5px; font-weight: 700; color: #334155; display: block; }}
.ccv {{ font-size: 17px; font-weight: 800; color: #065f46; display: block; margin-top: 2px; }}
.cc.warn .ccv {{ color: #92400e; }}
.ccs {{ font-size: 10.5px; color: #64748b; font-weight: 600; display: block; margin-top: 2px; }}
.ck {{ display: flex; flex-direction: column; gap: 6px; }}
.ck-item {{ border: 1px solid #a7f3d0; background: #ecfdf5; border-radius: 8px; padding: 7px 9px; font-size: 11px; color: #0f172a; }}
.ck-item.u {{ border-color: #e2e8f0; background: #faf8f4; }}
.ck-item strong {{ display: block; font-size: 11.5px; }}
.btn-grid {{ display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 9px; }}
</style></head><body>
<div class="canvas-1280">
  <div class="left">
    <div class="pill"><img src="{icon_uri}" /> 香港 · 澳門 · 台灣 · 內地外幣卡跨境核對</div>
    <h1>試算 <span>海外信用卡隱形匯損</span><br/>與港澳台 3DS 拒付自查清單</h1>
    <p class="sub">專為香港、澳門、台灣及跨境開發者設計：即時試算 1.5%–3.5% 外幣手續費與台灣 5% 境外數位營業稅，並支援一鍵匯出 Markdown 核對報告。</p>
    <div class="features">
      <div class="feat">
        <div class="feat-dot">1</div>
        <div>
          <div class="feat-title">港卡 / 台灣卡外幣手續費與稅損實算</div>
          <div class="feat-desc">一鍵對照 $20 / $100 / $200 / $250 檔位的 HK$ / NT$ / ¥ 實際月扣款與全年隱形額外費用。</div>
        </div>
      </div>
      <div class="feat">
        <div class="feat-dot">2</div>
        <div>
          <div class="feat-title">HSBC / ZA Bank / Mox 3DS 與地區限制排查</div>
          <div class="feat-desc">系統化整理 HK/MO 非支援出口地區、銀行境外簽帳開關、3DS 驗證推送與台灣郵編核對項。</div>
        </div>
      </div>
      <div class="feat">
        <div class="feat-dot">3</div>
        <div>
          <div class="feat-title">一鍵匯出 Markdown (.md) 歸檔清單</div>
          <div class="feat-desc">將試算結果、勾選進度與國內報銷避坑條目匯出為乾淨 .md 文件，方便團隊內部協作分享。</div>
        </div>
      </div>
    </div>
    <div class="brand-foot">完整報銷與跨境指南：<strong>payforgpt.com/tools/invoice-reimbursement-check</strong></div>
  </div>

  <div class="popup-shell">
    <div class="topbar">
      <div class="brand">
        <img src="{icon_uri}" />
        <div>
          <div class="b-title">AI 成本與報銷助手</div>
          <div class="b-sub">純本地零上傳 · PayForGPT 工具</div>
        </div>
      </div>
      <div class="lang"><span>简体</span><span class="active">繁體</span><span>EN</span></div>
    </div>
    <div class="tabs">
      <div class="tab"><span class="tm">回本計算</span><span class="ts">API vs 訂閱</span></div>
      <div class="tab"><span class="tm">報銷與開票</span><span class="ts">普票/3%專票</span></div>
      <div class="tab active"><span class="tm">港澳與核對</span><span class="ts">跨境/避坑</span></div>
    </div>
    <div class="pbody">
      <div class="pcard">
        <div class="phead"><span class="ptitle">港澳台 / 外幣信用卡隱形匯損測算</span></div>
        <div class="seg4"><span class="on">香港 HK</span><span>澳門 MO</span><span>台灣 TW</span><span>外幣卡</span></div>
        <div style="font-size:11px;color:#334155;background:#faf8f4;border:1px solid #e2e8f0;border-radius:8px;padding:6px 8px;">
          多數港卡（HSBC/ZA/Mox）外幣簽帳收取約 1.95% 跨境交易費（CBF/FX），且香港直連 IP 不在 OpenAI 支援名單內。
        </div>
        <div class="cc-grid">
          <div class="cc">
            <span class="cck">實際月扣款（$200 檔）</span>
            <span class="ccv">$203.90</span>
            <span class="ccs">≈ ¥1,478.28 · HK$1,590</span>
          </div>
          <div class="cc warn">
            <span class="cck">全年隱形手續費</span>
            <span class="ccv">$46.80 / 年</span>
            <span class="ccs">額外溢價 +1.95% (≈ ¥339)</span>
          </div>
        </div>
      </div>
      <div class="pcard">
        <div class="phead"><span class="ptitle">港卡 3DS / 地區限制 / 報銷自查清單</span></div>
        <div class="ck">
          <div class="ck-item"><strong>☑ [香港/澳門] 確認網絡出口非 HK / MO</strong>直連易觸發登入阻擋或 Stripe 拒付</div>
          <div class="ck-item"><strong>☑ [香港港卡] HSBC / ZA / Mox 開啟 3DS 推送</strong>確認海外網上簽帳與境外商戶額度</div>
          <div class="ck-item u"><strong>☐ [台灣卡] 留意 1.5% 海外費 + 5% 境外營業稅</strong>確認帳單郵遞區號與銀行預留一致</div>
        </div>
        <div class="btn-grid">
          <div class="pbtn">匯出核對清單 (.md)</div>
          <div class="pbtn sec">複製清單</div>
        </div>
      </div>
    </div>
    <div class="pfoot">
      <div class="flinks"><span>企業採購(3%專票)</span><span>即時價格</span><span>報銷指南</span></div>
      <div class="fnote">獨立第三方工具 · 微信 TokenBuddy · 僅支付寶/對公轉帳</div>
    </div>
  </div>
</div>
</body></html>"""


def promo_tile_html(icon_uri: str) -> str:
    return f"""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><style>
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{
  width: 440px; height: 280px; overflow: hidden;
  font-family: "PingFang SC", "PingFang TC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  background: linear-gradient(135deg, #065f46 0%, #047857 55%, #0f766e 100%);
  color: #ffffff;
  display: flex; flex-direction: column; justify-content: space-between;
  padding: 24px 26px;
  position: relative;
}}
.ring {{
  position: absolute; right: -46px; top: -46px;
  width: 190px; height: 190px; border-radius: 50%;
  border: 22px solid rgba(255,255,255,0.09);
}}
.top {{ display: flex; align-items: center; gap: 12px; position: relative; z-index: 1; }}
.top img {{
  width: 46px; height: 46px; border-radius: 12px;
  background: #ffffff; padding: 3px;
  box-shadow: 0 6px 16px rgba(0,0,0,0.22);
}}
.kicker {{ font-size: 11.5px; font-weight: 700; letter-spacing: 0.04em; color: #d1fae5; text-transform: uppercase; }}
.name {{ font-size: 17px; font-weight: 800; color: #ffffff; margin-top: 2px; }}
.hero {{ position: relative; z-index: 1; }}
.headline {{ font-size: 24px; line-height: 1.28; font-weight: 800; color: #ffffff; }}
.sub {{ font-size: 12.8px; color: #ecfdf5; margin-top: 7px; line-height: 1.45; }}
.tags {{ display: flex; gap: 7px; position: relative; z-index: 1; }}
.tag {{
  background: rgba(255,255,255,0.16); border: 1px solid rgba(255,255,255,0.28);
  color: #ffffff; font-size: 11px; font-weight: 700;
  padding: 4px 10px; border-radius: 999px;
}}
</style></head><body>
  <div class="ring"></div>
  <div class="top">
    <img src="{icon_uri}" />
    <div>
      <div class="kicker">PayForGPT Free Utility</div>
      <div class="name">AI Cost &amp; China VAT Helper</div>
    </div>
  </div>
  <div class="hero">
    <div class="headline">AI 订阅成本与国内报销助手</div>
    <div class="sub">ChatGPT / Claude / Gemini 回本计算 · 3%专票抵扣 · 钉钉/飞书 OA 模板</div>
  </div>
  <div class="tags">
    <span class="tag">简/繁/EN 三语</span>
    <span class="tag">纯本地零上传</span>
    <span class="tag">payforgpt.com</span>
  </div>
</body></html>"""


def large_promo_tile_html(icon_uri: str) -> str:
    return f"""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><style>
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{
  width: 1400px; height: 560px; overflow: hidden;
  font-family: "PingFang SC", "PingFang TC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  background: radial-gradient(circle at 80% 30%, #d1fae5 0%, #faf8f4 48%, #f3efe6 100%);
  color: #0f172a;
}}
.wrap {{
  width: 1400px; height: 560px;
  display: flex; align-items: center; justify-content: space-between;
  padding: 50px 96px;
}}
.left {{ width: 840px; display: flex; flex-direction: column; gap: 18px; }}
.pill {{
  display: inline-flex; align-items: center; gap: 10px; width: fit-content;
  padding: 8px 18px; border-radius: 999px;
  background: #ecfdf5; border: 1px solid #a7f3d0;
  color: #065f46; font-size: 16px; font-weight: 800;
}}
.pill img {{ width: 22px; height: 22px; border-radius: 5px; }}
.title {{ font-size: 46px; line-height: 1.24; font-weight: 800; letter-spacing: -0.02em; color: #0f172a; }}
.title span {{ display: block; color: #047857; white-space: nowrap; }}
.desc {{ font-size: 21px; line-height: 1.55; color: #334155; font-weight: 500; }}
.chips {{ display: flex; gap: 11px; flex-wrap: nowrap; margin-top: 6px; }}
.chip {{
  background: #ffffff; border: 1px solid #e2e8f0; border-radius: 11px;
  padding: 9px 15px; font-size: 14.5px; font-weight: 800; color: #0f172a; white-space: nowrap;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);
}}
.right {{
  width: 264px; height: 356px; border-radius: 26px;
  background: #0f172a; color: #ffffff;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 20px;
  padding: 28px 22px; flex-shrink: 0;
  box-shadow: 0 24px 52px rgba(15, 23, 42, 0.25);
}}
.icon-box {{
  width: 116px; height: 116px; border-radius: 24px; background: #ffffff;
  display: flex; align-items: center; justify-content: center; padding: 12px;
}}
.icon-box img {{ width: 100%; height: 100%; border-radius: 16px; }}
.r-brand {{ text-align: center; font-size: 20px; font-weight: 800; line-height: 1.38; }}
.r-url {{
  background: rgba(4, 120, 87, 0.28); border: 1px solid rgba(110, 231, 183, 0.35);
  border-radius: 999px; padding: 8px 16px; text-align: center;
  font-size: 14px; font-weight: 700; color: #a7f3d0; line-height: 1.35;
}}
</style></head><body>
  <div class="wrap">
    <div class="left">
      <div class="pill"><img src="{icon_uri}" /> PayForGPT · 纯本地零上传</div>
      <div class="title">AI 订阅成本与国内报销助手<span>API 回本 · 普票 / 3% 专票实算</span></div>
      <div class="desc">ChatGPT / Claude / Gemini 套餐对比 · 3% 专票进项抵扣 · 钉钉/飞书/泛微 OA 说明单 · 微信 TokenBuddy</div>
      <div class="chips">
        <span class="chip">API vs 包月临界点</span>
        <span class="chip">1–4 席普票 0 加点</span>
        <span class="chip">5 席起 3% 专票+合同</span>
        <span class="chip">港澳台 3DS 自查</span>
      </div>
    </div>
    <div class="right">
      <div class="icon-box"><img src="{icon_uri}" /></div>
      <div class="r-brand">PayForGPT ·<br/>Chrome &amp; Edge</div>
      <div class="r-url">payforgpt.com/tools/ai-<br/>plan-selector</div>
    </div>
  </div>
</body></html>"""


def render_page(html: str, out_path: Path, width: int, height: int) -> None:
    with tempfile.TemporaryDirectory() as tmp:
        html_file = Path(tmp) / "page.html"
        raw_png = Path(tmp) / "raw.png"
        html_file.write_text(html, encoding="utf-8")
        subprocess.run(
            [
                CHROME,
                "--headless=new",
                "--disable-gpu",
                "--hide-scrollbars",
                "--force-device-scale-factor=1",
                f"--window-size={width},{height}",
                f"--screenshot={raw_png}",
                html_file.as_uri(),
            ],
            check=True,
            capture_output=True,
        )
        img = Image.open(raw_png).convert("RGB")
        if img.size != (width, height):
            img = img.crop((0, 0, width, height))
        img.save(out_path, format="PNG", optimize=True)
        print(f"OK {out_path.name}: {img.size} mode={img.mode} ({out_path.stat().st_size} bytes)")


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    icon_uri = data_uri_png(ROOT / "icons/icon-128.png")
    render_page(screenshot_1_html(icon_uri), OUT_DIR / "screenshot-1-api-vs-sub-1280x800.png", 1280, 800)
    render_page(screenshot_2_html(icon_uri), OUT_DIR / "screenshot-2-vat-oa-reimburse-1280x800.png", 1280, 800)
    render_page(screenshot_3_html(icon_uri), OUT_DIR / "screenshot-3-hk-tw-checklist-1280x800.png", 1280, 800)
    render_page(promo_tile_html(icon_uri), OUT_DIR / "small-promo-tile-440x280.png", 440, 280)
    render_page(large_promo_tile_html(icon_uri), OUT_DIR / "large-promo-tile-1400x560.png", 1400, 560)


if __name__ == "__main__":
    main()
