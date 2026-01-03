# 🚀 Dockline – Modern Local Development Environment

**Dockline** is a sleek, lightweight, and developer-first local development environment, built to replace bloated stacks like XAMPP and Laragon. Whether you're working on PHP, Node.js, MySQL, Redis, or static apps — Dockline gives you full control in one powerful desktop tool.

> Designed for speed. Built for beauty. Powered by real developers.

---

## 🔥 Why Dockline?

Dockline was created to solve real problems modern devs face every day:

* Tired of cluttered, outdated dev environments?
* Want better control without diving into config files?
* Looking for a stunning UI that makes local development feel modern and joyful?

**Dockline is your answer.**

---

## ⚙️ Features

### 🧠 Smart Service Control

Manage services like Apache, MySQL, Redis, Node.js, PHP, and more — all with a simple, elegant UI.

### 🌙 Glass UI with Dark Mode

Enjoy a clean, futuristic interface with a smooth dark gradient, glass blur effects, and polished animations.

### 📈 Live System Stats

Track your CPU, RAM, and disk usage in real-time while you build.

### 🔄 One-click Auto Update

Dockline checks for updates and handles installation in the background. No clunky downloads or zip files.

### 🔁 Switch Between PHP Versions

Run legacy projects and modern stacks easily — with just a click.

### 📦 Zip-Free Installer

No bloated installation files. Dockline installs like a native app with minimal setup.

---

## 🚀 Fast & Lightweight

* Launches instantly, even on low-spec machines
* Uses only essential resources when idle
* Clean service orchestration – no Windows services required

---

## ✨ What Makes Dockline Better?

Unlike XAMPP and Laragon, Dockline offers:

* ✅ Modern UI/UX that doesn't feel like 2005
* ✅ No need to install additional tools like HeidiSQL manually — full toolkit integration is on the way
* ✅ Better customization for developers who want full control over their environment
* ✅ Designed to evolve: modules, theming, and external tooling support are in the roadmap

---

## 📥 Installation

### Prerequisites

- Node.js 18+ and npm
- Windows 10/11
- Administrator privileges (for some features)

### Development Setup

```bash
# Clone the repository
git clone https://github.com/yourusername/dockline.git
cd dockline

# Install dependencies
npm install

# Run in development mode
npm run dev

# Build for production
npm run build

# Build Windows installer
npm run build:win
```

---

## 📄 Project Structure

```
dockline/
├── src/
│   ├── main/              # Electron main process
│   │   ├── main.js        # Main entry point
│   │   ├── preload.js     # Preload script
│   │   └── services/      # Service management modules
│   └── renderer/          # UI (renderer process)
│       ├── index.html     # Main HTML
│       ├── styles/        # CSS files
│       └── js/            # JavaScript modules
├── assets/                # Icons and resources
└── package.json
```

---

## 🛠️ Development

### Running in Development

```bash
npm run dev
```

This will:
- Start Electron in development mode
- Open DevTools automatically
- Enable hot reload (if configured)

### Building

```bash
# Build for current platform
npm run build

# Build Windows installer
npm run build:win
```

---

## 📄 Roadmap

* [x] PHP Multi-version Switcher
* [x] Resource monitor built-in
* [ ] Plugin system (Coming Soon)
* [ ] Built-in HeidiSQL or Adminer
* [x] Apache
* [ ] Nginx
* [x] Node.js
* [ ] Built-in Website Builder
* [ ] Cron Job Manager
* [ ] Terminal Integration

---

## 🧑‍💻 Built for Developers

> "I built Dockline because I was tired of bloated dev tools that looked outdated and felt slow. Dockline is my vision for a better, modern dev experience — simple, fast, beautiful and free."

---

## 🙌 Contribute

Have ideas? Found bugs? Want to help shape Dockline?

* Fork the repo
* Submit pull requests
* Open issues
* Or just star the project to show love ❤️

---

## 📌 License

Dockline is proprietary software. All rights reserved.
See LICENSE for details.

---

## 🔗 Stay Connected

* GitHub: [@yourusername](https://github.com/yourusername)
* Website: [dockline.dev](https://dockline.dev)

---

> Let's build something better, together. Dockline is just getting started.



