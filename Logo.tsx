import React from 'react';

interface LogoProps {
  size?: number;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ size = 40, className = "" }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 40 40" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg" 
    className={className}
    role="img"
    aria-label="Katrina App Logo"
  >
    {/* Background color changed to soft pastel pink (#FFB6C1) */}
    <rect width="40" height="40" rx="12" fill="#FFB6C1" />
    
    {/* Abstract K shape constructed from translation/data flow lines */}
    <path 
      d="M12 10V30" 
      stroke="white" 
      strokeWidth="4" 
      strokeLinecap="round" 
      className="stroke-white"
    />
    <path 
      d="M28 10L16 20L28 30" 
      stroke="white" 
      strokeWidth="4" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className="stroke-white"
    />
    
    {/* The AI Spark / Notification Dot */}
    <circle cx="32" cy="8" r="3" className="fill-green-400 animate-pulse" />
    
    {/* Subtle Shine Effect */}
    <path 
        d="M0 0C20 0 40 0 40 0V20C40 20 25 5 0 20V0Z" 
        fill="white" 
        fillOpacity="0.05"
    />
  </svg>
);

export default Logo;