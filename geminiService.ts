
import { GoogleGenAI, Type } from "@google/genai";
import { LanguageCode, ChatMessage, VocabCategory, WordDetails, BasicWordInfo } from "../types";
import { PRESET_VOCAB_DB } from "../data/vocabData";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = 'gemini-2.5-flash';
const IMAGEN_MODEL = 'imagen-4.0-generate-001';

const SYSTEM_INSTRUCTION = "You are a professional, high-accuracy translator. You only return the translated text. Do not include explanations, notes, or markdown formatting unless the original text had it. Maintain the original tone and nuance.";

const KATRINA_INSTRUCTION = `You are Katrina, a smart and helpful AI knowledge assistant embedded in a translation tool. 
Your goal is to help the user analyze the content they are translating.
- When asked to 'Summarize', provide a concise bulleted summary.
- When asked for a 'Mind Map', use Markdown indentation and emoji to create a visual tree structure representing the key concepts.
- When asked for 'Notes', organize the information into structured study notes.
- Always be friendly, professional, and concise.
- You have access to the 'Current Context' which is the text the user is currently working on. Base your answers primarily on that context.`;

export const translateTextStream = async (
  text: string,
  sourceLang: LanguageCode,
  targetLang: LanguageCode
) => {
  if (!text || text.trim().length === 0) return null;

  const prompt = `Translate the following text from ${sourceLang} to ${targetLang}. \n\nText:\n${text}`;

  try {
    const responseStream = await ai.models.generateContentStream({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.3,
      },
    });
    return responseStream;
  } catch (error) {
    console.error("Translation stream error:", error);
    throw new Error("Failed to connect to translation service.");
  }
};

export const translateDocument = async (
  fileBase64: string,
  mimeType: string,
  sourceLang: LanguageCode,
  targetLang: LanguageCode
): Promise<string> => {
  try {
    const prompt = `
      Analyze the visual content of the attached file. 
      It might be a PDF document, a scanned image, or a photo containing text.
      
      Task:
      1. Visually identify and extract the text from the image/document (OCR). Ignore random noise or artifacts.
      2. Translate the extracted text from ${sourceLang} to ${targetLang}.
      3. Maintain the original formatting, structure, and layout logic as best as possible in the output.
      
      Return ONLY the translated text.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: fileBase64
            }
          },
          { text: prompt }
        ]
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });

    return response.text || "";
  } catch (error) {
    console.error("Document translation error:", error);
    throw new Error("Failed to translate document. The file might be too large or unsupported.");
  }
};

export const askKatrinaStream = async (
  history: ChatMessage[],
  currentContext: string,
  userMessage: string
) => {
  try {
    const contextPrompt = currentContext 
      ? `[CURRENT TRANSLATION CONTEXT START]\n${currentContext}\n[CURRENT TRANSLATION CONTEXT END]\n\nUser Question: ${userMessage}`
      : userMessage;

    const chat = ai.chats.create({
      model: MODEL_NAME,
      config: {
        systemInstruction: KATRINA_INSTRUCTION,
      },
      history: history.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.content }],
      })),
    });

    const resultStream = await chat.sendMessageStream({
      message: contextPrompt
    });

    return resultStream;
  } catch (error) {
    console.error("Katrina chat error:", error);
    throw error;
  }
};

// --- Vocabulary Builder Services ---

export const fetchWordBatch = async (category: string, excludeWords: string[], count: number = 10): Promise<BasicWordInfo[]> => {
  // IMPORTANT: For Custom Books, this function might not be called if we filter in the component.
  // But if called with a preset category, we default to the preset DB.
  
  const presetList = PRESET_VOCAB_DB[category as VocabCategory] || [];
  const availablePresetWords = presetList.filter(w => !excludeWords.includes(w.word));

  if (availablePresetWords.length > 0) {
    return availablePresetWords.slice(0, count);
  }

  // If we run out of words in the preset list, or if it's a custom list that is exhausted:
  // We generally stop. But if we really needed to generate words via AI, we could.
  // However, for this app design, we prefer the finite list approach + import.
  return [];
};

export const enrichWordDetails = async (basicInfo: BasicWordInfo): Promise<WordDetails> => {
  // Enhances a basic word with Etymology, Mnemonics, Examples
  const prompt = `
    Generate study info for the English word "${basicInfo.word}".
    Context Definition: ${basicInfo.definition}
    
    Required JSON Output (ALL strings must be in SIMPLIFIED CHINESE except the examples):
    1. translation: Ensure it matches definition.
    2. etymology: root (English), affix (English), explanation (Chinese).
    3. mnemonic: text (Chinese story/trick), imagePrompt (English visual description for generation).
    4. examples: 2 English sentences.
  `;
  
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            translation: { type: Type.STRING },
            etymology: {
              type: Type.OBJECT,
              properties: {
                root: { type: Type.STRING },
                affix: { type: Type.STRING },
                explanation: { type: Type.STRING }
              }
            },
            mnemonic: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING },
                imagePrompt: { type: Type.STRING }
              }
            },
            examples: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      }
    });
    
    const jsonText = response.text || "{}";
    const enriched = JSON.parse(jsonText);
    
    return {
      ...basicInfo,
      ...enriched
    };
  } catch (error) {
    console.error("Error enriching word:", error);
    // Fallback if AI fails, return basic info with empty enrichments
    return {
      ...basicInfo,
      translation: basicInfo.definition,
      etymology: { root: '-', affix: '-', explanation: '暂无词源信息' },
      mnemonic: { text: '暂无助记信息', imagePrompt: '' },
      examples: [`Example sentence for ${basicInfo.word}.`]
    };
  }
};

export const generateMnemonicImage = async (imagePrompt: string): Promise<string | null> => {
  if (!imagePrompt) return null;
  try {
    const response = await ai.models.generateImages({
      model: IMAGEN_MODEL,
      prompt: `Comic style illustration, manga style, vibrant colors. Concept: ${imagePrompt}. No text, no letters.`,
      config: {
        numberOfImages: 1,
        aspectRatio: '1:1',
        outputMimeType: 'image/jpeg'
      }
    });

    const base64 = response.generatedImages?.[0]?.image?.imageBytes;
    if (base64) {
      return `data:image/jpeg;base64,${base64}`;
    }
    return null;
  } catch (error) {
    console.error("Image generation error:", error);
    return null;
  }
};
