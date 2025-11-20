
import React, { useState, useCallback, useRef, useEffect } from 'react';
import Header from './components/Header';
import ControlBar from './components/ControlBar';
import TextArea from './components/TextArea';
import FileUploader from './components/FileUploader';
import KatrinaChat from './components/KatrinaChat';
import VocabularyBuilder from './components/VocabularyBuilder';
import HistorySidebar from './components/HistorySidebar';
import { translateTextStream, translateDocument } from './services/geminiService';
import { LanguageCode, TranslationMode, SavedSession } from './types';
import { List, Network, BookOpen, Save } from 'lucide-react';

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

// Helper to map LanguageCode to BCP 47 tags for Web Speech API
const getSpeechLocale = (lang: LanguageCode): string => {
  switch (lang) {
    case LanguageCode.ZH: return 'zh-CN';
    case LanguageCode.EN: return 'en-US';
    case LanguageCode.JA: return 'ja-JP';
    case LanguageCode.KO: return 'ko-KR';
    case LanguageCode.FR: return 'fr-FR';
    case LanguageCode.ES: return 'es-ES';
    case LanguageCode.DE: return 'de-DE';
    case LanguageCode.RU: return 'ru-RU';
    case LanguageCode.IT: return 'it-IT';
    case LanguageCode.PT: return 'pt-PT';
    default: return 'en-US';
  }
};

const App: React.FC = () => {
  // --- State ---
  const [mode, setMode] = useState<TranslationMode>('TEXT');
  
  // Language State
  const [sourceLang, setSourceLang] = useState<LanguageCode>(LanguageCode.ZH);
  const [targetLang, setTargetLang] = useState<LanguageCode>(LanguageCode.EN);
  
  const [autoPlay, setAutoPlay] = useState<boolean>(true);
  const [isKatrinaOpen, setIsKatrinaOpen] = useState<boolean>(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  
  // Content State
  const [inputText, setInputText] = useState<string>('');
  const [translatedText, setTranslatedText] = useState<string>('');
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  
  // Document State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [docTranslation, setDocTranslation] = useState<string>('');

  // History State
  const [history, setHistory] = useState<SavedSession[]>(() => {
    const saved = localStorage.getItem('translation_history');
    return saved ? JSON.parse(saved) : [];
  });

  // Voice State
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isPlayingSource, setIsPlayingSource] = useState<boolean>(false);
  const [isPlayingTarget, setIsPlayingTarget] = useState<boolean>(false);

  // Refs
  const recognitionRef = useRef<any>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSpokenTranslationRef = useRef<string>('');
  const quickActionRef = useRef<string>(''); // To pass prompt to Katrina

  const activeContext = mode === 'TEXT' ? translatedText : mode === 'DOCUMENT' ? docTranslation : "Vocabulary Builder Active";

  useEffect(() => {
    localStorage.setItem('translation_history', JSON.stringify(history));
  }, [history]);

  // --- Methods ---

  const saveToHistory = () => {
    if (!inputText && !docTranslation) return;
    const newSession: SavedSession = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      sourceText: mode === 'TEXT' ? inputText : (selectedFile?.name || 'Document'),
      targetText: mode === 'TEXT' ? translatedText : docTranslation,
      sourceLang,
      targetLang,
      mode
    };
    setHistory(prev => [newSession, ...prev]);
  };

  const restoreSession = (session: SavedSession) => {
    setMode(session.mode);
    setSourceLang(session.sourceLang);
    setTargetLang(session.targetLang);

    if (session.mode === 'TEXT') {
      setInputText(session.sourceText);
      setTranslatedText(session.targetText);
    } else {
      // Document restore is tricky without file, we just show text
      setDocTranslation(session.targetText);
    }
    setIsHistoryOpen(false);
  };

  const performStreamingTranslation = useCallback(async (text: string, src: LanguageCode, tgt: LanguageCode, isFromVoice: boolean = false) => {
    if (!text.trim()) {
      setTranslatedText('');
      setIsTranslating(false);
      return;
    }
    setIsTranslating(true);
    if (!isFromVoice) setTranslatedText(''); 
    
    try {
      const stream = await translateTextStream(text, src, tgt);
      if (!stream) { setIsTranslating(false); return; }

      let fullText = '';
      for await (const chunk of stream) {
        const chunkText = chunk.text || '';
        fullText += chunkText;
        setTranslatedText(prev => isFromVoice ? fullText : prev + chunkText);
      }
      if (isFromVoice && autoPlay && fullText) handleAutoSpeak(fullText, tgt);
    } catch (error) {
      console.error("Translation failed", error);
    } finally {
      setIsTranslating(false);
    }
  }, [autoPlay]);

  const handleAutoSpeak = (currentFullText: string, lang: LanguageCode) => {
    const previous = lastSpokenTranslationRef.current;
    if (currentFullText !== previous) {
       if (currentFullText.startsWith(previous) && previous.length > 0) {
          const newPart = currentFullText.slice(previous.length).trim();
          if (newPart.length > 0) {
            speakText(newPart, lang, false);
            lastSpokenTranslationRef.current = currentFullText;
          }
       } else {
          speakText(currentFullText, lang, false);
          lastSpokenTranslationRef.current = currentFullText;
       }
    }
  };

  const handleFileTranslate = async () => {
    if (!selectedFile) return;
    setIsTranslating(true);
    setDocTranslation('');
    try {
      const reader = new FileReader();
      reader.readAsDataURL(selectedFile);
      reader.onloadend = async () => {
        const base64Data = (reader.result as string).split(',')[1];
        const mimeType = selectedFile.type;
        const result = await translateDocument(base64Data, mimeType, sourceLang, targetLang);
        setDocTranslation(result);
        setIsTranslating(false);
        // Auto save document translation to history
        setHistory(prev => [{
           id: Date.now().toString(),
           timestamp: Date.now(),
           sourceText: selectedFile.name,
           targetText: result.substring(0, 100) + "...",
           sourceLang, targetLang, mode: 'DOCUMENT'
        }, ...prev]);
      };
    } catch (e) {
      console.error(e);
      setDocTranslation("Error translating file.");
      setIsTranslating(false);
    }
  };

  const handleInputChange = (text: string) => {
    setInputText(text);
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    if (!text.trim()) { setTranslatedText(''); setIsTranslating(false); return; }
    debounceTimerRef.current = setTimeout(() => {
      setTranslatedText(''); 
      performStreamingTranslation(text, sourceLang, targetLang, false);
    }, 400);
  };

  const toggleListening = () => { isListening ? stopListening() : startListening(); };

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { alert("Browser not supported"); return; }
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    // Use the helper to map the current Source Language to a BCP 47 tag
    recognition.lang = getSpeechLocale(sourceLang);
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      let interimTranscript = '';
      for (let i = 0; i < event.results.length; ++i) {
        if (event.results[i].isFinal) finalTranscript += event.results[i][0].transcript;
        else interimTranscript += event.results[i][0].transcript;
      }
      const combinedText = finalTranscript + interimTranscript;
      setInputText(combinedText);
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      const isFinal = event.results[event.results.length - 1]?.isFinal;
      if (isFinal) performStreamingTranslation(combinedText, sourceLang, targetLang, true);
      else debounceTimerRef.current = setTimeout(() => performStreamingTranslation(combinedText, sourceLang, targetLang, true), 600);
    };
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };
  const stopListening = () => { if (recognitionRef.current) recognitionRef.current.stop(); };

  const speakText = (text: string, lang: LanguageCode, isSource: boolean) => {
    if (!text) return;
    window.speechSynthesis.cancel();
    setIsPlayingSource(false); setIsPlayingTarget(false);
    const utterance = new SpeechSynthesisUtterance(text);
    // Use helper to map lang to locale
    utterance.lang = getSpeechLocale(lang);
    utterance.onstart = () => isSource ? setIsPlayingSource(true) : setIsPlayingTarget(true);
    utterance.onend = () => { setIsPlayingSource(false); setIsPlayingTarget(false); };
    window.speechSynthesis.speak(utterance);
  };

  const handleSwap = () => {
    window.speechSynthesis.cancel(); stopListening();
    // Swap the languages
    const temp = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(temp);

    // Swap text if in text mode
    if (mode === 'TEXT') {
      const i = inputText; const o = translatedText;
      setInputText(o); setTranslatedText(i);
    }
  };

  const triggerOneClickAction = (prompt: string) => {
    setIsKatrinaOpen(true);
    setTimeout(() => {
       quickActionRef.current = prompt;
    }, 100);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 relative overflow-hidden font-sans">
      <HistorySidebar 
        isOpen={isHistoryOpen} 
        onClose={() => setIsHistoryOpen(false)} 
        history={history} 
        onSelectSession={restoreSession}
        onDeleteSession={(id) => setHistory(prev => prev.filter(i => i.id !== id))}
      />
      
      <Header onToggleKatrina={() => setIsKatrinaOpen(!isKatrinaOpen)} isKatrinaOpen={isKatrinaOpen} />
      <button 
         onClick={() => setIsHistoryOpen(true)}
         className="absolute top-[76px] left-0 bg-white p-2 rounded-r-lg shadow-md border border-l-0 border-slate-200 text-slate-500 hover:text-indigo-600 z-30 transition-transform hover:translate-x-1"
      >
         <span className="writing-mode-vertical text-xs font-bold tracking-widest">HISTORY</span>
      </button>

      <div className="flex flex-1 relative overflow-hidden">
        <main className={`flex-1 flex flex-col max-w-7xl mx-auto w-full p-4 sm:p-6 lg:p-8 overflow-hidden transition-all duration-300 ${isKatrinaOpen ? 'pr-[400px] md:pr-4 lg:pr-8' : ''}`}>
          <ControlBar 
            sourceLang={sourceLang}
            targetLang={targetLang}
            onSourceChange={setSourceLang}
            onTargetChange={setTargetLang}
            onSwap={handleSwap} 
            autoPlay={autoPlay} 
            onToggleAutoPlay={() => setAutoPlay(!autoPlay)} 
            mode={mode} 
            onModeChange={setMode}
          />
          
          {mode === 'TEXT' && (
            <div className="flex-1 flex flex-col md:flex-row gap-4 min-h-0">
              <div className="flex-1 h-[40vh] md:h-auto min-h-0 flex flex-col gap-2">
                <TextArea
                  label={`${sourceLang} (输入)`}
                  value={inputText}
                  onChange={handleInputChange}
                  placeholder={sourceLang === LanguageCode.ZH ? "点击麦克风说话..." : "Type or speak here..."}
                  onMicClick={toggleListening}
                  isListening={isListening}
                  onPlayClick={() => speakText(inputText, sourceLang, true)}
                  isPlaying={isPlayingSource}
                />
              </div>
              <div className="flex-1 h-[40vh] md:h-auto min-h-0 flex flex-col gap-2">
                <div className="flex-1 relative">
                  <TextArea
                    label={`${targetLang} (结果)`}
                    value={translatedText}
                    readOnly={true}
                    isLoading={isTranslating}
                    placeholder="翻译结果..."
                    onPlayClick={() => speakText(translatedText, targetLang, false)}
                    isPlaying={isPlayingTarget}
                  />
                </div>
                {/* One Click Action Bar */}
                <div className="bg-white rounded-xl border border-slate-200 p-2 flex items-center gap-2 shadow-sm">
                   <span className="text-xs font-bold text-slate-400 px-2 uppercase">AI 助手:</span>
                   <button onClick={() => triggerOneClickAction("请总结以上翻译内容")} className="flex items-center gap-1 px-3 py-1.5 bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 rounded-lg text-xs font-medium transition-colors"><List size={14}/> 摘要</button>
                   <button onClick={() => triggerOneClickAction("请将以上内容整理为思维导图结构")} className="flex items-center gap-1 px-3 py-1.5 bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 rounded-lg text-xs font-medium transition-colors"><Network size={14}/> 思维导图</button>
                   <button onClick={() => triggerOneClickAction("请整理为学习笔记")} className="flex items-center gap-1 px-3 py-1.5 bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 rounded-lg text-xs font-medium transition-colors"><BookOpen size={14}/> 笔记</button>
                   <div className="flex-1"></div>
                   <button onClick={saveToHistory} className="p-1.5 text-slate-400 hover:text-indigo-600" title="Save to History"><Save size={16}/></button>
                </div>
              </div>
            </div>
          )}
          
          {mode === 'DOCUMENT' && (
            <div className="flex-1 flex flex-col gap-4 min-h-0 overflow-y-auto">
               <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-slate-800">文档 / 图片 翻译</h2>
                    <div className="text-sm text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                      {sourceLang} <span className="mx-1">→</span> {targetLang}
                    </div>
                  </div>
                  <FileUploader onFileSelect={setSelectedFile} selectedFile={selectedFile} onClear={() => { setSelectedFile(null); setDocTranslation(''); }} isLoading={isTranslating} />
                  {selectedFile && !isTranslating && !docTranslation && (
                    <button onClick={handleFileTranslate} className="mt-4 w-full bg-primary text-white py-3 rounded-xl font-semibold hover:bg-primary/90 transition-colors shadow-md">开始翻译</button>
                  )}
               </div>
               {(docTranslation || isTranslating) && (
                 <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
                    <div className="p-4 border-b border-slate-100 bg-slate-50 font-medium text-slate-700 flex justify-between items-center">
                      <span>翻译结果 ({targetLang})</span>
                      <button onClick={() => navigator.clipboard.writeText(docTranslation)} className="text-sm text-primary hover:underline">复制</button>
                    </div>
                    <div className="flex-1 p-6 overflow-y-auto prose prose-slate max-w-none whitespace-pre-wrap text-slate-800 leading-relaxed">
                      {isTranslating ? <div className="flex flex-col items-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-2"></div><p className="text-slate-400">正在识别并翻译...</p></div> : docTranslation}
                    </div>
                    {/* One Click Action Bar for Doc */}
                    <div className="bg-slate-50 border-t border-slate-200 p-2 flex items-center gap-2">
                       <button onClick={() => triggerOneClickAction("总结这篇文档")} className="flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-200 text-slate-600 hover:text-indigo-600 rounded-lg text-xs font-medium"><List size={14}/> 总结文档</button>
                       <button onClick={() => triggerOneClickAction("提取文档中的关键点")} className="flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-200 text-slate-600 hover:text-indigo-600 rounded-lg text-xs font-medium"><Network size={14}/> 提取重点</button>
                    </div>
                 </div>
               )}
            </div>
          )}

          {mode === 'LEARN' && <div className="flex-1 h-full min-h-0"><VocabularyBuilder /></div>}
          <div className="mt-6 text-center text-slate-400 text-xs"><p>Powered by Google Gemini 2.5 Flash & Imagen.</p></div>
        </main>
        <KatrinaChat contextText={activeContext} isOpen={isKatrinaOpen} onClose={() => setIsKatrinaOpen(false)} initialPrompt={quickActionRef.current} />
      </div>
    </div>
  );
};

export default App;
