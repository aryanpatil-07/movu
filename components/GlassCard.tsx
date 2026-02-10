import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: boolean;
  active?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, className = '', hoverEffect = false, active = false }) => {
  return (
    <div className={`
      relative backdrop-blur-xl rounded-2xl p-6 transition-all duration-300
      border
      ${active 
        ? 'bg-midnight-800/80 border-cyan-500/30 shadow-glow-cyan' 
        : 'bg-midnight-800/40 border-white/5 shadow-xl'
      }
      ${hoverEffect ? 'hover:bg-midnight-800/60 hover:border-white/10 hover:translate-y-[-2px]' : ''}
      ${className}
    `}>
      {/* Subtle top inner highlight for depth */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none" />
      
      {children}
    </div>
  );
};