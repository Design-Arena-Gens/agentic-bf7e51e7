'use client';

import { useState } from 'react';
import { Upload, Sparkles, Video, CheckCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ProcessingStep {
  id: string;
  name: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  result?: any;
}

export default function Home() {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [steps, setSteps] = useState<ProcessingStep[]>([
    { id: '1', name: 'Upload Brand Assets', status: 'pending' },
    { id: '2', name: 'Analyze Brand (Gemini Vision)', status: 'pending' },
    { id: '3', name: 'Generate Storyline', status: 'pending' },
    { id: '4', name: 'Enhance Images (Neno AI)', status: 'pending' },
    { id: '5', name: 'Generate Scene Videos (Veo 3)', status: 'pending' },
    { id: '6', name: 'Create Voiceover (ElevenLabs)', status: 'pending' },
    { id: '7', name: 'Compose Final Video', status: 'pending' },
  ]);
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const [finalVideo, setFinalVideo] = useState<string | null>(null);
  const [brandContext, setBrandContext] = useState<any>(null);
  const [storyline, setStoryline] = useState<any>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files).slice(0, 3);
      setFiles(selectedFiles);

      const previews = selectedFiles.map(file => URL.createObjectURL(file));
      setPreviewImages(previews);
    }
  };

  const updateStep = (id: string, status: ProcessingStep['status'], result?: any) => {
    setSteps(prev => prev.map(step =>
      step.id === id ? { ...step, status, result } : step
    ));
  };

  const processFiles = async () => {
    if (files.length === 0) return;

    setIsProcessing(true);
    updateStep('1', 'completed');

    try {
      // Step 2: Analyze Brand with Gemini Vision
      updateStep('2', 'processing');
      const formData = new FormData();
      files.forEach(file => formData.append('images', file));

      const analysisRes = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });
      const analysis = await analysisRes.json();
      setBrandContext(analysis);
      updateStep('2', 'completed', analysis);
      await delay(1000);

      // Step 3: Generate Storyline
      updateStep('3', 'processing');
      const storylineRes = await fetch('/api/storyline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brandContext: analysis }),
      });
      const storylineData = await storylineRes.json();
      setStoryline(storylineData);
      updateStep('3', 'completed', storylineData);
      await delay(1000);

      // Step 4: Enhance Images with Neno AI
      updateStep('4', 'processing');
      const enhanceRes = await fetch('/api/enhance', {
        method: 'POST',
        body: formData,
      });
      const enhancedImages = await enhanceRes.json();
      updateStep('4', 'completed', enhancedImages);
      await delay(1000);

      // Step 5: Generate Scene Videos with Veo 3
      updateStep('5', 'processing');
      const videoRes = await fetch('/api/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storyline: storylineData,
          images: enhancedImages
        }),
      });
      const videoData = await videoRes.json();
      updateStep('5', 'completed', videoData);
      await delay(1000);

      // Step 6: Create Voiceover with ElevenLabs
      updateStep('6', 'processing');
      const voiceRes = await fetch('/api/voiceover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ storyline: storylineData }),
      });
      const voiceData = await voiceRes.json();
      updateStep('6', 'completed', voiceData);
      await delay(1000);

      // Step 7: Compose Final Video
      updateStep('7', 'processing');
      const composeRes = await fetch('/api/compose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videos: videoData,
          voiceover: voiceData
        }),
      });
      const finalData = await composeRes.json();
      setFinalVideo(finalData.videoUrl);
      updateStep('7', 'completed', finalData);

    } catch (error) {
      console.error('Processing error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl font-bold mb-4 gradient-text">
            AI MultiScene Ad Automation
          </h1>
          <p className="text-xl text-purple-200">
            Transform your brand images into cinematic ad videos with AI
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass rounded-2xl p-8"
          >
            <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
              <Upload className="w-6 h-6" />
              Upload Brand Assets
            </h2>

            <div className="mb-6">
              <label className="block mb-4">
                <div className="border-2 border-dashed border-purple-400 rounded-xl p-8 text-center cursor-pointer hover:border-purple-300 transition-colors">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                    disabled={isProcessing}
                  />
                  <Sparkles className="w-12 h-12 mx-auto mb-4 text-purple-400" />
                  <p className="text-lg mb-2">Click to upload 1-3 images</p>
                  <p className="text-sm text-purple-300">PNG, JPG up to 10MB each</p>
                </div>
              </label>

              {previewImages.length > 0 && (
                <div className="grid grid-cols-3 gap-4 mb-6">
                  {previewImages.map((src, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="relative rounded-lg overflow-hidden"
                    >
                      <img src={src} alt={`Preview ${idx + 1}`} className="w-full h-32 object-cover" />
                    </motion.div>
                  ))}
                </div>
              )}

              <button
                onClick={processFiles}
                disabled={files.length === 0 || isProcessing}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white font-semibold py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Video className="w-5 h-5" />
                    Generate Ad Video
                  </>
                )}
              </button>
            </div>

            {/* Brand Context Display */}
            {brandContext && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-purple-900/30 rounded-lg p-4 mb-4"
              >
                <h3 className="font-semibold mb-2">Brand Analysis</h3>
                <div className="text-sm space-y-1">
                  <p><strong>Tags:</strong> {brandContext.tags?.join(', ')}</p>
                  <p><strong>Objects:</strong> {brandContext.objects?.join(', ')}</p>
                  <p><strong>Emotion:</strong> {brandContext.emotion}</p>
                </div>
              </motion.div>
            )}

            {/* Storyline Display */}
            {storyline && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-pink-900/30 rounded-lg p-4"
              >
                <h3 className="font-semibold mb-2">Generated Storyline</h3>
                <div className="text-sm space-y-2">
                  {storyline.scenes?.map((scene: any, idx: number) => (
                    <div key={idx} className="border-l-2 border-pink-400 pl-3">
                      <p className="font-medium">{scene.title}</p>
                      <p className="text-purple-200 text-xs">{scene.description}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </motion.div>

          {/* Processing Steps Section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass rounded-2xl p-8"
          >
            <h2 className="text-2xl font-semibold mb-6">Processing Pipeline</h2>

            <div className="space-y-4">
              {steps.map((step, idx) => (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className={`p-4 rounded-xl border-2 ${
                    step.status === 'completed' ? 'border-green-500 bg-green-500/10' :
                    step.status === 'processing' ? 'border-purple-500 bg-purple-500/10 pulse-glow' :
                    step.status === 'error' ? 'border-red-500 bg-red-500/10' :
                    'border-gray-600 bg-gray-600/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {step.status === 'completed' && <CheckCircle className="w-5 h-5 text-green-400" />}
                    {step.status === 'processing' && <Loader2 className="w-5 h-5 text-purple-400 animate-spin" />}
                    {step.status === 'pending' && <div className="w-5 h-5 rounded-full border-2 border-gray-500" />}

                    <div className="flex-1">
                      <p className="font-medium">{step.name}</p>
                      {step.status === 'processing' && (
                        <p className="text-sm text-purple-300 animate-pulse">Processing...</p>
                      )}
                      {step.status === 'completed' && (
                        <p className="text-sm text-green-300">Completed ✓</p>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Final Video Section */}
        <AnimatePresence>
          {finalVideo && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-8 glass rounded-2xl p-8"
            >
              <h2 className="text-3xl font-bold mb-6 text-center gradient-text">
                Your Cinematic Ad is Ready! 🎬
              </h2>
              <div className="max-w-4xl mx-auto">
                <div className="aspect-video bg-black rounded-xl overflow-hidden mb-4">
                  <video
                    src={finalVideo}
                    controls
                    className="w-full h-full"
                    poster="/placeholder-video.jpg"
                  >
                    Your browser does not support the video tag.
                  </video>
                </div>
                <div className="flex gap-4 justify-center">
                  <button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-3 px-8 rounded-xl transition-all">
                    Download Video
                  </button>
                  <button className="bg-white/10 hover:bg-white/20 text-white font-semibold py-3 px-8 rounded-xl transition-all">
                    Share
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
