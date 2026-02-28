import React, { useEffect, useState } from 'react';
import { GoogleGenAI } from "@google/genai";

const GENERATION_PROMPT = `Cinematic silhouette of an athletic runner sprinting forward, dynamic motion pose, dark teal and midnight blue atmospheric background, subtle speed lines and motion blur, high contrast, professional digital art, clean composition for website hero background, 8k resolution, no text, no watermark, centered subject`;

export const HeroRunner: React.FC = () => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const generateHeroImage = async () => {
      // Check local storage first to avoid re-generation
      const cachedImage = localStorage.getItem('movu_hero_runner_img_v2');
      if (cachedImage) {
        setImageUrl(cachedImage);
        setLoading(false);
        return;
      }

      try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
          console.warn('Gemini API Key missing for image generation');
          setLoading(false);
          return;
        }

        const ai = new GoogleGenAI({ apiKey });
        
        // Use the high-quality image model for this specific request
        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-image-preview',
          contents: {
            parts: [{ text: GENERATION_PROMPT }],
          },
          config: {
            imageConfig: {
              aspectRatio: "16:9",
              imageSize: "2K"
            }
          }
        });

        // Extract image from response
        for (const part of response.candidates?.[0]?.content?.parts || []) {
          if (part.inlineData) {
            const base64String = part.inlineData.data;
            const mimeType = part.inlineData.mimeType || 'image/png';
            const url = `data:${mimeType};base64,${base64String}`;
            
            setImageUrl(url);
            localStorage.setItem('movu_hero_runner_img_v2', url);
            break;
          }
        }
      } catch (error) {
        console.error('Failed to generate hero image:', error);
      } finally {
        setLoading(false);
      }
    };

    generateHeroImage();
  }, []);

  if (loading) {
    // Show the constructed SVG silhouette as a placeholder while loading
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0 flex items-center justify-center animate-pulse">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/20 blur-[100px] rounded-full" />
        <div className="relative w-[500px] h-[500px] transform translate-y-4 scale-125 opacity-50">
           {/* Simple placeholder SVG */}
           <svg viewBox="0 0 400 400" className="w-full h-full">
             <circle cx="200" cy="140" r="22" fill="#020617" />
             <path d="M 175 160 L 225 160 L 215 240 L 185 240 Z" fill="#020617" />
           </svg>
        </div>
      </div>
    );
  }

  if (!imageUrl) {
    // Fallback if generation fails (keep the previous SVG implementation)
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0 flex items-center justify-center">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/40 blur-[120px] rounded-full mix-blend-screen" />
        <div className="relative w-[500px] h-[500px] transform translate-y-4 scale-125 opacity-90">
          <svg viewBox="0 0 400 400" className="w-full h-full drop-shadow-2xl">
             <g transform="translate(200, 200) rotate(-15)">
               <circle cx="0" cy="-60" r="22" fill="#020617" />
               <path d="M -25 -40 L 25 -40 L 15 40 L -15 40 Z" fill="#020617" />
               <path d="M 20 -35 L 50 -20 L 70 -40" fill="none" stroke="#020617" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
               <path d="M -20 -35 L -50 -20 L -70 -10" fill="none" stroke="#020617" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
               <path d="M 10 35 L 40 50 L 30 90" fill="none" stroke="#020617" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
               <path d="M -10 35 L -30 70 L -50 110" fill="none" stroke="#020617" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
             </g>
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0 flex items-center justify-center">
      <div className="relative w-full h-full max-w-[1920px] max-h-[1080px] flex items-center justify-center">
        {/* 
          Display the generated image.
          We use mix-blend-mode to ensure the dark parts of the image blend seamlessly 
          with the dark background if needed, or just display it as is.
          Given the prompt asks for a "clean UI-ready hero background", we can display it directly.
        */}
        <img 
          src={imageUrl} 
          alt="Futuristic Runner Silhouette" 
          className="w-full h-full object-cover opacity-90 mix-blend-lighten"
          referrerPolicy="no-referrer"
        />
        
        {/* Overlay gradient to ensure text readability if the image is too bright in center */}
        <div className="absolute inset-0 bg-gradient-to-t from-midnight-950 via-transparent to-midnight-950 opacity-60" />
      </div>
    </div>
  );
};
