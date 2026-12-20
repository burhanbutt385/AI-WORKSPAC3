import { GoogleGenAI } from '@google/genai';
import { env, isGeminiConfigured } from './env.js';
import { AppError } from '../utils/AppError.js';

let geminiClient = null;

export const geminiConfig = Object.freeze({
  model: env.geminiModel,
  maxOutputTokens: env.geminiMaxOutputTokens,
  temperature: env.geminiTemperature,
});

/**
 * Returns the singleton GoogleGenAI SDK instance (backend-only).
 */
export function getGeminiClient() {
  if (geminiClient) return geminiClient;

  if (!isGeminiConfigured()) {
    throw new AppError(
      'Gemini AI is not configured. Set GEMINI_API_KEY in backend/.env.',
      503,
      'GEMINI_NOT_CONFIGURED'
    );
  }

  geminiClient = new GoogleGenAI({ apiKey: env.geminiApiKey });
  return geminiClient;
}

/**
 * Allows automated tests to inject a mock GoogleGenAI client.
 */
export function setGeminiClientForTesting(mockClient) {
  geminiClient = mockClient;
}
