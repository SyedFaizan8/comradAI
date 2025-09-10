let chatHistory: Message[] = [];
let resume: Message[] = [];
let transcription: string = '';

export const getChatHistory = (): Message[] => [...chatHistory];

export const appendResume = (parts: Message['parts']) => {
    resume.push({ role: 'user', parts });
    appendUserMessage(parts);
}

export const appendUserMessage = (parts: Message['parts']) => {
    chatHistory.push({ role: 'user', parts });
};

export const appendModelMessage = (parts: { text: string }[]) => {
    chatHistory.push({ role: 'model', parts });
};

export const clearChatHistory = (): void => { chatHistory = [...resume]; }

export const getLatestModelMessage = (): string => {
    const latestModel = [...chatHistory].reverse().find(m => m.role === "model");
    if (!latestModel) return "";

    // Extract text/data from its parts
    for (const part of latestModel.parts) {
        if ("text" in part) {
            // Strip markdown but keep newlines
            return part.text
                // remove bold/italic/strikethrough/code markers
                .replace(/[*_~`]+/g, "")
                // remove headers (#, ##, ### etc.)
                .replace(/^#+\s?/gm, "")
                // remove blockquotes (>)
                .replace(/^\s*>\s?/gm, "")
                // remove links but keep text
                .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
                // remove images but keep alt text
                .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
                .trim();
        }
    }

    return ""; // nothing found
};

// transcription methods
export const transcriptionData = (): string => transcription;

export const addTranscription = (data: string): void => {

    // 1) Normalize CRLF -> LF and trim
    let s = data.replace(/\r\n/g, "\n").trim();

    // 2) Remove ANSI escape sequences (CSI, OSC, etc.)
    //    Covers common forms like \x1b[2K, \x1b[0m, \x1b]0;... etc.
    s = s.replace(/\x1B[@-_][0-?]*[ -\/]*[@-~]/g, "");

    // 3) Remove stray control characters (except newline if you want)
    s = s.replace(/[\x00-\x09\x0B\x0C\x0E-\x1F\x7F]/g, "");

    // 4) Remove bracketed tokens like [BLANK_AUDIO], [noise], etc.
    s = s.replace(/\[[^\]]+\]/g, "");

    // 5) Remove parenthetical tokens like (clapping), (laughs)
    s = s.replace(/\([^)]*\)/g, "");

    // 6) Remove tokens that are just sequences of dashes or underscores (optional)
    s = s.replace(/^[\-_]{2,}$/gm, "");

    // 7) Collapse repeated whitespace to single space and trim
    s = s.replace(/\s+/g, " ").trim();

    if (s.length > 0) transcription += s + " ";
}

export const resetTranscription = (): void => { transcription = '' };


// screenshot history
export let screenShots: img[] = [];

export function insertScreenshot(data: img) {
    if (screenShots !== null) screenShots = [...screenShots, data]
    else screenShots = [data];
};

export function clearScreenshots() { screenShots = []; }