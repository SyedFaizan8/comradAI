import { BrowserWindow, ipcMain, screen, WebContents, WebFrameMain } from 'electron';
import { getUIPath } from './pathResolver.js';
import { pathToFileURL } from 'url';

export function isDev(): boolean {
    return process.env.NODE_ENV === 'development';
}

export function platform(plat: string): boolean {
    return process.platform === plat;
}

export function ipcMainHandle<Key extends keyof EventPayloadMapping>(
    key: Key,
    handler: (apiKey?: any) => Promise<EventPayloadMapping[Key]>
) {
    ipcMain.handle(key, (event, apiKey) => {
        validateEventFrame(event.senderFrame);
        return handler(apiKey);
    });
}

export function ipcMainOn<Key extends keyof EventPayloadMapping>(
    key: Key,
    handler: (payload: EventPayloadMapping[Key]) => void
) {
    ipcMain.on(key, (event, payload) => {
        validateEventFrame(event.senderFrame);
        return handler(payload);
    });
}

export function ipcWebContentsSend<Key extends keyof EventPayloadMapping>(
    key: Key,
    webContents: WebContents,
    payload?: EventPayloadMapping[Key]
) {
    webContents.send(key, payload);
}

export function validateEventFrame(frame: WebFrameMain | null) {
    if (frame == null) return;
    if (isDev() && new URL(frame.url).host === 'localhost:5123') return;
    if (frame.url !== pathToFileURL(getUIPath()).toString()) throw new Error('Malicious event');
}

export function moveWindow(window: BrowserWindow, dx: number) {
    if (!window) return;

    const display = screen.getPrimaryDisplay().workArea; // safe area
    const { x, y, width, height } = window.getBounds();

    let newX = x + dx;

    // clamp so it never goes outside screen
    const minX = display.x;
    const maxX = display.x + display.width - width;

    if (newX < minX) newX = minX;
    if (newX > maxX) newX = maxX;

    window.setBounds({ x: newX, y, width, height });
}

