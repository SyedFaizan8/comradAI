#!/usr/bin/env python3
import sys
import os
import shutil
import urllib.request
import tarfile
import zipfile

# ─── CONFIG ────────────────────────────────────────────────────────────────────

# URLs for the downloads (you can pin to a specific version if you like)
FFMPEG_URLS = {
    'win32': "https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip",       # :contentReference[oaicite:0]{index=0}
    'linux': "https://johnvansickle.com/ffmpeg/builds/ffmpeg-git-amd64-static.tar.xz"  # :contentReference[oaicite:1]{index=1}
}

WHISPER_URLS = {
    'win32': "https://github.com/ggerganov/whisper.cpp/releases/download/v1.7.6/whisper.cpp-win.zip",
    'linux': "https://github.com/ggerganov/whisper.cpp/releases/download/v1.7.6/whisper.cpp-linux.tar.gz"
}

MODEL_URL = "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/models/ggml-tiny.en.bin"  # :contentReference[oaicite:2]{index=2}

# where to place them (relative to your project root)
BASE = os.path.abspath(os.path.dirname(__file__))
FFMPEG_OUT = os.path.join(BASE, "src", "resources", "ffmpeg", "windows" if sys.platform == "win32" else "linux")
WHISPER_OUT = os.path.join(BASE, "src", "resources", "whisper", "windows" if sys.platform == "win32" else "linux")
MODEL_OUT  = os.path.join(BASE, "src", "resources", "whisper", "model")

# ─── UTILS ─────────────────────────────────────────────────────────────────────

def download(url, dest):
    print(f"Downloading {url} → {dest} ...")
    urllib.request.urlretrieve(url, dest)

def extract_archive(archive_path, dest_dir):
    print(f"Extracting {archive_path} → {dest_dir} ...")
    if archive_path.endswith(('.zip', '.ZIP')):
        with zipfile.ZipFile(archive_path, 'r') as z:
            z.extractall(dest_dir)
    elif archive_path.endswith(('.tar.xz', '.tar.gz', '.tgz')):
        with tarfile.open(archive_path, 'r:*') as t:
            t.extractall(dest_dir)
    else:
        raise RuntimeError("Unsupported archive format: " + archive_path)

def ensure_empty_dir(path):
    if os.path.isdir(path):
        shutil.rmtree(path)
    os.makedirs(path, exist_ok=True)

# ─── MAIN ──────────────────────────────────────────────────────────────────────

def main():
    platform = sys.platform
    key = 'win32' if platform == 'win32' else 'linux'

    # 1) FFmpeg
    ff_url = FFMPEG_URLS[key]
    ff_archive = os.path.join(BASE, os.path.basename(ff_url))
    ensure_empty_dir(FFMPEG_OUT)
    download(ff_url, ff_archive)
    extract_archive(ff_archive, FFMPEG_OUT)
    os.remove(ff_archive)

    # 2) whisper.cpp
    wh_url = WHISPER_URLS[key]
    wh_archive = os.path.join(BASE, os.path.basename(wh_url))
    ensure_empty_dir(WHISPER_OUT)
    download(wh_url, wh_archive)
    extract_archive(wh_archive, WHISPER_OUT)
    os.remove(wh_archive)

    # 3) ggml-tiny.en.bin model
    ensure_empty_dir(MODEL_OUT)
    model_path = os.path.join(MODEL_OUT, "ggml-tiny.en.bin")
    download(MODEL_URL, model_path)

    print("All done! Binaries and model are in src/resources/...")

if __name__ == "__main__":
    main()
