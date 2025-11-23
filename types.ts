export interface GenerationState {
  status: 'idle' | 'analyzing' | 'generating' | 'success' | 'error';
  error?: string;
}

export interface ImageResult {
  original: string; // Base64
  generated: string | null; // Base64 or URL
  prompt: string;
}

export enum ModelType {
  GEMINI_FLASH_2_5 = 'gemini-2.5-flash',
  GEMINI_FLASH_IMAGE_2_5 = 'gemini-2.5-flash-image'
}