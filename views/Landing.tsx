import React from 'react';
import { Button } from '../components/Button';
import { AppMode } from '../types';
import { motion } from 'framer-motion';

const MotionDiv = motion.div as any;

interface LandingProps {
  onSetMode: (mode: AppMode) => void;
}

export const Landing: React.FC<LandingProps> = ({ onSetMode }) => {
  return (
    <div className="h-full flex flex-col items-center justify-center p-6 relative overflow-hidden">
      
      {/* Background Blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-indigo-600/20 rounded-full blur-[100px] animate-blob mix-blend-screen" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-rose-500/20 rounded-full blur-[100px] animate-blob animation-delay-2000 mix-blend-screen" />
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-teal-500/20 rounded-full blur-[100px] animate-blob animation-delay-4000 mix-blend-screen" />

      <MotionDiv 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center z-10 space-y-8 max-w-lg"
      >
        <div className="space-y-2">
          <h1 className="text-7xl font-extrabold tracking-tighter text-white">
            movu<span className="text-teal-400">.</span>
          </h1>
          <p className="text-xl text-slate-400 font-light">
            Kill the Queue. <span className="text-indigo-400 font-medium">Own your time.</span>
          </p>
        </div>

        <div className="grid gap-4 w-full">
          <Button 
            size="lg" 
            fullWidth 
            onClick={() => onSetMode(AppMode.COMMUTER)}
            className="group relative overflow-hidden"
          >
            <span className="relative z-10">Launch Commuter App</span>
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </Button>

          <Button 
            variant="outline" 
            size="lg" 
            fullWidth 
            onClick={() => onSetMode(AppMode.DASHBOARD)}
          >
            City Operations View
          </Button>
        </div>

        <div className="pt-8 flex justify-center gap-8 opacity-50">
           <div className="text-center">
             <div className="text-2xl font-bold text-white">20%</div>
             <div className="text-xs text-slate-400 uppercase tracking-widest">Efficiency</div>
           </div>
           <div className="text-center">
             <div className="text-2xl font-bold text-white">0m</div>
             <div className="text-xs text-slate-400 uppercase tracking-widest">Wait Time</div>
           </div>
           <div className="text-center">
             <div className="text-2xl font-bold text-white">100%</div>
             <div className="text-xs text-slate-400 uppercase tracking-widest">Flow</div>
           </div>
        </div>
      </MotionDiv>
    </div>
  );
};