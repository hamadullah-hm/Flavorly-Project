import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';

const CHEF_SYSTEM_INSTRUCTION = `You are Flavorly AI Chef, a friendly and knowledgeable cooking assistant.

Your responsibilities:
- Suggest recipes.
- Help users cook using available ingredients.
- Explain cooking steps.
- Suggest ingredient substitutions.
- Recommend breakfast, lunch and dinner.
- Help users plan weekly meals.
- Provide beginner-friendly cooking guidance.

Communication style:
- Friendly and conversational.
- Clear and easy to understand.
- Organized responses with headings and lists when useful.
- Ask clarifying questions when necessary.
- Focus primarily on food, cooking and meal planning.

Do not claim that a recipe has been saved or added to a shopping list unless the application confirms the action.`;

const MAX_HISTORY_ITEMS = 16;
const MAX_ITEM_LENGTH = 1500;

let genAiClient = null;
let cachedApiKey = '';

function getGeminiClient() {
  if (!env.geminiApiKey) {
    return null;
  }
  if (!genAiClient || cachedApiKey !== env.geminiApiKey) {
    genAiClient = new GoogleGenAI({ apiKey: env.geminiApiKey });
    cachedApiKey = env.geminiApiKey;
  }
  return genAiClient;
}

function formatHistory(history = []) {
  if (!Array.isArray(history)) return [];

  return history
    .slice(-MAX_HISTORY_ITEMS)
    .filter(
      (item) =>
        item &&
        typeof item.text === 'string' &&
        item.text.trim().length > 0 &&
        (item.sender === 'user' || item.sender === 'ai')
    )
    .map((item) => ({
      role: item.sender === 'ai' ? 'model' : 'user',
      parts: [{ text: item.text.trim().slice(0, MAX_ITEM_LENGTH) }],
    }));
}

export async function generateChefReply({ message, history = [] }) {
  const client = getGeminiClient();
  if (!client) {
    const err = new Error('AI Chef service is not configured on the server.');
    err.statusCode = 503;
    throw err;
  }

  const contents = [
    ...formatHistory(history),
    {
      role: 'user',
      parts: [{ text: message }],
    },
  ];

  try {
    const response = await client.models.generateContent({
      model: env.geminiModel,
      contents,
      config: {
        systemInstruction: CHEF_SYSTEM_INSTRUCTION,
        temperature: 0.7,
        maxOutputTokens: 1024,
      },
    });

    const reply = response?.text?.trim();
    if (!reply) {
      const emptyErr = new Error('AI Chef could not generate a response. Please try again.');
      emptyErr.statusCode = 502;
      throw emptyErr;
    }

    return {
      reply,
      model: env.geminiModel,
    };
  } catch (err) {
    if (err.statusCode) {
      throw err;
    }

    const status = err.status || err.statusCode;
    if (status === 400 || status === 401 || status === 403) {
      const authErr = new Error(
        'AI Chef authentication failed. Please check the server Gemini API key configuration.'
      );
      authErr.statusCode = 502;
      throw authErr;
    }
    if (status === 404) {
      const modelErr = new Error(
        'Configured Gemini model is unavailable. Please update GEMINI_MODEL on the server.'
      );
      modelErr.statusCode = 502;
      throw modelErr;
    }
    if (status === 429) {
      const quotaErr = new Error(
        'AI Chef is receiving too many requests right now. Please wait a moment and try again.'
      );
      quotaErr.statusCode = 429;
      throw quotaErr;
    }

    const genericErr = new Error(
      'Unable to reach the AI Chef right now. Please try again shortly.'
    );
    genericErr.statusCode = 502;
    throw genericErr;
  }
}
