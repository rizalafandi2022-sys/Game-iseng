import { GoogleGenAI } from "@google/genai";
import { CharacterConfig, StoryResult } from "../types";

export const generateAnimeEpisode = async (
  score: number,
  character: CharacterConfig
): Promise<StoryResult> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Using flash-preview for speed as per guidelines for basic text
    const model = 'gemini-3-flash-preview'; 

    const prompt = `
      You are an anime narrator. 
      Generate a very short, dramatic "Next Episode Preview" style summary (max 50 words) for a running game run.
      
      Context:
      Character: ${character.name} (${character.description})
      Distance Run: ${score} meters.
      
      If the score is low (< 200), imply they tripped comically.
      If the score is medium (200-1000), imply a heated battle.
      If the score is high (> 1000), imply a god-tier feat of speed.
      
      Return strictly JSON format:
      {
        "title": "Episode Title",
        "content": "The narration text."
      }
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response text");

    return JSON.parse(text) as StoryResult;

  } catch (error) {
    console.error("Gemini Story Generation Error:", error);
    return {
      title: "Transmission Interrupted",
      content: `Despite running ${score}m, the signal was lost...`
    };
  }
};

export const editGameFrame = async (base64Image: string, prompt: string): Promise<string | null> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    // Use the specific model for image editing tasks
    const model = 'gemini-2.5-flash-image';

    // Remove data URL prefix to get raw base64
    const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, "");

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: 'image/png' 
            }
          },
          {
            text: prompt
          }
        ]
      }
    });

    // Iterate through parts to find the image output
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    
    return null;
  } catch (error) {
    console.error("Gemini Image Edit Error:", error);
    return null;
  }
};