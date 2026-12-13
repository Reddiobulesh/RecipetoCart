import urllib.request
import os

video_path = r"C:\Users\reddi\recipe-to-cart\client\public\videos\lights-shine-13306.mp4"
urls = [
    "https://assets.mixkit.co/videos/preview/mixkit-abstract-multicolored-bokeh-lights-background-40748-large.mp4",
    "https://assets.mixkit.co/videos/preview/mixkit-multicolored-lights-in-the-dark-42466-large.mp4",
]

headers = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
}

for url in urls:
    try:
        print(f"Downloading from: {url}")
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=20) as resp, open(video_path, "wb") as f:
            f.write(resp.read())
        print(f"Successfully saved to {video_path}, size: {os.path.getsize(video_path)} bytes")
        break
    except Exception as e:
        print(f"Failed {url}: {e}")
