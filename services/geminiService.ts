
import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";
import { StyleOption, BackgroundOption } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface GenerateImageProps {
  sareeImageBase64: string;
  sareeImageMimeType: string;
  style: StyleOption;
  background: BackgroundOption;
}

export const generateSareeModelImage = async ({
  sareeImageBase64,
  sareeImageMimeType,
  style,
  background,
}: GenerateImageProps): Promise<string> => {
  const prompt = `Generate a photorealistic, 8K ultra-high resolution catalog image of a beautiful young Indian woman modeling this exact saree. The model should have an elegant and ${style.toLowerCase()} look, suitable for high-end fashion. The background should be a ${background.toLowerCase()}. The style of the photoshoot should be ${style.toLowerCase()}. It is crucial that the saree's color, intricate design, texture, and drape are perfectly and accurately replicated from the provided image onto the model. The final image must be visually stunning and ready for social media platforms like Instagram and YouTube.`;

  const imagePart = {
    inlineData: {
      data: sareeImageBase64,
      mimeType: sareeImageMimeType,
    },
  };

  const textPart = { text: prompt };

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [imagePart, textPart],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return part.inlineData.data;
      }
    }
    throw new Error("No image data found in the API response.");

  } catch (error) {
    console.error("Error generating image with Gemini API:", error);
    throw new Error("Failed to generate image. Please check the console for details.");
  }
};
