
import React from 'react';
import { ArrowRightLeft, Volume2, VolumeX, Type, FileText, Image as ImageIcon, GraduationCap, ChevronDown } from 'lucide-react';
import { LanguageCode, TranslationMode } from '../types';

interface ControlBarProps {
  sourceLang: LanguageCode;
  targetLang: LanguageCode;
  onSourceChange: (lang: LanguageCode) => void;
  onTargetChange: (lang: LanguageCode) => void;
  onSwap: () => void;
  autoPlay: boolean;
  onToggleAutoPlay: () => void;
  mode: TranslationMode;
  onModeChange: (mode: TranslationMode) => void;
}

const ControlBar: React.FC<ControlBarProps> = ({ 
  sourceLang,
  targetLang,
  onSourceChange,
  onTargetChange,
  onSwap, 
  autoPlay, 
  onToggleAutoPlay,
  mode,
  onModeChange
}) => {

  return (
    <div className="flex flex-col gap-4 py-4 shrink-0 relative">
      {/* Mode Switcher */}
      <div className="flex justify-center w-full overflow-x-auto">
        <div className="bg-white/50 p-1 rounded-2xl flex gap-1 shrink-0 shadow-sm border border-slate-100">
          <button
            onClick={() => onModeChange('TEXT')}
            className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              mode === 'TEXT' 
                ? 'bg-indigo-600 text-white shadow-md' 
                : 'text-slate-500 hover:text-indigo-600 hover:bg-white'
            }`}
          >
            <Type size={16} />
            <span className="hidden sm:inline">Text / Voice</span>
            <span className="sm:hidden">Text</span>
          </button>
          <button
            onClick={() => onModeChange('DOCUMENT')}
            className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              mode === 'DOCUMENT' 
                ? 'bg-orange-500 text-white shadow-md' 
                : 'text-slate-500 hover:text-orange-500 hover:bg-white'
            }`}
          >
            <div className="flex items-center gap-1">
              <FileText size={16} />
            </div>
            <span className="hidden sm:inline">Doc / Image</span>
            <span className="sm:hidden">Doc</span>
          </button>
          <button
            onClick={() => onModeChange('LEARN')}
            className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              mode === 'LEARN' 
                ? 'bg-green-600 text-white shadow-md' 
                : 'text-slate-500 hover:text-green-600 hover:bg-white'
            }`}
          >
            <GraduationCap size={16} />
            <span>Learn</span>
          </button>
        </div>
      </div>

      {/* Language Controls (Hidden in Learn Mode) */}
      {mode !== 'LEARN' && (
        <div className="flex items-center justify-center gap-4 animate-in slide-in-from-top-2 duration-300">
          <div className="flex items-center bg-white rounded-full border border-slate-200 shadow-sm px-2 py-1 w-full max-w-2xl z-10 relative hover:shadow-md transition-shadow">
            
            {/* Source Language Selector */}
            <div className="relative flex-1">
              <select 
                value={sourceLang}
                onChange={(e) => onSourceChange(e.target.value as LanguageCode)}
                className="w-full appearance-none bg-transparent py-2 pl-4 pr-8 text-sm font-bold text-slate-700 focus:outline-none cursor-pointer hover:text-indigo-600 transition-colors"
              >
                {Object.values(LanguageCode).map((lang) => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"/>
            </div>
            
            {/* Swap Button */}
            <button 
              onClick={onSwap}
              className="p-2 rounded-full bg-slate-50 hover:bg-indigo-50 text-slate-500 hover:text-indigo-600 border border-slate-200 transition-colors focus:outline-none active:scale-95 shrink-0 group"
              title="Swap languages"
            >
              <ArrowRightLeft size={18} className="group-hover:rotate-180 transition-transform duration-300" />
            </button>
            
            {/* Target Language Selector */}
            <div className="relative flex-1 text-right">
              <select 
                value={targetLang}
                onChange={(e) => onTargetChange(e.target.value as LanguageCode)}
                className="w-full appearance-none bg-transparent py-2 pl-8 pr-4 text-sm font-bold text-slate-700 focus:outline-none cursor-pointer hover:text-indigo-600 transition-colors text-right dir-rtl"
                style={{ direction: 'rtl' }}
              >
                {Object.values(LanguageCode).map((lang) => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"/>
            </div>
          </div>

          {/* Auto-play Toggle - Only visible in Text mode */}
          {mode === 'TEXT' && (
            <button
              onClick={onToggleAutoPlay}
              className={`hidden md:flex absolute right-0 md:right-10 p-2.5 rounded-full border transition-all ${
                autoPlay 
                  ? 'bg-indigo-100 text-indigo-600 border-indigo-200' 
                  : 'bg-white text-slate-400 border-slate-200 hover:bg-slate-50'
              }`}
              title={autoPlay ? "Auto-play translation ON" : "Auto-play translation OFF"}
            >
              {autoPlay ? <Volume2 size={20} /> : <VolumeX size={20} />}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ControlBar;
