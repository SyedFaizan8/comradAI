import { BrowserWindow, desktopCapturer, screen } from "electron";
import { ipcWebContentsSend } from "../utils.js";
import { insertScreenshot, screenShots } from "../AI/chatHistory.js";

export async function screenShot(mainWindow: BrowserWindow) {
    if (screenShots.length >= 4) {
        ipcWebContentsSend('onMessage', mainWindow.webContents, "Max 4 screenshots.");
        return;
    };

    const { width, height } = screen.getPrimaryDisplay().size;
    const sources = await desktopCapturer.getSources({
        types: ['screen'],
        thumbnailSize: { width, height },
    });
    const pngBuffer = sources[0].thumbnail.toPNG();

    const img = {
        base64: pngBuffer.toString('base64'),
        mimeType: 'image/png'
    }

    insertScreenshot(img); //inserting screenshots in local system.

    ipcWebContentsSend('screenShotCaptured', mainWindow.webContents, img);
}