# Tiny Tab Reminder

A modern Chrome extension for setting temporary reminders on browser tabs with native notifications.

---

📸 Preview
<div align="center">
  <img src="/public/imageLight.png" alt="Light Mode" width="45%" />
  <img src="/public/imageDark.png" alt="Dark Mode" width="45%" />
</div>

---

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Build the extension
npm run build
```

**Load in Chrome:**
1. Open `chrome://extensions/`
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked**
4. Select the `dist/` folder

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| ⏰ Flexible Timing | Set reminders from 0.5 minutes to 1 year |
| 🔔 Notifications | Chrome native notification system |
| 🌓 Dark Mode | Auto-detects system preference |
| ⚡ Live Updates | Real-time countdown timers |
| 🎯 Multi-Reminder | Manage multiple reminders at once |
| 🗑️ Easy Cancel | Remove reminders with one click |

---

## 📖 Usage

1. **Click** the extension icon in your toolbar
2. **Enter** your reminder message
3. **Set** time in minutes (decimals supported: `1.5`, `2.3`)
4. **Click** "Set Reminder"
5. **Receive** notification when time's up

---

## 🛠️ Tech Stack

- **Frontend:** React 18 + TypeScript
- **Styling:** Tailwind CSS
- **Build:** Vite
- **Platform:** Chrome Manifest V3

---

## 💻 Development

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run lint` | Run code linter |

---

## 🌐 Browser Support

- ✅ Chrome 88+
- ✅ Edge 88+
- ✅ Brave
- ✅ Opera (Chromium-based)

---

## 🔐 Permissions

| Permission | Purpose |
|------------|---------|
| `alarms` | Schedule reminders |
| `notifications` | Display alerts |
| `storage` | Save reminder data |
| `tabs` | Access tab information |

---

## 📁 Project Structure

```
tiny-tab-reminder/
├── src/
│   ├── App.tsx          # Main React component
│   ├── main.tsx         # React entry point
│   └── index.css        # Global styles
├── public/
│   ├── manifest.json    # Extension configuration
│   ├── background.js    # Service worker
│   └── icon.png         # Extension icon (128x128)
└── dist/                # Build output (created by npm run build)
```

---

## 🔧 Troubleshooting

### Extension won't load?
- Ensure you selected the **`dist/`** folder, not project root
- Rebuild: `npm run build`

### No notifications appearing?
- Check Chrome settings: `chrome://settings/content/notifications`
- Verify notification permissions are granted

### Build errors?
```bash
# Clean reinstall
rm -rf node_modules dist
npm install
npm run build
```

---

## 📄 License

MIT License - Free to use and modify

---

**Made with ❤️
