import React from 'react';
import { Copy, X, Check, Loader2, Mic, Volume2, Square } from 'lucide-react';

interface TextAreaProps {
  value: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  readOnly?: boolean;
  isLoading?: boolean;
  label: string;
  onMicClick?: () => void;
  isListening?: boolean;
  onPlayClick?: () => void;
  isPlaying?: boolean;
}

const TextArea: React.FC<TextAreaProps> = ({ 
  value, 
  onChange, 
  placeholder, 
  readOnly = false, 
  isLoading = false,
  label,
  onMicClick,
  isListening = false,
  onPlayClick,
  isPlaying = false,
}) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    if (!value) return;
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    if (onChange) onChange('');
  };

  return (
    <div className={`flex flex-col h-full bg-white rounded-2xl shadow-sm border overflow-hidden transition-all group relative ${isListening ? 'border-primary ring-2 ring-primary/20' : 'border-slate-200 focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary/50'}`}>
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-50 bg-slate-50/50">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</span>
          {isListening && (
             <span className="flex h-2 w-2 relative">
               <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
               <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
             </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {isLoading && (
            <span className="text-primary animate-spin mr-2">
              <Loader2 size={14} />
            </span>
          )}

          {/* Play Button */}
          {onPlayClick && value && (
            <button
              onClick={onPlayClick}
              className={`p-1.5 rounded-md transition-colors ${isPlaying ? 'text-primary bg-primary/10' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'}`}
              title="Read Aloud"
            >
              {isPlaying ? <Square size={16} fill="currentColor" /> : <Volume2 size={16} />}
            </button>
          )}
          
          {/* Copy Button */}
          <button 
            onClick={handleCopy}
            disabled={!value}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            title="Copy to clipboard"
          >
            {copied ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
          </button>

          {/* Clear Button (Only for input) */}
          {!readOnly && value && (
            <button 
              onClick={handleClear}
              className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
              title="Clear text"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>
      
      <textarea
        value={value}
        onChange={(e) => onChange && onChange(e.target.value)}
        readOnly={readOnly}
        placeholder={isListening ? "Listening..." : placeholder}
        spellCheck={false}
        className={`w-full h-full resize-none p-5 focus:outline-none text-lg leading-relaxed bg-transparent ${readOnly ? 'text-slate-700' : 'text-slate-900 placeholder:text-slate-300'}`}
      />
      
      <div className="flex items-center justify-between px-4 py-2 border-t border-slate-50">
         {/* Mic Button (Bottom Left) */}
         <div>
          {!readOnly && onMicClick && (
            <button
              onClick={onMicClick}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                isListening 
                  ? 'bg-red-500 text-white shadow-md hover:bg-red-600 animate-pulse' 
                  : 'bg-slate-100 text-slate-600 hover:bg-primary hover:text-white'
              }`}
            >
              <Mic size={14} />
              {isListening ? 'Stop' : 'Voice'}
            </button>
          )}
         </div>

        {/* Character count */}
        {!readOnly && (
          <div className="text-xs text-slate-300">
            {value.length} chars
          </div>
        )}
      </div>
    </div>
  );
};

export default TextArea;