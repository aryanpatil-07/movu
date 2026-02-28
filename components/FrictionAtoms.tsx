import React from 'react';

export const FrictionAtoms: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <svg 
      viewBox="0 0 200 100" 
      className={className} 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2"
      strokeLinecap="round" 
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Top Layer moving right */}
      <g opacity="0.6">
        <circle cx="40" cy="30" r="8" />
        <path d="M 55 30 L 80 30" strokeDasharray="4 4" />
        <circle cx="100" cy="30" r="8" />
        <path d="M 115 30 L 140 30" strokeDasharray="4 4" />
        <circle cx="160" cy="30" r="8" />
      </g>
      
      {/* Bottom Layer moving left */}
      <g opacity="0.6">
        <circle cx="40" cy="70" r="8" />
        <path d="M 25 70 L 0 70" strokeDasharray="4 4" />
        <circle cx="100" cy="70" r="8" />
        <path d="M 85 70 L 60 70" strokeDasharray="4 4" />
        <circle cx="160" cy="70" r="8" />
        <path d="M 145 70 L 120 70" strokeDasharray="4 4" />
      </g>

      {/* Friction Sparks / Interaction between layers */}
      <g opacity="0.8" stroke="currentColor" strokeWidth="1.5">
        <path d="M 70 45 L 65 55" />
        <path d="M 75 50 L 85 45" />
        <path d="M 130 45 L 125 55" />
        <path d="M 135 50 L 145 45" />
      </g>
    </svg>
  );
};
