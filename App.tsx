
import React, { useState, useCallback } from 'react';
import { StyleOption, BackgroundOption } from './types';
import { fileToBase64, applyWatermark } from './utils/fileUtils';
import { generateSareeModelImage } from './services/geminiService';
import { UploadIcon, DownloadIcon, SparklesIcon } from './components/icons';

const App: React.FC = () => {
  const [sareeImageFile, setSareeImageFile] = useState<File | null>(null);
  const [sareeImagePreview, setSareeImagePreview] = useState<string | null>(null);
  const [style, setStyle] = useState<StyleOption>(StyleOption.Traditional);
  const [background, setBackground] = useState<BackgroundOption>(BackgroundOption.Studio);
  const [watermark, setWatermark] = useState<string>('MySareeShop');
  
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSareeImageFile(file);
      setGeneratedImage(null);
      setError(null);
      const reader = new FileReader();
      reader.onloadend = () => {
        setSareeImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateClick = useCallback(async () => {
    if (!sareeImageFile) {
      setError('Please upload a saree image first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const sareeImageBase64 = await fileToBase64(sareeImageFile);
      const generatedBase64 = await generateSareeModelImage({
        sareeImageBase64,
        sareeImageMimeType: sareeImageFile.type,
        style,
        background,
      });

      if (watermark.trim()) {
        const watermarkedImage = await applyWatermark(generatedBase64, watermark.trim());
        setGeneratedImage(watermarkedImage);
      } else {
        setGeneratedImage(`data:image/png;base64,${generatedBase64}`);
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [sareeImageFile, style, background, watermark]);
  
  const ControlPanel = () => (
    <div className="lg:col-span-1 bg-slate-800/50 p-6 rounded-2xl border border-slate-700 flex flex-col gap-6 sticky top-6">
        <h2 className="text-2xl font-bold text-amber-300">Create Your Catalog Image</h2>
        
        <div>
            <label htmlFor="saree-upload" className="block text-sm font-medium text-slate-300 mb-2">1. Upload Saree Image</label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-600 border-dashed rounded-md hover:border-amber-400 transition-colors">
                <div className="space-y-1 text-center">
                    {sareeImagePreview ? (
                        <img src={sareeImagePreview} alt="Saree preview" className="mx-auto h-24 w-auto rounded-md" />
                    ) : (
                        <UploadIcon className="mx-auto h-12 w-12 text-slate-500" />
                    )}
                    <div className="flex text-sm text-slate-500">
                        <label htmlFor="file-upload" className="relative cursor-pointer bg-slate-800 rounded-md font-medium text-amber-400 hover:text-amber-300 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-offset-slate-900 focus-within:ring-amber-500">
                            <span>Upload a file</span>
                            <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleFileChange} />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-slate-600">PNG, JPG, WEBP up to 10MB</p>
                </div>
            </div>
        </div>

        <div>
            <label htmlFor="style" className="block text-sm font-medium text-slate-300 mb-2">2. Choose Style</label>
            <select id="style" value={style} onChange={(e) => setStyle(e.target.value as StyleOption)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base bg-slate-700 border-slate-600 focus:outline-none focus:ring-amber-500 focus:border-amber-500 sm:text-sm rounded-md text-white">
                {Object.values(StyleOption).map(s => <option key={s}>{s}</option>)}
            </select>
        </div>

        <div>
            <label htmlFor="background" className="block text-sm font-medium text-slate-300 mb-2">3. Choose Background</label>
            <select id="background" value={background} onChange={(e) => setBackground(e.target.value as BackgroundOption)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base bg-slate-700 border-slate-600 focus:outline-none focus:ring-amber-500 focus:border-amber-500 sm:text-sm rounded-md text-white">
                {Object.values(BackgroundOption).map(b => <option key={b}>{b}</option>)}
            </select>
        </div>

        <div>
            <label htmlFor="watermark" className="block text-sm font-medium text-slate-300 mb-2">4. Add Watermark (Optional)</label>
            <input type="text" id="watermark" value={watermark} onChange={(e) => setWatermark(e.target.value)} placeholder="e.g. Your Shop Name" className="mt-1 block w-full bg-slate-700 border-slate-600 shadow-sm py-2 px-3 focus:outline-none focus:ring-amber-500 focus:border-amber-500 sm:text-sm rounded-md text-white"/>
        </div>

        <button
          onClick={handleGenerateClick}
          disabled={isLoading || !sareeImageFile}
          className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-slate-900 bg-amber-400 hover:bg-amber-500 disabled:bg-slate-600 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-amber-500 transition-all"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Generating...
            </>
          ) : (
            <>
              <SparklesIcon className="h-5 w-5" />
              Generate Image
            </>
          )}
        </button>
    </div>
  );

  const ImageDisplay = () => (
    <div className="lg:col-span-2 bg-slate-800/50 rounded-2xl border border-slate-700 flex items-center justify-center p-4 min-h-[60vh] lg:min-h-0">
        <div className="w-full h-full flex flex-col items-center justify-center">
            {isLoading && (
                <div className="w-full max-w-xl aspect-square animate-pulse bg-slate-700 rounded-lg flex flex-col items-center justify-center">
                    <SparklesIcon className="h-16 w-16 text-slate-600" />
                    <p className="mt-4 text-slate-500">Generating your masterpiece...</p>
                </div>
            )}
            {!isLoading && error && (
                <div className="text-center text-red-400">
                    <h3 className="text-lg font-semibold">Generation Failed</h3>
                    <p>{error}</p>
                </div>
            )}
            {!isLoading && !generatedImage && !error && (
                <div className="text-center text-slate-500">
                    <h3 className="text-2xl font-bold">Your Image Will Appear Here</h3>
                    <p className="mt-2">Upload a saree and set your options to get started.</p>
                </div>
            )}
            {!isLoading && generatedImage && (
                <div className="relative group w-full flex flex-col items-center">
                    <img src={generatedImage} alt="Generated Saree Model" className="max-w-full max-h-[80vh] object-contain rounded-lg shadow-2xl shadow-black/50" />
                    <a
                        href={generatedImage}
                        download={`saree_model_${new Date().getTime()}.png`}
                        className="absolute bottom-4 flex items-center gap-2 py-2 px-5 bg-slate-900/70 text-white rounded-full backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-slate-800"
                    >
                        <DownloadIcon className="h-5 w-5" />
                        Download
                    </a>
                </div>
            )}
        </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-900 bg-gradient-to-br from-slate-900 to-slate-800 text-slate-200 font-sans">
      <header className="py-4 px-8 text-center border-b border-slate-700/50">
          <h1 className="text-3xl font-bold tracking-tight text-amber-300">
              Saree Stylist <span className="text-white">AI</span>
          </h1>
          <p className="text-slate-400 mt-1">Generate stunning, high-resolution catalog images in seconds.</p>
      </header>
      <main className="p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <ControlPanel />
            <ImageDisplay />
        </div>
      </main>
      <footer className="text-center p-4 text-xs text-slate-600 mt-8">
        <p>Powered by Google Gemini. Images are AI-generated.</p>
      </footer>
    </div>
  );
};

export default App;
