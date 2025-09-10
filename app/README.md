<p align="center">
  <img src="desktop.png" alt="Project Logo" width="300"/>
</p>

# 🎬 Helping Nature

> A sleek, Electron-based app for invisible screen capture, AI-powered assistance, and intelligent typing—powered by FFmpeg, Whisper, and the Gemini API.

---

## <div align="center"> <a href="https://www.typescriptlang.org/"> <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white&style=for-the-badge"> </a> <a href="https://www.electronjs.org/"> <img alt="Electron" src="https://img.shields.io/badge/Electron-2C2E3B?logo=electron&logoColor=white&style=for-the-badge"> </a> <a href="https://reactjs.org/"> <img alt="React" src="https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB&style=for-the-badge"> </a> <a href="https://ffmpeg.org/"> <img alt="FFmpeg" src="https://img.shields.io/badge/FFmpeg-007808?logo=ffmpeg&logoColor=white&style=for-the-badge"> </a> <a href="https://github.com/ggml-org/whisper.cpp"> <img alt="Whisper" src="https://img.shields.io/badge/Whisper-262626?logo=openai&logoColor=white&style=for-the-badge"> </a> <a href="https://deepmind.google/technologies/gemini/"> <img alt="Gemini API" src="https://img.shields.io/badge/Gemini%20API-4285F4?logo=google&logoColor=white&style=for-the-badge"> </a> <a href="https://opensource.org/licenses/MIT"> <img alt="License: MIT" src="https://img.shields.io/badge/License-Custom%20MIT-green?style=for-the-badge"> </a> </div>

## ✨ Features

| 🚀 Core             | 🤖 AI & OCR                      | 🔒 Privacy                   |
| ------------------- | -------------------------------- | ---------------------------- |
| Invisible Overlay   | Whisper OCR (`ggml-tiny.en.bin`) | Window hidden in screenshots |
| Screen Capture      | Gemini API–powered chat          | Only appears for dialogs     |
| System Audio Only\* | Resume-aware assistance          | No headphone/mic leakage     |
| In-built Typer      | One-time API key setup           | Secure local key storage     |

---

## 🛠️ Prerequisites

- **Node.js** ≥ v16
- **Python** ≥ v3.8
- **Git**
- **Windows Users:**
  To record **system audio**, you must install `virtual-audio-capturer-setup.exe` (included in the ZIP file).

---

## ⚠️ NOTE

- The app uses half of your screen, even if it’s invisible. So clicks may not work there.

- If you really want to click behind it, you can drag the window out of the way, or hide/show the screen by clicking the Hide button or using the shortcut Ctrl + Alt + Shift + H.

## ⚡ Installation & Setup

1. **Clone the repo**

   ```bash
   git clone https://github.com/SyedFaizan8/helping-nature.git
   cd helping-nature
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Install Binaries**
   ```bash
   python setup.py install
   ```
   - On **Windows** →
     - FFmpeg → `src/resources/ffmpeg/windows`
     - Whisper → `src/resources/whisper/windows`
   - On **Linux** →
     - FFmpeg → `src/resources/ffmpeg/linux`
     - Whisper → `src/resources/whisper/linux`
   - On Both **Linux** and **Windows**
     - Whisper model -> `src/resources/whisper/model`

---

## 🚀 Quick Start

1. **Launch**

   ```bash
   npm run dev
   ```

2. **First-Time Setup** _(This prompt appears only at the start.)_

   - **API Key** prompt → enter your Gemini key.
   - Click **“Upload Resume”** → file-dialog triggers → upload resume.
   - Or Click **"Skip"** → to skip Upload Resume.

3. **Capture & Record**

   - Click **"Screenshot"** → Takes Screenshots of your screen.
   - Click **"Answer"** → Starts generating a response.
   - Click **"Start Listening"** → records system audio (not microphone).
   - Click **"Stop Listening and Answer"** → stops recording and begins answering.

4. **Intelligent Typing**
   - press **Type** in response → text is typed at cursor.

---

## 📝 Behavior & Limitations

- **Window Visibility**
  Only visible during:

  1. Window is focused only when entering **"APIKEY"** _(its still hidden)_.
  2. Resume upload
  3. File/dialog triggers

- **Audio Source**
  Captures **system** output only.
  microphone inputs are **not** recorded.

---

## 🤝 Contributing

1. Fork ➡️ `git checkout -b feature/your-feature`
2. Commit ➡️ `git commit -m "Add awesome feature"`
3. Push ➡️ `git push origin feature/your-feature`
4. Open a PR & celebrate! 🎉

Please read our [Code of Conduct](CODE_OF_CONDUCT.md).

---

## 📄 License

Released under the **MIT License**. See [LICENSE](LICENSE) for details.

---

> Crafted with 💙 by **Syed Faizan** — enjoy unobtrusive screen capture & AI magic!
