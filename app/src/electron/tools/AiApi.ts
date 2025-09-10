import { GoogleGenAI } from '@google/genai';

let aiInstance: GoogleGenAI | null = null;
let apiKey: string | null = null;

export async function getAI(): Promise<GoogleGenAI> {
    if (aiInstance) return aiInstance;

    const apiKey = getApi();
    if (!apiKey) throw new Error('API key not found. Please save it first.');

    aiInstance = new GoogleGenAI({ apiKey });
    return aiInstance;
}

export const getApi = (): string | null => (apiKey);