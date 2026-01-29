# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

TTYD is a command-line tool for sharing terminal sessions over the web via HTTP/WebSocket. It consists of a C backend server and a TypeScript/Preact frontend.

## Build Commands

### Frontend (html/)

```bash
cd html
yarn install
yarn run build          # Production build (generates src/html.h)
yarn run start          # Dev server on port 9000 (proxies to backend on 7681)
yarn run check          # TypeScript + ESLint checking
yarn run fix            # Auto-fix linting issues
```

### Backend (C)

```bash
# Install dependencies (Ubuntu/Debian)
sudo apt-get install build-essential cmake libjson-c-dev libwebsockets-dev zlib1g-dev libssl-dev

# Build
mkdir build && cd build
cmake ..
make

# Cross-compilation (targets: i686, x86_64, arm, armhf, aarch64, mips, win32, etc.)
env BUILD_TARGET=x86_64 ./scripts/cross-build.sh
```

### Running

```bash
./build/ttyd bash       # Run ttyd serving bash
# Access at http://localhost:7681
```

## Architecture

```
Browser (Preact + xterm.js)
        │ HTTP/WebSocket
        ▼
    TTYD Server (C)
        │
   libwebsockets ─── HTTP (html.h embedded UI)
        │
   protocol.c ─── WebSocket messages (INPUT, OUTPUT, RESIZE, etc.)
        │
     pty.c ─── PTY management (libuv)
        │
  Child Process (bash, etc.)
```

### Key Source Files

**Backend (src/):**
- `server.c` - Main server logic, configuration, session management
- `protocol.c` - WebSocket protocol handling (message types: INPUT='0', OUTPUT='0', RESIZE='1', etc.)
- `http.c` - HTTP requests, serves embedded HTML, `/token` endpoint
- `pty.c` - Cross-platform PTY management (Unix PTY, Windows ConPty)
- `html.h` - Auto-generated: gzipped embedded frontend (do not edit manually)

**Frontend (html/src/):**
- `index.tsx` - Entry point
- `components/app.tsx` - Root Preact component
- `components/terminal/index.tsx` - Terminal component with xterm.js integration
- `components/terminal/xterm/` - xterm.js addons (WebGL, ZMODEM, Trzsz, Sixel)

### Build Pipeline

Frontend build generates the embedded UI:
1. TypeScript → JavaScript (ts-loader)
2. Webpack bundling with SCSS
3. Gulp inline-source embeds all assets
4. Gzip compression
5. Output: `src/html.h` (C header with embedded HTML)

## WebSocket Protocol

Client → Server:
- `0` + data: INPUT (keyboard input)
- `1` + JSON: RESIZE_TERMINAL
- `2`: PAUSE
- `3`: RESUME
- `{` + JSON: JSON_DATA

Server → Client:
- `0` + data: OUTPUT (terminal output)
- `1` + title: SET_WINDOW_TITLE
- `2` + JSON: SET_PREFERENCES

## Dependencies

- **libuv** >= 1.40 - Event loop
- **libwebsockets** >= 3.2 (with LWS_WITH_LIBUV=ON)
- **json-c** - JSON parsing
- **zlib** - Compression
- **OpenSSL** or **Mbed TLS** (optional) - SSL/TLS

## Development Workflow

**Frontend development with hot reload:**
1. Terminal 1: `./build/ttyd bash` (backend on port 7681)
2. Terminal 2: `cd html && yarn start` (dev server on port 9000, proxies to 7681)
3. Open http://localhost:9000
