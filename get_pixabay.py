import urllib.request
import re
import json

url = "https://pixabay.com/videos/lights-shine-multicoloured-coloured-13306/"
req = urllib.request.Request(
    url,
    headers={
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
    }
)

try:
    with urllib.request.urlopen(req) as resp:
        html = resp.read().decode("utf-8", errors="ignore")
        print("HTML length:", len(html))
        mp4s = re.findall(r'https://[^\s"\'<>]+\.mp4[^\s"\'<>]*', html)
        print("Found MP4s:", set(mp4s))
except Exception as e:
    print("Fetch error:", e)
