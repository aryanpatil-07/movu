import React from 'react';

export const MobilityWaves: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <svg 
      viewBox="0 0 1000 300" 
      className={className} 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="1.5"
      strokeLinecap="round" 
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Wave 1 - Back */}
      <path d="M 0 150 Q 250 50 500 150 T 1000 150" opacity="0.1" strokeWidth="2" />
      
      {/* Wave 2 - Middle */}
      <path d="M 0 200 Q 250 100 500 200 T 1000 200" opacity="0.3" strokeWidth="3" />
      
      {/* Wave 3 - Front */}
      <path d="M 0 250 Q 250 150 500 250 T 1000 250" opacity="0.5" strokeWidth="4" />
      
      {/* Speed Lines / Flow */}
      <path d="M 100 100 L 200 100" opacity="0.2" strokeDasharray="10 10" />
      <path d="M 300 50 L 450 50" opacity="0.2" strokeDasharray="10 10" />
      <path d="M 600 100 L 800 100" opacity="0.2" strokeDasharray="10 10" />
      <path d="M 850 50 L 950 50" opacity="0.2" strokeDasharray="10 10" />
    </svg>
  );
};
