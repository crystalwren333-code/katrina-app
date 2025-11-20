
import React from 'react';

export type MascotType = 'CAT' | 'OWL' | 'KOALA' | 'DOG' | 'BEAR' | 'PIG';
export type MascotMood = 'HAPPY' | 'SLEEPY' | 'SMART' | 'EXCITED';

interface MascotProps {
  type: MascotType;
  mood?: MascotMood;
  size?: number;
  className?: string;
}

const Mascot: React.FC<MascotProps> = ({ type, mood = 'HAPPY', size = 64, className = "" }) => {
  
  const renderCat = () => (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M20 30L15 10L40 20H60L85 10L80 30C90 40 90 70 80 85C70 100 30 100 20 85C10 70 10 40 20 30Z" fill="#6366F1" />
      <path d="M22 32L18 15L38 24" fill="#4338CA" opacity="0.3"/>
      <path d="M78 32L82 15L62 24" fill="#4338CA" opacity="0.3"/>
      {mood === 'SLEEPY' ? (
        <>
           <path d="M35 55Q40 60 45 55" stroke="white" strokeWidth="3" strokeLinecap="round"/>
           <path d="M55 55Q60 60 65 55" stroke="white" strokeWidth="3" strokeLinecap="round"/>
        </>
      ) : mood === 'SMART' ? (
        <>
          <circle cx="40" cy="50" r="12" fill="white"/>
          <circle cx="60" cy="50" r="12" fill="white"/>
          <circle cx="40" cy="50" r="4" fill="#1E1B4B"/>
          <circle cx="60" cy="50" r="4" fill="#1E1B4B"/>
          <path d="M25 50H55M65 50H95" stroke="#A5B4FC" strokeWidth="2"/>
          <circle cx="40" cy="50" r="14" stroke="#A5B4FC" strokeWidth="2" fill="none"/>
          <circle cx="60" cy="50" r="14" stroke="#A5B4FC" strokeWidth="2" fill="none"/>
        </>
      ) : (
        <>
          <circle cx="35" cy="50" r="5" fill="white"/>
          <circle cx="65" cy="50" r="5" fill="white"/>
        </>
      )}
      <path d="M48 65L50 68L52 65" stroke="white" strokeWidth="2" strokeLinecap="round"/>
      <path d="M50 68V72" stroke="white" strokeWidth="2"/>
      <path d="M40 75Q50 80 60 75" stroke="white" strokeWidth="2" strokeLinecap="round"/>
      <path d="M15 55H25M15 60H28" stroke="white" strokeWidth="2" opacity="0.5"/>
      <path d="M85 55H75M85 60H72" stroke="white" strokeWidth="2" opacity="0.5"/>
    </svg>
  );

  const renderOwl = () => (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M20 30C20 30 10 40 15 70C20 100 80 100 85 70C90 40 80 30 80 30L70 15L50 25L30 15L20 30Z" fill="#10B981"/>
      <path d="M30 90C30 90 35 60 50 60C65 60 70 90 70 90H30Z" fill="#D1FAE5"/>
      <circle cx="35" cy="40" r="12" fill="white" stroke="#047857" strokeWidth="2"/>
      <circle cx="65" cy="40" r="12" fill="white" stroke="#047857" strokeWidth="2"/>
      <circle cx="35" cy="40" r="4" fill="#047857"/>
      <circle cx="65" cy="40" r="4" fill="#047857"/>
      <path d="M45 50L50 58L55 50" fill="#F59E0B"/>
      {mood === 'SMART' && (
         <>
           <path d="M20 15L50 5L80 15L50 25L20 15Z" fill="#1F2937"/>
           <path d="M80 15V30" stroke="#F59E0B" strokeWidth="2"/>
           <circle cx="80" cy="30" r="3" fill="#F59E0B"/>
         </>
      )}
    </svg>
  );

  const renderKoala = () => (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <circle cx="20" cy="35" r="12" fill="#94A3B8"/>
      <circle cx="80" cy="35" r="12" fill="#94A3B8"/>
      <ellipse cx="50" cy="50" rx="35" ry="30" fill="#CBD5E1"/>
      <ellipse cx="50" cy="55" rx="8" ry="12" fill="#475569"/>
      {mood === 'SLEEPY' ? (
        <>
          <path d="M35 45L45 45" stroke="#475569" strokeWidth="3" strokeLinecap="round"/>
          <path d="M55 45L65 45" stroke="#475569" strokeWidth="3" strokeLinecap="round"/>
          <path d="M80 20L90 10" stroke="#94A3B8" strokeWidth="2"/>
          <path d="M85 25L95 15" stroke="#94A3B8" strokeWidth="2"/>
          <path d="M90 30L100 20" stroke="#94A3B8" strokeWidth="2"/>
          <text x="85" y="30" fontSize="14" fill="#94A3B8" fontFamily="sans-serif">z</text>
        </>
      ) : (
        <>
          <circle cx="40" cy="45" r="3" fill="#1E293B"/>
          <circle cx="60" cy="45" r="3" fill="#1E293B"/>
        </>
      )}
    </svg>
  );

  const renderDog = () => (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M30 30C30 10 70 10 70 30V50C70 70 30 70 30 50V30Z" fill="#F59E0B"/>
      <path d="M30 30L10 40L30 50" fill="#D97706"/>
      <path d="M70 30L90 40L70 50" fill="#D97706"/>
      <ellipse cx="50" cy="55" rx="15" ry="10" fill="#FEF3C7"/>
      <circle cx="50" cy="50" r="4" fill="#78350F"/>
      <circle cx="40" cy="40" r="4" fill="white"/>
      <circle cx="40" cy="40" r="2" fill="black"/>
      <circle cx="60" cy="40" r="4" fill="white"/>
      <circle cx="60" cy="40" r="2" fill="black"/>
      {mood === 'EXCITED' ? (
         <>
           <path d="M45 60Q50 65 55 60" stroke="#78350F" strokeWidth="2"/>
           <path d="M48 62Q50 75 52 62" fill="#EF4444"/>
         </>
      ) : (
         <path d="M45 60Q50 63 55 60" stroke="#78350F" strokeWidth="2"/>
      )}
    </svg>
  );

  const renderBear = () => (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      {/* Ears - Darker Caramel */}
      <circle cx="22" cy="25" r="13" fill="#92400E" />
      <circle cx="78" cy="25" r="13" fill="#92400E" />
      <circle cx="22" cy="25" r="7" fill="#F59E0B" opacity="0.5" />
      <circle cx="78" cy="25" r="7" fill="#F59E0B" opacity="0.5" />
      
      {/* Head - Warm Caramel */}
      <circle cx="50" cy="52" r="36" fill="#D97706" />
      
      {/* Pink Bow (Ribbon) on Left Ear area - Soft Pink #FFB6C1 */}
      <g transform="rotate(-10, 68, 22)">
        <path d="M68 22 C 68 22, 82 8, 84 22 C 86 36, 72 30, 72 30 Z" fill="#FFB6C1" />
        <path d="M68 22 C 68 22, 54 8, 52 22 C 50 36, 64 30, 64 30 Z" fill="#FFB6C1" />
        <circle cx="68" cy="22" r="5" fill="#FF9EAF" /> 
      </g>

      {/* Muzzle */}
      <ellipse cx="50" cy="64" rx="15" ry="12" fill="#FEF3C7" />
      <ellipse cx="50" cy="60" rx="5" ry="3" fill="#451A03" />
      
      {/* Eyes - Simple Round Dots, No Lashes */}
      <g transform={mood === 'HAPPY' || mood === 'EXCITED' ? "translate(0,0)" : "translate(0,2)"}>
        <circle cx="34" cy="48" r="4.5" fill="#1E293B" />
        <circle cx="35.5" cy="46.5" r="1.5" fill="white" />
        
        <circle cx="66" cy="48" r="4.5" fill="#1E293B" />
        <circle cx="67.5" cy="46.5" r="1.5" fill="white" />
      </g>

      {/* Mouth */}
      <path d="M50 64 L50 68" stroke="#451A03" strokeWidth="2" strokeLinecap="round" />
      {mood === 'HAPPY' || mood === 'EXCITED' ? (
        <path d="M44 70 Q50 76 56 70" stroke="#451A03" strokeWidth="2" strokeLinecap="round" />
      ) : (
        <path d="M46 72 H54" stroke="#451A03" strokeWidth="2" strokeLinecap="round" />
      )}
      
      {/* Smart Glasses for Learning Mode */}
      {mood === 'SMART' && (
         <g opacity="0.9">
            <circle cx="34" cy="48" r="11" stroke="#FCD34D" strokeWidth="2" fill="white" fillOpacity="0.2"/>
            <circle cx="66" cy="48" r="11" stroke="#FCD34D" strokeWidth="2" fill="white" fillOpacity="0.2"/>
            <path d="M45 48 H 55" stroke="#FCD34D" strokeWidth="2"/>
         </g>
      )}
    </svg>
  );

  const renderPig = () => (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      {/* Ears - Cute Pink Triangles */}
      <path d="M15 42 Q 8 30 25 35 Z" fill="#FBCFE8" />
      <path d="M85 42 Q 92 30 75 35 Z" fill="#FBCFE8" />

      {/* Head - Soft Pink */}
      <circle cx="50" cy="55" r="36" fill="#FBCFE8" />
      
      {/* Baseball Cap (Blue) - Forward Facing, Properly Worn, Covering Top */}
      {/* Dome - Wider and Taller to cover the head top (Head top is at y=19) */}
      <path d="M12 45 Q 50 10 88 45 Z" fill="#3B82F6" />
      
      {/* Brim/Visor - Curved and wide to hug the forehead */}
      <path d="M10 45 Q 50 38 90 45 Q 50 55 10 45 Z" fill="#2563EB" />
      
      {/* Button on top */}
      <circle cx="50" cy="18" r="3" fill="#2563EB" />

      {/* Snout - Oval Darker Pink */}
      <ellipse cx="50" cy="62" rx="13" ry="9" fill="#F9A8D4" />
      <circle cx="46" cy="62" r="2.5" fill="#BE185D" />
      <circle cx="54" cy="62" r="2.5" fill="#BE185D" />

      {/* Eyes - Simple Wide Dots - Adjusted for Hat position */}
      <g transform={mood === 'HAPPY' || mood === 'EXCITED' ? "translate(0,0)" : "translate(0,2)"}>
         <circle cx="36" cy="50" r="4.5" fill="#1E293B" />
         <circle cx="37.5" cy="48.5" r="1.5" fill="white" />
         
         <circle cx="64" cy="50" r="4.5" fill="#1E293B" />
         <circle cx="65.5" cy="48.5" r="1.5" fill="white" />
      </g>

      {/* Mouth */}
      {mood === 'HAPPY' || mood === 'EXCITED' ? (
        <path d="M44 76 Q50 80 56 76" stroke="#BE185D" strokeWidth="2" strokeLinecap="round" />
      ) : (
        <path d="M47 76 H53" stroke="#BE185D" strokeWidth="2" strokeLinecap="round" />
      )}
      
       {/* Smart Glasses for Review Mode */}
      {mood === 'SMART' && (
         <g opacity="0.9">
            <rect x="30" y="47" width="14" height="10" rx="3" stroke="#1E293B" strokeWidth="2" fill="white" fillOpacity="0.2"/>
            <rect x="56" y="47" width="14" height="10" rx="3" stroke="#1E293B" strokeWidth="2" fill="white" fillOpacity="0.2"/>
            <path d="M44 52 H 56" stroke="#1E293B" strokeWidth="2"/>
         </g>
      )}
    </svg>
  );

  switch (type) {
    case 'CAT': return renderCat();
    case 'OWL': return renderOwl();
    case 'KOALA': return renderKoala();
    case 'DOG': return renderDog();
    case 'BEAR': return renderBear();
    case 'PIG': return renderPig();
    default: return renderCat();
  }
};

export default Mascot;
