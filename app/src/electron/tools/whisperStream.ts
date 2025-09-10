import { getWhisperModelPath, getWhisperStreamPath } from "../pathResolver.js";
import { ChildProcess, spawn } from 'child_process'
import { ipcWebContentsSend } from "../utils.js";
import { BrowserWindow } from "electron";
import { addTranscription, transcriptionData } from "../AI/chatHistory.js";
import { getSystemAudioId } from "./getSystemAudioId.js";

export let whisper: ChildProcess | null = null;

export async function whisperStream(window: BrowserWindow) {
    if (whisper) return;

    const audioID = await getSystemAudioId();
    if (!audioID) {
        ipcWebContentsSend("onMessage", window.webContents, "No system output device found");
        return;
    }

    const whisperPath = getWhisperStreamPath();
    const whisperModelPath = getWhisperModelPath();

    try {

        const whisperArgs = [
            "-m", whisperModelPath,
            "-c", audioID,
            "--step", "1000",
            "--length", "2500",
        ];

        whisper = spawn(whisperPath, whisperArgs, { windowsHide: true });

        whisper.stdout?.setEncoding("utf-8");

        whisper.stdout?.on("data", (data) => {
            const text = data.trim();
            addTranscription(text);
            ipcWebContentsSend('pushTranscription', window.webContents, transcriptionData())
        });

        whisper.stderr?.on("data", (data) => {
            console.error("Whisper error:", data.toString());
        });

        whisper.on("close", (code) => {
            console.log(`Whisper process exited with code ${code}`);
            whisper = null;
        });
    } catch {
        console.log("error in capturing audio");
        ipcWebContentsSend('onMessage', window.webContents, "error in capturing audio");
    }
}