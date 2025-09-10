type scroll = 'up' | 'down' | 'top';

type img = {
    base64: string;
    mimeType: string;
}

type clear = 'clearChat' | 'clearScreenshot' | 'clearTranscription' | scroll;

type EventPayloadMapping = {
    screenShotCaptured: img;
    onStream: string;
    streamEnd: void;
    onMessage: string;
    uplaodResume: void;
    pushTranscription: string;
    onClear: clear;
};

type UnsubscribeFunction = () => void;

interface Window {
    electron: {
        screenShotCaptured: (callback: (img: img) => void) => UnsubscribeFunction;
        onStream: (callback: (data: string) => void) => UnsubscribeFunction;
        streamEnd: (cb: () => void) => void;
        onMessage: (cb: (message: string) => void) => UnsubscribeFunction;
        uploadResume: () => void;
        pushTranscription: (cb: (data: string) => void) => UnsubscribeFunction;
        onClear: (cb: (key: clear) => void) => void;
    };
}

type AIInput = {
    window: BrowserWindow;
    voiceText?: string;
    images?: img[];
};

type Message = {
    role: 'user' | 'model';
    parts: (
        | { text: string }
        | { inlineData: { mimeType: string; data: string } }
        | ReturnType<typeof createPartFromUri>
    )[];
};
