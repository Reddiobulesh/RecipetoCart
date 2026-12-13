import urllib.request
import os

video_path = r"C:\Users\reddi\recipe-to-cart\client\public\videos\lights-shine-13306.webm"
url = "https://upload.wikimedia.org/wikipedia/commons/e/ec/Catadioptric_lens_bokeh_etc_-_2018_12_08.webm"

headers = {
    "User-Agent": "RecipeToCartBot/1.0 (https://example.com; contact@recipetocart.com)"
}

try:
    print(f"Downloading from: {url}")
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=30) as resp, open(video_path, "wb") as f:
        f.write(resp.read())
    print(f"Successfully saved to {video_path}, size: {os.path.getsize(video_path)} bytes")
except Exception as e:
    print(f"Failed: {e}")
