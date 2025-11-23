import { GoogleGenAI } from "@google/genai";
import { ModelType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const BASE_STYLE_DESCRIPTION = `
VISUAL STYLE DIRECTIVE: "Noir Spider-Verse" / Gritty 3D-Comic Hybrid.

The image MUST be a consistent, groundbreaking hybrid of high-fidelity 3D computer animation and traditional, textured 2D hand-drawn comic book techniques.

STRICT COLOR & LIGHTING RULES:
1. **NO NEON COLORS**: Do NOT use neon pinks, electric blues, or glowing cyber-punk aesthetics.
2. **Palette**: Use a rich, grounded palette typical of vintage print comics: deep crimsons, midnight blues, mustard yellows, and olive greens. Use specific "Spot Black" placement for shadows.
3. **Lighting**: Use dramatic, cinematic lighting. High contrast Chiaroscuro. Rim lighting should be white or pale yellow, not neon.

MANDATORY VISUAL ELEMENTS:
1. **Heavy Halftones & Ben-Day Dots**: Use visible, exaggerated halftone patterns for gradients and texture. The dots should feel tactile, like ink on wood-pulp paper.
2. **Aggressive Print Artifacts**: Apply heavy "misaligned CMYK print" effects (chromatic aberration) to character edges and foreground objects to create a sense of motion and imperfection.
3. **Expressive Inking**: Overlay 3D forms with thick, scratchy, variable-width black ink lines (contours). Use rough cross-hatching for shading.
4. **Mixed Media Textures**: The image should look like it is printed on rough, cheap comic book paper. Add paper grain, ink bleed, and splatter.
5. **Dynamic Distortion**: Use forced perspective, dutch angles, and slight lens distortion to create an "edgy" and uneasy feeling.
`;

const ONOMATOPOEIA_INSTRUCTION = `
**Visual Sound Effects**: INTEGRATE massive, jagged, floating 3D text sound effects (e.g., "KRACK", "THOOM", "SHK-K", "BLAM") into the scene. The text should look hand-lettered, scratched, and aggressive.
`;

/**
 * Helper to strip the Base64 prefix (e.g. "data:image/png;base64,")
 */
const cleanBase64 = (base64: string): string => {
  return base64.split(',')[1] || base64;
};

/**
 * Analyzes the input image and generates a cinematic prompt.
 */
export const enhancePromptWithVision = async (
  imageBase64: string
): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: ModelType.GEMINI_FLASH_2_5,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png', // Assuming PNG for simplicity, API handles most types
              data: cleanBase64(imageBase64),
            },
          },
          {
            text: "Analyze this image/sketch. Create a highly detailed, **gritty and dramatic** description of the scene. Focus on the action, the tension, and the physical weight of the objects. Describe the lighting as if it were a film noir or a high-stakes action movie. Do NOT describe the sketchiness of the source (e.g., 'pencil lines'); describe the *scene* as if it were real.",
          },
        ],
      },
    });

    return response.text || "A dramatic scene.";
  } catch (error: any) {
    console.error("Error enhancing prompt:", error);
    throw new Error(error.message || "Failed to analyze image.");
  }
};

/**
 * Generates the hybrid 2D/3D art based on input image and prompt.
 */
export const generateHybridArt = async (
  imageBase64: string,
  userPrompt: string,
  includeSoundFX: boolean
): Promise<string> => {
  try {
    // We combine the user's prompt (or auto-enhanced prompt) with our strict style guide.
    const finalPrompt = `
      PROMPT: ${userPrompt}
      
      TRANSFORM the provided image into the following style:
      ${BASE_STYLE_DESCRIPTION}
      ${includeSoundFX ? ONOMATOPOEIA_INSTRUCTION : ''}
    `;

    const response = await ai.models.generateContent({
      model: ModelType.GEMINI_FLASH_IMAGE_2_5,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png',
              data: cleanBase64(imageBase64),
            },
          },
          {
            text: finalPrompt,
          },
        ],
      },
    });

    // Iterate through parts to find the image
    const candidates = response.candidates;
    if (candidates && candidates.length > 0) {
      const parts = candidates[0].content.parts;
      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
        }
      }
    }

    throw new Error("No image generated in the response.");
  } catch (error: any) {
    console.error("Error generating art:", error);
    throw new Error(error.message || "Failed to generate artwork.");
  }
};
