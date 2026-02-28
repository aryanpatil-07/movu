import React from 'react';

export const TimeClock: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <svg 
      viewBox="0 0 200 200" 
      className={className} 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="1.5"
      strokeLinecap="round" 
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Outer Dial */}
      <circle cx="100" cy="100" r="90" strokeWidth="2" opacity="0.4" />
      <circle cx="100" cy="100" r="80" strokeWidth="1" opacity="0.2" strokeDasharray="4 8" />
      
      {/* Inner Mechanics / Gears hint */}
      <circle cx="100" cy="100" r="40" strokeWidth="1" opacity="0.1" />
      <path d="M 100 60 L 100 70 M 100 130 L 100 140 M 60 100 L 70 100 M 130 100 L 140 100" opacity="0.2" />
      
      {/* Clock Hands */}
      <path d="M 100 100 L 100 30" strokeWidth="3" opacity="0.6" /> {/* Minute hand */}
      <path d="M 100 100 L 140 140" strokeWidth="4" opacity="0.8" /> {/* Hour hand */}
      
      {/* Center Pin */}
      <circle cx="100" cy="100" r="6" fill="currentColor" opacity="0.8" />
      
      {/* Abstract flow lines representing timing/coordination */}
      <path d="M 10 100 Q 50 20 100 10" strokeWidth="1" opacity="0.3" strokeDasharray="6 6" />
      <path d="M 190 100 Q 150 180 100 190" strokeWidth="1" opacity="0.3" strokeDasharray="6 6" />
    </svg>
  );
};
