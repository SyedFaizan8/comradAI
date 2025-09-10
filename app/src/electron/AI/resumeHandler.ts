import { BrowserWindow, dialog } from "electron";
import { ipcWebContentsSend } from "../utils.js";
import fs from 'fs';
import { appendResume } from "./chatHistory.js";

export async function uploadResume(window: BrowserWindow) {
    window.hide();
    const { canceled, filePaths } = await dialog.showOpenDialog({
        title: 'Select your resume (PDF only & under 20MB)',
        properties: ['openFile'],
        filters: [{ name: 'PDF', extensions: ['pdf'] }],
    });

    if (canceled) {
        ipcWebContentsSend('onMessage', window.webContents, 'Canceled the resume selection');
        console.log("Canceled the resume selection")
        window.show();
        return;
    }
    else if (filePaths.length === 0) {
        ipcWebContentsSend('onMessage', window.webContents, 'Error while selecting resume.');
        console.log("Error while selecting resume.")
        window.show();
        return;
    }

    const parts: any[] = [];
    parts.push({ text: " Candidate resume (use this context):" }) //change this later
    parts.push({
        inlineData: {
            mimeType: 'application/pdf',
            data: Buffer.from(fs.readFileSync(filePaths[0])).toString("base64")
        }
    })
    appendResume(parts);
    window.show();
}