"""공유용 그림(og/*.png)을 크롬 머리 없는 모드로 찍는다.  node build.mjs && python tools/og.py && node build.mjs"""
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHROME = next((c for c in (shutil.which("chrome"), shutil.which("google-chrome"), r"C:\Program Files\Google\Chrome\Application\chrome.exe",
                           "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome") if c and Path(c).exists()), None)


def shot(page):
    out = ROOT / "og" / f"{page.stem}.png"
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
        subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--user-data-dir={profile}", "--window-size=1200,630",
                        "--virtual-time-budget=8000", f"--screenshot={out}", page.as_uri()], check=True, capture_output=True, timeout=60)
    return out.exists()


if __name__ == "__main__":
    if not CHROME:
        sys.exit("크롬을 찾지 못했습니다")
    pages = sorted((ROOT / "cache" / "og").glob("*.html"))
    with ThreadPoolExecutor(4) as pool:
        print(sum(pool.map(shot, pages)), "/", len(pages))
