import { app, BrowserWindow, screen, globalShortcut, clipboard } from 'electron';
import { getPreloadPath, getUIPath } from './pathResolver.js';
import { ipcMainOn, ipcWebContentsSend, isDev, moveWindow } from './utils.js';
import { screenShot } from './tools/screenShot.js';
import {
  clearChatHistory,
  clearScreenshots,
  getLatestModelMessage,
  resetTranscription,
  screenShots,
  transcriptionData
} from './AI/chatHistory.js';
import { AIOutput } from './AI/AIOutput.js';
import { uploadResume } from './AI/resumeHandler.js';
import { getApi } from './tools/AiApi.js';
import { whisperStream } from './tools/whisperStream.js';

app.on('ready', async () => {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  const mainWindow = new BrowserWindow({
    webPreferences: {
      preload: getPreloadPath(),
      contextIsolation: true,
      devTools: false,
      nodeIntegration: false
    },
    frame: false,
    x: 0,
    y: 0,
    width: Math.floor(width / 2),
    height: height,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    show: false,
    resizable: false,
    hasShadow: false,
    focusable: false,
    autoHideMenuBar: true,
  })

  // Ensure visible in all workspaces and on top
  mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  mainWindow.setAlwaysOnTop(true, "screen-saver");
  mainWindow.setContentProtection(true); // Prevent window from being captured in screenshots or screen recordings (macOS & Windows)
  mainWindow.setIgnoreMouseEvents(true, { forward: true });   // ⬅️ allow passthrough clicks
  mainWindow.setMenuBarVisibility(false);

  if (isDev()) mainWindow.loadURL('http://localhost:5123');
  else mainWindow.loadFile(getUIPath());

  mainWindow.showInactive();
  if (mainWindow) await whisperStream(mainWindow);

  //shortcut keys starts from here

  globalShortcut.register('CommandOrControl+Shift+H', () => { //shortcut to hide screen
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      else mainWindow.minimize();
    }
  });

  globalShortcut.register('CommandOrControl+Shift+S', () => { //shortcut to screenshot
    if (mainWindow) screenShot(mainWindow)
  });

  globalShortcut.register('CommandOrControl+Shift+Q', () => { //shortcut to exit
    if (mainWindow) app.quit();
  });

  globalShortcut.register('CommandOrControl+Shift+L', () => { //shortcut to clear chat history
    if (mainWindow) {
      clearChatHistory()
      resetTranscription()
      ipcWebContentsSend('onClear', mainWindow.webContents, 'clearChat');
    }
  });

  globalShortcut.register('CommandOrControl+Shift+Enter', async () => { //shortcut to answer
    if (mainWindow) {
      ipcWebContentsSend('onMessage', mainWindow.webContents, 'Processing');
      const voiceText = transcriptionData();
      if (screenShots !== null || voiceText.trim().length > 0) {
        AIOutput({ window: mainWindow, voiceText: transcriptionData(), images: screenShots })
      }
      clearScreenshots();
      resetTranscription();
      ipcWebContentsSend('onClear', mainWindow.webContents, 'clearScreenshot');
    }
  });

  globalShortcut.register('CommandOrControl+Shift+X', () => { //shortcut to clear screenshots
    if (mainWindow) {
      clearScreenshots();
      ipcWebContentsSend('onClear', mainWindow.webContents, 'clearScreenshot');
    }
  });

  globalShortcut.register("CommandOrControl+Shift+T", () => { //to clear Transcription
    ipcWebContentsSend('onClear', mainWindow.webContents, 'clearTranscription');
    resetTranscription()
  });

  globalShortcut.register("CommandOrControl+Shift+C", () => {
    ipcWebContentsSend('onMessage', mainWindow.webContents, 'copied');
    clipboard.writeText(getLatestModelMessage())
  }); //to copy


  globalShortcut.register('CommandOrControl+Shift+Left', () => moveWindow(mainWindow, -20)); //shortcut to move window left side.
  globalShortcut.register('CommandOrControl+Shift+Right', () => moveWindow(mainWindow, 20)); //shortcut to move window right side.

  globalShortcut.register("CommandOrControl+Shift+Up", () => ipcWebContentsSend('onClear', mainWindow.webContents, "up")); //scroll to up for only answer div
  globalShortcut.register("CommandOrControl+Shift+Down", () => ipcWebContentsSend('onClear', mainWindow.webContents, "down")); //scroll to down for only answer div
  globalShortcut.register("CommandOrControl+Shift+Home", () => ipcWebContentsSend('onClear', mainWindow.webContents, "top")); //scroll to top for only answer div

  // main funcitons starts from here

  ipcMainOn('uplaodResume', () => uploadResume(mainWindow)) // resume Upload

});

app.on("will-quit", () => {
  globalShortcut.unregisterAll();
});

// | Method                 | Where to use     | Purpose                                                                |
// | ---------------------- | ---------------- | ---------------------------------------------------------------------- |
// | `ipcMain.handle()`     | **Main Process** | Listens for `.invoke()` from renderer — for async **request/response** |
// | `ipcRenderer.invoke()` | **Renderer**     | Sends async request to main and awaits a response                      |
// | `ipcMain.on()`         | **Main Process** | Listens for `.send()` from renderer — for **fire-and-forget** events   |
// | `ipcRenderer.send()`   | **Renderer**     | Sends message to main without expecting a response                     |
// | `ipcRenderer.on()`     | **Renderer**     | Listens for events from **main** using `.webContents.send()`           |
// | `ipcMain.emit()`       | **Main Process** | Rare: emit custom event internally in main                             |
// | `ipcRenderer.once()`   | **Renderer**     | Same as `.on()` but only once


// this is for electron-builder.json
//  "win": {
//     "target": ["nsis","portable", "msi"],
//     "icon": "./desktop.ico"
//   },