import { GoogleGenAI, Type, FunctionCall, Part } from "@google/genai";
import { Message, SearchResult, ToolCall } from "../types";

// FIX: Implement Gemini API services for chat and search, following the provided coding guidelines.
const ai = new GoogleGenAI({apiKey: process.env.API_KEY});
const modelName = 'gemini-2.5-flash';

const tools = [
  {
    functionDeclarations: [
      {
        name: "open_browser",
        description: "Search the web for information about a topic. Use this for recent events, trending topics, or when you need up-to-date information.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            query: { type: Type.STRING, description: 'The search query.' },
          },
          required: ['query'],
        },
      },
      {
        name: "open_calculator",
        description: "Open a calculator for math operations. Do not perform calculations yourself.",
        parameters: { type: Type.OBJECT, properties: {}, required: [] },
      },
      {
        name: "open_notepad",
        description: "Open a notepad for taking notes.",
        parameters: { type: Type.OBJECT, properties: {}, required: [] },
      },
      {
        name: "image_generator",
        description: "Create an image based on a descriptive prompt. Use this when the user asks to 'create', 'generate', 'draw', or 'make an image' of something.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            prompt: { type: Type.STRING, description: 'A detailed description of the image to generate.' },
          },
          required: ['prompt'],
        },
      },
    ]
  }
];

export const getChatResponse = async (history: Message[]): Promise<{ text: string, toolCalls?: ToolCall[] }> => {
    // Convert message history to the format expected by the API.
    const contents = history.map(msg => {
        const parts: Part[] = [];

        if (msg.text) {
            parts.push({ text: msg.text });
        }

        if (msg.attachment) {
            parts.push({
                inlineData: {
                    mimeType: msg.attachment.mimeType,
                    data: msg.attachment.base64,
                }
            });
        }
        
        return {
            role: msg.sender === 'user' ? 'user' : 'model',
            parts: parts.length > 0 ? parts : [{ text: '' }], // Ensure parts is never empty
        };
    });

    try {
        const response = await ai.models.generateContent({
            model: modelName,
            contents,
            config: {
                tools: tools,
            },
        });
        
        const text = response.text;
        
        const functionCalls = response.candidates?.[0]?.content?.parts
            ?.map(part => part.functionCall)
            .filter((fc): fc is FunctionCall => !!fc)
            .map((fc, i) => ({
                id: `tool-call-${Date.now()}-${i}`,
                name: fc.name,
                args: fc.args,
            })) || [];

        return { text, toolCalls: functionCalls.length > 0 ? functionCalls : undefined };
    } catch (error) {
        console.error("Error getting chat response:", error);
        if (error instanceof Error) {
            return { text: `Error: Could not get a response. ${error.message}` };
        }
        return { text: "An unknown error occurred while getting a response." };
    }
};

export const generateImage = async (prompt: string): Promise<string> => {
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/png',
              aspectRatio: '1:1',
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
            return base64ImageBytes;
        } else {
            throw new Error("No image was generated.");
        }
    } catch (error) {
        console.error("Error generating image:", error);
        if (error instanceof Error) {
            throw new Error(`Image generation failed: ${error.message}`);
        }
        throw new Error("An unknown error occurred during image generation.");
    }
};

export const performSearch = async (query: string): Promise<SearchResult> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Please provide a concise summary based on web search results for: "${query}"`,
            config: {
                tools: [{googleSearch: {}}],
            },
        });

        const summary = response.text;
        
        const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map(chunk => ({
            uri: chunk.web.uri,
            title: chunk.web.title,
        })) || [];
        
        return { summary, sources };
    } catch (error) {
        console.error("Error performing search:", error);
        if (error instanceof Error) {
            throw new Error(`Gemini API search failed: ${error.message}`);
        }
        throw new Error("An unknown error occurred during the Gemini API search.");
    }
};