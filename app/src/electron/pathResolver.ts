import path from 'path';
import { app } from 'electron';
import { isDev, platform } from './utils.js';

export function getPreloadPath() {
    return path.join(app.getAppPath(), isDev() ? '.' : '..', '/dist-electron/preload.cjs');
}

export function getUIPath() {
    return path.join(app.getAppPath(), '/dist-react/index.html');
}

export function getAssetPath() {
    return path.join(app.getAppPath(), isDev() ? '.' : '..', '/src/assets');
}

export function getWhisperStreamPath() {
    return path.join(app.getAppPath(), isDev() ? '.' : '..', '/src/resources/whisper/', platform('linux') ? 'linux/' : 'windows/', 'whisper-stream')
}

export function getWhisperModelPath() {
    return path.join(app.getAppPath(), isDev() ? '.' : '..', '/src/resources/whisper/model/ggml-base.en-q5_1.bin')
}