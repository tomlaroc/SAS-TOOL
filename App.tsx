import React, { useState, useEffect } from 'react';
import { ImageUpload } from './components/ImageUpload';
import { Button } from './components/Button';
import { enhancePromptWithVision, generateHybridArt } from './services/geminiService';
import { GenerationState } from './types';

const App: React.FC = () => {
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>("");
  const [includeSoundFX, setIncludeSoundFX] = useState<boolean>(false);
  const [genState, setGenState] = useState<GenerationState>({ status: 'idle' });
  const [analyzeState, setAnalyzeState] = useState<GenerationState>({ status: 'idle' });

  // Reset when image changes
  useEffect(() => {
    if (sourceImage) {
      setGeneratedImage(null);
      setGenState({ status: 'idle' });
    }
  }, [sourceImage]);

  const handleEnhancePrompt = async () => {
    if (!sourceImage) return;

    setAnalyzeState({ status: 'analyzing' });
    try {
      const description = await enhancePromptWithVision(sourceImage);
      setPrompt(description);
      setAnalyzeState({ status: 'success' });
    } catch (error: any) {
      setAnalyzeState({ status: 'error', error: error.message });
    }
  };

  const handleGenerate = async () => {
    if (!sourceImage) return;

    setGenState({ status: 'generating' });
    setGeneratedImage(null);
    try {
      const result = await generateHybridArt(sourceImage, prompt, includeSoundFX);
      setGeneratedImage(result);
      setGenState({ status: 'success' });
    } catch (error: any) {
      setGenState({ status: 'error', error: error.message });
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] halftone-pattern flex flex-col items-center py-10 px-4 sm:px-6 lg:px-8">
      
      {/* Header */}
      <div className="text-center mb-12 relative z-10">
        <h1 className="font-comic text-misaligned text-6xl md:text-8xl text-white mb-2 tracking-wide">
          DIMENSIO
        </h1>
        <p className="text-blue-200 text-lg md:text-xl font-semibold tracking-wide uppercase bg-black/30 inline-block px-4 py-1 rounded-full border border-blue-800">
          Sketch <span className="text-red-600">➜</span> 3D/Comic Hybrid
        </p>
      </div>

      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">
        
        {/* Left Column: Input */}
        <div className="space-y-6">
          
          <div className="bg-[#1e293b] p-6 rounded-2xl border-2 border-gray-700 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
              <span className="font-comic text-9xl text-white">01</span>
            </div>
            
            <h2 className="font-comic text-3xl text-white mb-4 flex items-center">
              <span className="w-3 h-8 bg-amber-500 mr-3 skew-x-12 inline-block"></span>
              Source Image
            </h2>
            
            <ImageUpload 
              onImageSelect={setSourceImage} 
              currentImage={sourceImage} 
            />
          </div>

          <div className="bg-[#1e293b] p-6 rounded-2xl border-2 border-gray-700 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
              <span className="font-comic text-9xl text-white">02</span>
            </div>

            <h2 className="font-comic text-3xl text-white mb-4 flex items-center">
              <span className="w-3 h-8 bg-red-600 mr-3 skew-x-12 inline-block"></span>
              Cinematic Vision
            </h2>

            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                 <Button 
                   onClick={handleEnhancePrompt} 
                   variant="accent"
                   disabled={!sourceImage}
                   isLoading={analyzeState.status === 'analyzing'}
                   className="flex-1"
                 >
                   Auto-Enhance Prompt
                 </Button>
                 <div className="hidden sm:flex items-center text-xs text-gray-500 w-32 leading-tight">
                   Reads your sketch and generates a dramatic scene description.
                 </div>
              </div>

              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={sourceImage ? "Describe your scene, or click 'Auto-Enhance' to let the AI see for you..." : "Upload an image first..."}
                className="w-full h-32 bg-gray-900 border-2 border-gray-600 rounded-lg p-4 text-white placeholder-gray-500 focus:border-red-500 focus:ring-0 transition-colors resize-none font-mono text-sm"
                disabled={!sourceImage}
              />
              
              {analyzeState.status === 'error' && (
                <p className="text-red-400 text-sm font-bold bg-red-900/20 p-2 rounded">
                  Error: {analyzeState.error}
                </p>
              )}

              {/* Options */}
              <div className="flex items-center space-x-3 bg-gray-900/50 p-3 rounded-lg border border-gray-700">
                <input 
                  type="checkbox" 
                  id="soundFX" 
                  checked={includeSoundFX} 
                  onChange={(e) => setIncludeSoundFX(e.target.checked)}
                  className="w-5 h-5 text-red-600 rounded focus:ring-red-600 bg-gray-800 border-gray-600"
                />
                <label htmlFor="soundFX" className="text-gray-300 font-semibold cursor-pointer select-none text-sm uppercase tracking-wide">
                  Include Onomatopoeia (Sound FX)
                </label>
                <span className="text-gray-600 text-xs ml-auto hidden sm:inline-block">
                  (THOOM! BLAM!)
                </span>
              </div>
            </div>
          </div>
          
          <Button 
            onClick={handleGenerate}
            disabled={!sourceImage || !prompt.trim()}
            isLoading={genState.status === 'generating'}
            className="w-full text-xl py-6"
          >
            GENERATE DIMENSION
          </Button>
          
          {genState.status === 'error' && (
             <div className="p-4 border-l-4 border-red-500 bg-red-900/20 rounded">
                <p className="text-red-400 font-bold">Generation Failed</p>
                <p className="text-red-300 text-sm">{genState.error}</p>
             </div>
          )}
        </div>

        {/* Right Column: Output */}
        <div className="bg-[#1e293b] p-6 rounded-2xl border-2 border-gray-700 shadow-2xl relative overflow-hidden flex flex-col min-h-[500px]">
          <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
            <span className="font-comic text-9xl text-white">03</span>
          </div>

          <h2 className="font-comic text-3xl text-white mb-4 flex items-center">
            <span className="w-3 h-8 bg-blue-700 mr-3 skew-x-12 inline-block"></span>
            Result
          </h2>

          <div className="flex-1 flex items-center justify-center bg-gray-900/50 rounded-xl border-2 border-dashed border-gray-700 relative overflow-hidden">
            
            {generatedImage ? (
              <div className="relative w-full h-full group flex items-center justify-center">
                <img 
                  src={generatedImage} 
                  alt="Generated Art" 
                  className="w-full h-auto max-h-full object-contain shadow-2xl"
                />
                <div className="absolute top-4 right-4 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                   <a 
                     href={generatedImage} 
                     download="dimensio-art.png"
                     className="bg-black/70 hover:bg-black text-white p-2 rounded-lg backdrop-blur-sm border border-white/20"
                     title="Download"
                   >
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                     </svg>
                   </a>
                </div>
              </div>
            ) : genState.status === 'generating' ? (
              <div className="flex flex-col items-center justify-center text-center p-8">
                 <div className="w-24 h-24 relative mb-6">
                    <div className="absolute inset-0 border-4 border-t-red-600 border-r-transparent border-b-blue-700 border-l-transparent rounded-full animate-spin"></div>
                    <div className="absolute inset-2 border-4 border-t-transparent border-r-amber-500 border-b-transparent border-l-red-600 rounded-full animate-spin reverse"></div>
                 </div>
                 <h3 className="font-comic text-2xl text-white mb-2 animate-pulse">Rendering Dimensions...</h3>
                 <p className="text-gray-400 max-w-xs text-sm">
                   Inking contours... <br/>
                   Misaligning CMYK plates... <br/>
                   Calculating chiaroscuro...
                 </p>
              </div>
            ) : (
              <div className="text-gray-500 flex flex-col items-center">
                 <div className="w-16 h-16 border-4 border-gray-600 rounded-lg mb-4 flex items-center justify-center">
                   <span className="font-comic text-2xl text-gray-600">?</span>
                 </div>
                 <p className="text-center px-4">Your masterpiece will appear here.</p>
              </div>
            )}
          </div>
        </div>

      </main>
      
      <footer className="mt-16 text-gray-500 text-sm">
        <p>Powered by Google Gemini 2.5 Flash & Vision</p>
      </footer>
    </div>
  );
};

export default App;
