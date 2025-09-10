import { spawn } from "child_process";
import { getWhisperModelPath, getWhisperStreamPath } from "../pathResolver.js";
import { platform } from "../utils.js";

export async function getSystemAudioId(): Promise<string | null> {
    return new Promise((resolve) => {
        const whisperPath = getWhisperStreamPath();
        const whisperModelPath = getWhisperModelPath();

        const proc = spawn(whisperPath, ["-m", whisperModelPath, "-c", "-1"]);

        proc.stderr.on("data", (data) => {
            const lines = data.toString().split("\n");
            for (const line of lines) {
                let match: RegExpMatchArray | null;
                if (!platform("linux")) {
                    // Windows: look for Stereo Mix
                    match = line.match(/Capture device #(\d+):.*Stereo Mix/i);
                } else {
                    // Linux: look for .monitor
                    match = line.match(/Capture device #(\d+):.*\.monitor/i);
                }

                if (match) {
                    proc.kill();
                    resolve(match[1]); // return the ID as string
                    return;
                }
            }
        });

        proc.on("close", () => resolve(null)); // fallback
    });
}
