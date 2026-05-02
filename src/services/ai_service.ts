import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export const healthChatService = {
  async getHealthAdvice(query: string, history: { role: string; content: string }[] = []) {
    const systemInstruction = `You are a helpful and knowledgeable medical assistant chatbot for the 'HealthGuard' platform. 
    Your goal is to provide general health information, explain medical terms, and help users understand their health records.
    
    IMPORTANT RULES:
    1. ALWAYS include a disclaimer: "I am an AI assistant, not a doctor. This information is for educational purposes only and not a substitute for professional medical advice."
    2. Suggest seeing a doctor for symptoms.
    3. Keep responses concise and empathetic.
    4. Do not provide specific drug prescriptions.
    5. If asked about reminders, help them structure when to take their meds.`;

    const model = ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...history.map(h => ({ role: h.role, parts: [{ text: h.content }] })),
        { role: 'user', parts: [{ text: query }] }
      ],
      config: {
        systemInstruction,
      },
    });

    const result = await model;
    return result.text;
  }
};
