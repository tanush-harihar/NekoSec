# 🐾 NekoSec

A professional security toolkit with a tasteful cat-themed interface. Built on React + FastAPI, packaged as an optional Tauri desktop app.

---

## Tools

| Category | Tool |
|---|---|
| Network | Port Scanner, WHOIS Lookup, DNS Lookup, Subdomain Enumeration |
| Web | Security Header Analyzer, SSL Certificate Checker, URL Reputation |
| Crypto | Password Strength Checker, Hash Generator (MD5/SHA1/SHA256/SHA512), Hash Cracker |
| Output | Report Generator (HTML/PDF export) |

---

## Prerequisites

Install these once before anything else:

- **Python 3.9+** → [python.org/downloads](https://www.python.org/downloads/)
- **Node.js 18+** (includes npm) → [nodejs.org](https://nodejs.org/)

---

## Quickstart (recommended)

**Windows** — double-click or run in a terminal:
```
launch_toolkit.bat
```

**Mac/Linux**:
```bash
chmod +x run.sh && ./run.sh
```

Both scripts install all dependencies on first run, start the FastAPI backend, start the Vite dev server, and open your browser to `http://localhost:5173`. Press Ctrl+C (or close both windows on Windows) to stop.

---

## First-time install

If you want NekoSec installed permanently with a Desktop shortcut:

**Windows:**
```
install.bat
```

**Mac/Linux:**
```bash
chmod +x install.sh && ./install.sh
```

This copies the project to `~/CyberSecToolkit`, pre-installs all dependencies, creates a Desktop shortcut (macOS) or shell alias `cybersec` (Linux/macOS), and adds a Start Menu entry (Windows).

---

## Manual setup

If you'd rather do it yourself:

**1. Backend**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
python main.py
```
Backend runs at `http://127.0.0.1:8000`.

**2. Frontend**
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

---

## Desktop app (Tauri)

Requires [Rust](https://rustup.rs/).

```bash
cd frontend           # src-tauri lives inside here
npm install
npm run tauri dev     # dev mode with native window
npm run tauri build   # produces installer in frontend/src-tauri/target/release/bundle/
```

Note: the FastAPI backend still needs to run separately — start it before launching the desktop app.

---

## Project structure

```
nekosec/
├── backend/                    # FastAPI — all scanning, lookup, crypto logic
│   ├── main.py
│   └── requirements.txt
├── frontend/                   # React + Tailwind UI
│   ├── src/
│   │   ├── App.jsx             # Sidebar layout, navigation
│   │   ├── api.js              # All API calls (do not change URLs here without updating backend)
│   │   └── components/         # One file per tool, 11 total
│   └── src-tauri/              # Tauri desktop wrapper
├── launch_toolkit.bat          # Windows: start backend + frontend
├── run.sh                      # Mac/Linux: start backend + frontend
├── install.bat                 # Windows: install + create shortcuts
└── install.sh                  # Mac/Linux: install + create alias
```

---

## Extension points

- **URL Reputation**: currently heuristic. Get a free VirusTotal API key and wire it into `backend/main.py` for real threat intelligence.
- **Subdomain Enum**: replace the built-in wordlist with [SecLists](https://github.com/danielmiessler/SecLists) for production-grade enumeration.
- **Hash Cracker**: dictionary-only by design. For rule-based attacks, pipe output to hashcat.
- **Report Generator**: exports clean HTML. Add `weasyprint` to the backend for server-side PDF generation.

---

## Legal

Only scan systems you own or have explicit written permission to test.
Port scanning and subdomain enumeration against systems you don't control may violate computer misuse laws in your jurisdiction.

---

*NekoSec — security tools that purr* 🐾
