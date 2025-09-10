import { getAI } from '../tools/AiApi.js';
import { ipcWebContentsSend } from '../utils.js';
import { appendModelMessage, appendUserMessage, getChatHistory } from './chatHistory.js';

export async function AIOutput({ window, voiceText, images }: AIInput) {

    const parts: any[] = [];

    if (images?.length) {
        parts.push({ text: 'Screenshots to analyze:' });
        for (const { mimeType, base64: data } of images) {
            parts.push({ inlineData: { mimeType, data } });
        }
        parts.push({
            text:
                '- If MCQ/aptitude: answer in 1 line.\n' +
                '- If coding: make sure you give the code and explain every line side of the code by commenting, I mean every single line explain it so user can retype it in IDE or somewhere wherever interviewer asked and also it will be easy for him to explain code.\n' +
                '- Answer in bullet points'
        });
        // If coding, give code and explain every line using inline comments.
    }

    // if (voiceText?.trim()) {
    //     parts.push({ text: `🎙️ Voice: "${voiceText.trim()}". You are in the interview and you are getting questions from the interviewer so answer them like you are in interview. Make sure you are giving answers as per the profile given above. If any question asks, reply like a real candidate in an interview. Use very basic simple english, don\'t use perfect sentences, use normal sentences, give human type of response. If interviewer asks you to elaborate more then elaborate more, try to keep answer short as long as interviewer ask to elaborate.` });
    // }
    if (voiceText?.trim()) {
        parts.push(
            {
                text:
                    `🎙️ Interview question: "${voiceText.trim()}"\n` +
                    `Answer like you're a real candidate:\n` +
                    `- Use simple and basic indian accent, casual English\n` +
                    `- Be brief and little short unless asked to elaborate\n` +
                    `- Answer in points\n` +
                    `- Stay in character\n`
            }
        )
    }

    parts.length && appendUserMessage(parts);

    if (!getChatHistory().length) {
        ipcWebContentsSend('onMessage', window.webContents, 'No input.');
        console.log("no input error")
        return;
    }

    try {
        const stream = await (await getAI()).models.generateContentStream({
            model: 'gemini-2.5-flash',
            contents: getChatHistory(),
            config: {
                systemInstruction: 'You are a concise, human-like technical assistant.',
                thinkingConfig: { thinkingBudget: 0 },
                temperature: 0.6,
                // maxOutputTokens: 1024,
            },
        });

        let collected = '';
        for await (const chunk of stream) {
            collected += chunk.text;
            ipcWebContentsSend('onStream', window.webContents, chunk.text);
        }
        appendModelMessage([{ text: collected.trim() }]);

        ipcWebContentsSend('streamEnd', window.webContents);
    } catch (err: any) {
        console.error('Gemini error:', err);

        const message =
            err?.error?.message ||
            err?.message ||
            (typeof err === 'string' ? err : 'Unknown error occurred in gemini api');

        ipcWebContentsSend(
            'onMessage',
            window.webContents,
            'error occured in ai llm'
        );
    }
}


// https://ai.google.dev/gemini-api/docs/rate-limits#free-tier // limit for ai
// Rate limits are usually measured across three dimensions:
// Requests per minute (RPM)
// Tokens per minute (input) (TPM)
// Requests per day (RPD)
//Gemini 2.5 Flash	RPM = 10	TPM = 250,000	RPD = 250