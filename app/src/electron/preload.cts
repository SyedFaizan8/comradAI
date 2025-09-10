const electron = require('electron');

electron.contextBridge.exposeInMainWorld('electron', {
    screenShotCaptured: (cb) => ipcOn('screenShotCaptured', (dataUrl) => { cb(dataUrl) }),
    onStream: (cb) => ipcOn('onStream', (payload) => { cb(payload) }),
    onMessage: (cb) => ipcOn('onMessage', (message) => { cb(message) }),
    streamEnd: (cb) => ipcOn('streamEnd', cb),
    uploadResume: () => ipcSend('uplaodResume'),
    pushTranscription: (cb) => ipcOn('pushTranscription', (payload) => { cb(payload) }),
    onClear: (cb) => ipcOn('onClear', cb)
} satisfies Window['electron']);

function ipcInvoke<Key extends keyof EventPayloadMapping>(
    key: Key,
    payload?: string | null
): Promise<EventPayloadMapping[Key]> {

    return payload ? electron.ipcRenderer.invoke(key, payload) : electron.ipcRenderer.invoke(key);
}

function ipcOn<Key extends keyof EventPayloadMapping>(
    key: Key,
    callback: (payload: EventPayloadMapping[Key]) => void
) {
    const cb = (_: Electron.IpcRendererEvent, payload: any) => callback(payload);
    electron.ipcRenderer.on(key, cb);
    return () => electron.ipcRenderer.off(key, cb);
}

function ipcSend<Key extends keyof EventPayloadMapping>(
    key: Key,
    payload?: EventPayloadMapping[Key]
) {
    electron.ipcRenderer.send(key, payload);
}

function ipcOnce<Key extends keyof EventPayloadMapping>(
    key: Key,
    callback: (payload: EventPayloadMapping[Key]) => void
) {
    electron.ipcRenderer.once(key, callback);
}