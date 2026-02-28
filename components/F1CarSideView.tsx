import React from 'react';

export const F1CarSideView: React.FC<{ className?: string }> = ({ className }) => {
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
      {/* Front Wing */}
      <path d="M 30 250 L 120 250 L 140 210 L 30 230 Z" />
      <path d="M 30 240 L 130 240" opacity="0.5" />
      <path d="M 30 235 L 135 235" opacity="0.5" />
      
      {/* Nose & Chassis */}
      <path d="M 130 220 Q 180 210 250 180 Q 320 150 400 150" />
      <path d="M 130 220 L 250 200" opacity="0.5" /> {/* Lower nose line */}
      
      {/* Halo & Cockpit */}
      <path d="M 380 150 Q 420 120 460 120 L 490 150" strokeWidth="2.5" />
      <path d="M 400 150 Q 420 165 450 165 L 480 165" />
      
      {/* Airbox & Engine Cover */}
      <path d="M 470 150 L 480 90 Q 500 80 520 80 Q 550 80 570 110 Q 650 140 750 160 L 850 160" />
      
      {/* Shark Fin */}
      <path d="M 540 90 L 830 90 L 840 160" />
      
      {/* Sidepod */}
      <path d="M 320 180 Q 380 180 450 190 Q 550 220 680 200 Q 750 190 800 180" />
      <path d="M 400 170 Q 500 170 600 180" opacity="0.5" /> {/* Sidepod character line */}
      
      {/* Floor & Bargeboards */}
      <path d="M 260 250 L 740 250 Q 780 250 800 220" strokeWidth="2.5" />
      <path d="M 260 250 L 260 220 L 320 220" />
      <path d="M 320 250 L 320 220" />
      
      {/* Rear Wing */}
      <path d="M 850 180 L 830 70 L 970 70 L 970 180 Z" strokeWidth="1.5" />
      <path d="M 835 90 L 970 90" strokeWidth="2.5" />
      <path d="M 840 110 L 970 110" strokeWidth="2.5" />
      <path d="M 845 130 L 970 130" strokeWidth="1.5" opacity="0.5" />
      
      {/* Wheels */}
      {/* Front Wheel */}
      <circle cx="200" cy="220" r="60" strokeWidth="3" />
      <circle cx="200" cy="220" r="35" strokeWidth="1.5" opacity="0.8" />
      <circle cx="200" cy="220" r="12" strokeWidth="1.5" />
      
      {/* Rear Wheel */}
      <circle cx="800" cy="220" r="60" strokeWidth="3" />
      <circle cx="800" cy="220" r="35" strokeWidth="1.5" opacity="0.8" />
      <circle cx="800" cy="220" r="12" strokeWidth="1.5" />
      
      {/* Suspension lines */}
      <path d="M 250 180 L 200 220" opacity="0.5" strokeWidth="1.5" />
      <path d="M 300 160 L 200 220" opacity="0.5" strokeWidth="1.5" />
      <path d="M 720 180 L 800 220" opacity="0.5" strokeWidth="1.5" />
      <path d="M 750 160 L 800 220" opacity="0.5" strokeWidth="1.5" />
    </svg>
  );
};
