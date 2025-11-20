
import React from 'react';
import { Sparkles } from 'lucide-react';
import Logo from './Logo';
import Mascot from './Mascot';

interface HeaderProps {
  onToggleKatrina: () => void;
  isKatrinaOpen: boolean;
}

const Header: React.FC<HeaderProps> = ({ onToggleKatrina, isKatrinaOpen }) => {
  return (
    <header className="bg-white border-b border-slate-200 py-3 px-4 sm:px-6 flex items-center justify-between shadow-sm shrink-0 z-20 relative">
      <div className="flex items-center gap-3 group">
        <div className="relative">
          <div className="hover:scale-105 transition-transform cursor-pointer">
            <Logo size={42} />
          </div>
          {/* Removed overlay CAT mascot as requested for cleaner look */}
        </div>
        <div className="flex flex-col justify-center">
          <h1 className="text-xl font-black text-slate-800 tracking-tight leading-none flex items-center gap-2">
            Katrina
          </h1>
          <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mt-1">AI Neural Translator</p>
        </div>
      </div>
      
      <div className="flex items-center gap-3">
        <div className="hidden md:block text-[10px] text-slate-400 font-mono bg-slate-50 px-2 py-1 rounded border border-slate-100">
          Model: gemini-2.5-flash
        </div>
        
        <button
          onClick={onToggleKatrina}
          className={`flex items-center gap-2 px-3 py-1.5 pl-4 rounded-full text-sm font-bold transition-all border shadow-sm hover:shadow-md relative overflow-hidden group ${
            isKatrinaOpen
              ? 'bg-indigo-600 text-white border-indigo-600 ring-2 ring-indigo-200'
              : 'bg-white text-indigo-600 border-indigo-100 hover:border-indigo-300 hover:bg-indigo-50'
          }`}
        >
          {/* Katrina Bear Icon embedded in button */}
          <div className="relative w-8 h-8 -ml-1 mr-1">
             <Mascot type="BEAR" size={32} mood="HAPPY" className="absolute top-0 left-0 group-hover:scale-110 transition-transform" />
          </div>
          <span className="hidden sm:inline relative z-10">Ask Katrina</span>
          <span className="sm:hidden relative z-10">AI</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
