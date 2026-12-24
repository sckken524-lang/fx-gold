import urllib.request
import json
import os
import datetime

TG_TOKEN = os.environ.get("TG_TOKEN", "")
TG_CHAT = "8144240563"

def send_telegram(msg):
    if not TG_TOKEN:
        print("缺少 TG_TOKEN")
        return
    url = f"https://api.telegram.org/bot{TG_TOKEN}/sendMessage"
    data = json.dumps({"chat_id": TG_CHAT, "text": msg}).encode('utf-8')
    req = urllib.request.Request(url, data=data, headers={'Content-Type': 'application/json'})
    try:
        urllib.request.urlopen(req, timeout=10)
        print("Telegram 发送成功")
    except Exception as e:
        print("发送失败:", e)

def get_rates():
    url = "https://open.er-api.com/v6/latest/USD"
    try:
        with urllib.request.urlopen(url, timeout=10) as r:
            data = json.loads(r.read().decode())
            return data.get("rates", {})
    except Exception as e:
        print("汇率失败:", e)
        return {}

def get_gold():
    url = "https://api.gold-api.com/price/XAU"
    try:
        with urllib.request.urlopen(url, timeout=10) as r:
            data = json.loads(r.read().decode())
            return data.get("price")
    except Exception as e:
        print("黄金失败:", e)
        return None

def analyze():
    rates = get_rates()
    gold = get_gold()
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
    lines = [f"📊 24h监控播报 {now}"]

    if rates:
        eur = 1 / rates.get("EUR", 1)
        jpy = rates.get("JPY", 0)
        gbp = 1 / rates.get("GBP", 1)
        aud = 1 / rates.get("AUD", 1)
        cnh = rates.get("CNH", 0)
        lines.append(f"EUR/USD: {eur:.4f}")
        lines.append(f"USD/JPY: {jpy:.2f}")
        lines.append(f"GBP/USD: {gbp:.4f}")
        lines.append(f"AUD/USD: {aud:.4f}")
        lines.append(f"USD/CNH: {cnh:.4f}")

    if gold:
        lines.append(f"XAU/USD: ${gold:.2f}")

    if rates:
        eur = 1 / rates.get("EUR", 1)
        if eur > 1.0850:
            lines.append("⚠️ EUR/USD 偏高，关注回调风险")
        elif eur < 1.0650:
            lines.append("⚠️ EUR/USD 偏低，关注反弹机会")

    send_telegram("\n".join(lines))

if __name__ == "__main__":
    analyze()
