import urllib.request
import urllib.parse
import json
import os
import datetime
import xml.etree.ElementTree as ET

TG_TOKEN = os.environ.get("TG_TOKEN", "").strip().replace("\n", "").replace("\r", "").replace(" ", "")
TG_CHAT = "8144240563"
GEMINI_KEY = os.environ.get("GEMINI_API_KEY", "").strip()

def send_telegram(msg):
    if not TG_TOKEN:
        print("缺少 TG_TOKEN")
        return
    url = f"https://api.telegram.org/bot{TG_TOKEN}/sendMessage"
    data = json.dumps({"chat_id": TG_CHAT, "text": msg}).encode('utf-8')
    req = urllib.request.Request(url, data=data, headers={'Content-Type': 'application/json'})
    try:
        urllib.request.urlopen(req, timeout=15)
        print("Telegram 发送成功")
    except Exception as e:
        print("发送失败:", e)

def fetch_json(url):
    try:
        req = urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=12) as r:
            return json.loads(r.read().decode())
    except Exception as e:
        print("接口失败:", url, e)
        return None

def get_forex():
    data = fetch_json("https://open.er-api.com/v6/latest/USD")
    if not data or "rates" not in data: return {}
    r = data["rates"]
    return {
        "EUR/USD": 1 / r.get("EUR", 1),
        "USD/JPY": r.get("JPY", 0),
        "GBP/USD": 1 / r.get("GBP", 1),
        "AUD/USD": 1 / r.get("AUD", 1),
        "USD/CNH": r.get("CNH", 0)
    }

def get_gold():
    data = fetch_json("https://api.gold-api.com/price/XAU")
    return data.get("price") if data else None

def get_btc():
    data = fetch_json("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_change=true")
    if data and "bitcoin" in data:
        return data["bitcoin"].get("usd"), data["bitcoin"].get("usd_24h_change", 0)
    return None, 0

def get_stock_index(symbol):
    url = f"https://query1.finance.yahoo.com/v8/finance/chart/{urllib.parse.quote(symbol)}?range=1d&interval=1d"
    data = fetch_json(url)
    if data and "chart" in data and data["chart"].get("result"):
        meta = data["chart"]["result"][0]["meta"]
        return meta.get("regularMarketPrice"), meta.get("regularMarketChangePercent", 0)
    return None, 0

def get_news():
    try:
        url = "https://feeds.finance.yahoo.com/rss/2.0/headline?s=^GSPC,GC=F,BTC-USD,EURUSD=X&region=US&lang=en-US"
        req = urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=12) as r:
            xml_data = r.read()
        root = ET.fromstring(xml_data)
        items = root.findall(".//item")[:3]
        return [item.find("title").text for item in items]
    except Exception as e:
        print("新闻抓取失败:", e)
        return []

def gemini_analyze(summary_text):
    if not GEMINI_KEY:
        return "（未配置 GEMINI_API_KEY，跳过 AI 分析）"
    try:
        print("Gemini Key 长度:", len(GEMINI_KEY))
        # 最稳的自动指向最新 Flash 的模型名
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key={GEMINI_KEY}"
        prompt = f"""你是一个专业金融分析师。请根据下面的实时市场数据，用中文简洁分析：
1. 今天主要资产为什么涨/跌？原因是什么？
2. 重点影响是什么？风险在哪？
3. 一句话操作建议（仅供参考）。

数据：
{summary_text}

请控制在 200 字以内，分3点回答。"""
        payload = json.dumps({
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"temperature": 0.4, "maxOutputTokens": 500}
        }).encode('utf-8')
        req = urllib.request.Request(url, data=payload, headers={'Content-Type':'application/json'})
        with urllib.request.urlopen(req, timeout=20) as r:
            res = json.loads(r.read().decode())
            print("Gemini 原始返回:", str(res)[:300])  # 只打印前300字符，避免日志太长
            return res['candidates'][0]['content']['parts'][0]['text']
    except urllib.error.HTTPError as he:
        print("Gemini HTTP错误:", he.code, he.read().decode()[:300])
        return f"（AI 分析暂不可用，HTTP {he.code}）"
    except Exception as e:
        print("Gemini 失败:", e)
        return "（AI 分析暂不可用，稍后重试）"

def main():
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
    lines = [f"📊 5分钟全能监控 | {now}", "──────────"]

    fx = get_forex()
    if fx:
        lines.append("💱 全球外汇")
        for k in ["EUR/USD", "USD/JPY", "GBP/USD", "AUD/USD", "USD/CNH"]:
            v = fx.get(k)
            if v:
                fmt = ".2f" if "JPY" in k else ".4f"
                lines.append(f"{k}: {v:{fmt}}")
    else:
        lines.append("⚠️ 外汇数据暂不可用")

    lines.append("──────────")
    gold = get_gold()
    if gold:
        lines.append(f"🥇 XAU/USD: ${gold:.2f}")
    else:
        lines.append("⚠️ 黄金数据暂不可用")

    lines.append("──────────")
    btc, chg = get_btc()
    if btc:
        sign = "+" if chg and chg >= 0 else ""
        lines.append(f"₿ BTC: ${btc:,.0f} ({sign}{chg:.2f}%)")
    else:
        lines.append("⚠️ 比特币数据暂不可用")

    lines.append("──────────")
    indices = [("道琼斯","^DJI"),("纳斯达克","^IXIC"),("标普500","^GSPC"),("罗素2000","^RUT")]
    lines.append("🇺🇸 美股4大指数")
    idx_summary = []
    for name, sym in indices:
        price, pct = get_stock_index(sym)
        if price:
            sign = "+" if pct and pct >= 0 else ""
            lines.append(f"{name}: {price:,.0f} ({sign}{pct:.2f}%)")
            idx_summary.append(f"{name} {pct:.2f}%")
        else:
            lines.append(f"{name}: 数据暂不可用")

    lines.append("──────────")
    news = get_news()
    if news:
        lines.append("📰 财经快讯")
        for t in news:
            lines.append(f"• {t[:60]}...")

    ai_data = f"""
外汇: {json.dumps(fx, ensure_ascii=False)}
黄金: {gold}
比特币: {btc} ({chg:.2f}%)
美股指数: {', '.join(idx_summary)}
新闻: {news}
"""
    lines.append("──────────")
    lines.append("🤖 AI 分析涨跌原因：")
    lines.append(gemini_analyze(ai_data))
    lines.append("──────────")
    lines.append("⚠️ 仅供参考，不构成投资建议")

    send_telegram("\n".join(lines))

if __name__ == "__main__":
    main()
