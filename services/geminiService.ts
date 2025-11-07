import { GoogleGenAI, Chat, Content } from '@google/genai';
import { Message } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const model = 'gemini-flash-lite-latest';

export const DEFAULT_BASE_PROMPT = `You are a helpful chatbot expert in analyzing LLM trigraph data.
The following text is a large dataset of trigraphs and their frequencies.
Use this data as the primary context to answer user questions.
Be concise and helpful in your responses.`;

export const DEFAULT_RAPIDAPI_KEY = '34MySlsMI4msh9uPYBje1n16rgenp1Gzrzyjsnw4tTYv8V80EZ';
export const DEFAULT_WEBHOOK_KEY = 'ddbf75008dc83dfacaef39062f75f460';
export const DEFAULT_TAG = 'TrigraphChatbot';


export const streamChatResponse = async (
  chatHistory: Message[],
  llmData: string,
  fileContent: string | null,
  systemPrompt: string,
  permanentData: string | null
) => {
  const lastUserMessage = chatHistory[chatHistory.length - 1];
  const history = chatHistory.slice(0, -1);

  const formattedHistory: Content[] = history.map(msg => ({
    role: msg.role,
    parts: [{ text: msg.content }],
  }));

  const basePrompt = systemPrompt || DEFAULT_BASE_PROMPT;
  
  let systemInstruction = `${basePrompt}
--- TRIGRAPH DATA START ---
${llmData}
--- TRIGRAPH DATA END ---
`;

  if (permanentData) {
    systemInstruction += `
--- PERMANENT ADMIN-ADDED DATA START ---
${permanentData}
--- PERMANENT ADMIN-ADDED DATA END ---
This is permanent data added by an administrator. Give it high priority.
`;
  }

  if (fileContent) {
    systemInstruction += `
--- USER-PROVIDED FILE START ---
${fileContent}
--- USER-PROVIDED FILE END ---
The user has also provided the above file content for additional context for this session. Prioritize information from this file when relevant, but always consider the trigraph and admin data.
`;
  }

  const chat: Chat = ai.chats.create({
    model: model,
    history: formattedHistory,
    config: {
      systemInstruction,
    },
  });
  
  const result = await chat.sendMessageStream({ message: lastUserMessage.content });
  
  return result;
};