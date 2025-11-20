import React, { useState, useEffect, useRef } from 'react';
import { ChevronRight, RefreshCw, CheckCircle, XCircle, Volume2, PenTool, Layout, RotateCcw, List, Eye, Book, Upload, Plus, Trash2 } from 'lucide-react';
import { VocabCategory, StudySettings, WordDetails, UserWordProgress, BasicWordInfo, ReviewMode, CustomBook } from '../types';
import { enrichWordDetails, generateMnemonicImage } from '../services/geminiService';
import { PRESET_VOCAB_DB } from '../data/vocabData';
import Mascot from './Mascot';

// --- Components ---

const ProgressBar = ({ current, total }: { current: number, total: number }) => (
  <div className="w-full bg-slate-100 rounded-full h-2 mb-6 overflow-hidden">
    <div className="bg-indigo-600 h-2 rounded-full transition-all duration-500" style={{ width: `${(current / total) * 100}%` }}></div>
  </div>
);

const VocabularyBuilder: React.FC = () => {
  // --- Persistent State ---
  const [settings, setSettings] = useState<StudySettings>(() => {
    const saved = localStorage.getItem('vocab_settings');
    return saved ? JSON.parse(saved) : { dailyNewWords: 20, dailyReviewLimit: 30, currentBookId: VocabCategory.IELTS, isCustomBook: false };
  });

  const [progressMap, setProgressMap] = useState<Record<string, UserWordProgress>>(() => {
    const saved = localStorage.getItem('vocab_progress');
    return saved ? JSON.parse(saved) : {};
  });

  const [customBooks, setCustomBooks] = useState<CustomBook[]>(() => {
    const saved = localStorage.getItem('vocab_custom_books');
    return saved ? JSON.parse(saved) : [];
  });

  // --- View State ---
  const [view, setView] = useState<'DASHBOARD' | 'LEARN' | 'REVIEW' | 'LIST' | 'IMPORT'>('DASHBOARD');
  const [reviewMode, setReviewMode] = useState<ReviewMode>('FLASHCARD');
  const [listTab, setListTab] = useState<'MY_WORDS' | 'ALL_WORDS'>('MY_WORDS');
  
  // --- Session State ---
  const [studyQueue, setStudyQueue] = useState<BasicWordInfo[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isSessionComplete, setIsSessionComplete] = useState(false);
  
  // --- Card Data ---
  const [currentEnriched, setCurrentEnriched] = useState<WordDetails | null>(null);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  
  // --- UI State ---
  const [isFlipped, setIsFlipped] = useState(false);
  const [isEnriching, setIsEnriching] = useState(false);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState<'NONE' | 'CORRECT' | 'WRONG'>('NONE');
  const [showHint, setShowHint] = useState(false);

  // Import UI State
  const [importText, setImportText] = useState('');
  const [importBookName, setImportBookName] = useState('');
  const [importStep, setImportStep] = useState(1);
  const [parsedWords, setParsedWords] = useState<BasicWordInfo[]>([]);

  // Refs
  const inputRef = useRef<HTMLInputElement>(null);

  // --- Persist ---
  useEffect(() => { localStorage.setItem('vocab_settings', JSON.stringify(settings)); }, [settings]);
  useEffect(() => { localStorage.setItem('vocab_progress', JSON.stringify(progressMap)); }, [progressMap]);
  useEffect(() => { localStorage.setItem('vocab_custom_books', JSON.stringify(customBooks)); }, [customBooks]);

  // --- Helpers ---
  const getCurrentBookWords = () => {
    if (settings.isCustomBook) {
      const book = customBooks.find(b => b.id === settings.currentBookId);
      return book ? book.words : [];
    }
    return PRESET_VOCAB_DB[settings.currentBookId as VocabCategory] || [];
  };

  const getProgressStats = (bookId: string) => {
    const words = Object.values(progressMap).filter(p => p.category === bookId);
    const mastered = words.filter(w => w.repetition > 3).length;
    const totalAvailable = settings.isCustomBook 
      ? (customBooks.find(b => b.id === bookId)?.words.length || 0)
      : (PRESET_VOCAB_DB[bookId as VocabCategory]?.length || 0);
    
    return { count: words.length, mastered, learning: words.length - mastered, totalAvailable };
  };

  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    window.speechSynthesis.speak(u);
  };

  // --- Logic: Import ---
  const handleFileRead = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target?.result as string;
      setImportText(content);
      if (!importBookName) setImportBookName(file.name.replace(/\.[^/.]+$/, ""));
    };
    reader.readAsText(file);
  };

  const parseImportText = () => {
    if (!importText.trim()) return;

    let results: BasicWordInfo[] = [];

    // Try JSON first
    try {
      const json = JSON.parse(importText);
      if (Array.isArray(json)) {
        results = json.map(item => ({
          word: item.word || item.term || '',
          definition: item.definition || item.meaning || item.def || '',
          phonetic: item.phonetic || ''
        })).filter(w => w.word);
      }
    } catch (e) {
      // Fallback to TXT (Line by line)
      const lines = importText.split('\n');
      results = lines.map(line => {
        const cleanLine = line.trim();
        if (!cleanLine) return null;
        let parts = cleanLine.split(/[\t]+/);
        if (parts.length < 2) parts = cleanLine.split(/[,，]+/);
        if (parts.length < 2) {
            const firstSpace = cleanLine.indexOf(' ');
            if (firstSpace > 0) {
                parts = [cleanLine.substring(0, firstSpace), cleanLine.substring(firstSpace + 1)];
            } else {
                parts = [cleanLine, ''];
            }
        }
        return {
            word: parts[0].trim(),
            definition: parts[1] ? parts[1].trim() : '自定义单词',
            phonetic: ''
        };
      }).filter(Boolean) as BasicWordInfo[];
    }

    setParsedWords(results);
    setImportStep(2);
  };

  const saveImportedBook = () => {
    const newBook: CustomBook = {
        id: `custom_${Date.now()}`,
        name: importBookName || '未命名词书',
        description: `包含 ${parsedWords.length} 个单词`,
        words: parsedWords,
        createdAt: Date.now()
    };
    setCustomBooks(prev => [...prev, newBook]);
    setSettings({ ...settings, currentBookId: newBook.id, isCustomBook: true });
    setView('DASHBOARD');
    setImportText('');
    setImportBookName('');
    setParsedWords([]);
    setImportStep(1);
  };

  const deleteCustomBook = (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      if (confirm('确定要删除这本词书吗？学习进度将保留，但词书将消失。')) {
          setCustomBooks(prev => prev.filter(b => b.id !== id));
          if (settings.currentBookId === id) {
              setSettings({ ...settings, currentBookId: VocabCategory.IELTS, isCustomBook: false });
          }
      }
  }

  // --- Logic: Start Session ---
  const startLearning = async () => {
    const bookWords = getCurrentBookWords();
    const now = Date.now();
    
    // Review Logic
    const reviewList = (Object.values(progressMap) as UserWordProgress[])
      .filter(p => p.category === settings.currentBookId && p.nextReviewDate <= now)
      .sort((a, b) => a.nextReviewDate - b.nextReviewDate)
      .slice(0, settings.dailyReviewLimit);

    const reviewQueue = reviewList.map(p => {
       const found = bookWords.find(w => w.word === p.word);
       return found || { word: p.word, phonetic: '', definition: '已学单词' };
    });

    // New Words Logic
    let newQueue: BasicWordInfo[] = [];
    const learnedWordsSet = new Set(Object.keys(progressMap));
    const availableNew = bookWords.filter(w => !learnedWordsSet.has(w.word));
    newQueue = availableNew.slice(0, settings.dailyNewWords);

    const queue = [...reviewQueue, ...newQueue];
    if (queue.length === 0) {
      alert("恭喜！今日任务已完成，或者词书中没有新单词了。您可以去导入更多单词！");
      return;
    }

    setStudyQueue(queue);
    setCurrentIndex(0);
    setIsSessionComplete(false);
    setView('LEARN');
    loadCard(queue[0]);
  };

  const startReview = (mode: ReviewMode) => {
    const bookWords = getCurrentBookWords();
    const learnedList = (Object.values(progressMap) as UserWordProgress[])
      .filter(p => p.category === settings.currentBookId)
      .sort((a, b) => a.lastStudied - b.lastStudied);

    if (learnedList.length === 0) {
      alert("还没有学习过单词，请先开始学习！");
      return;
    }

    const reviewWords = learnedList.slice(0, 20).map(p => {
       const found = bookWords.find(w => w.word === p.word);
       return found || { word: p.word, phonetic: '', definition: '已学单词' };
    });

    setStudyQueue(reviewWords);
    setCurrentIndex(0);
    setReviewMode(mode);
    setIsSessionComplete(false);
    setView('REVIEW');
  };

  // --- Logic: Load Card (Learning Mode) ---
  const loadCard = async (basic: BasicWordInfo) => {
    setIsFlipped(false);
    setCurrentEnriched(null);
    setCurrentImage(null);
    setIsEnriching(true);

    try {
      const enriched = await enrichWordDetails(basic);
      setCurrentEnriched(enriched);
      if (enriched.mnemonic.imagePrompt) {
        const img = await generateMnemonicImage(enriched.mnemonic.imagePrompt);
        setCurrentImage(img);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsEnriching(false);
    }
  };

  const handleRate = (quality: number) => {
    const word = studyQueue[currentIndex].word;
    const prev = progressMap[word] || { word, nextReviewDate: 0, interval: 0, repetition: 0, easinessFactor: 2.5, category: settings.currentBookId, lastStudied: 0 };
    let { interval, repetition, easinessFactor } = prev;

    if (quality >= 3) {
      if (repetition === 0) interval = 1;
      else if (repetition === 1) interval = 3;
      else interval = Math.round(interval * easinessFactor);
      repetition++;
    } else {
      repetition = 0;
      interval = 1;
    }
    easinessFactor = Math.max(1.3, easinessFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
    const nextReviewDate = Date.now() + interval * 24 * 3600 * 1000;

    setProgressMap(p => ({ ...p, [word]: { ...prev, nextReviewDate, interval, repetition, easinessFactor, lastStudied: Date.now() } }));
    nextCard();
  };

  const nextCard = () => {
    if (currentIndex >= studyQueue.length - 1) {
      setIsSessionComplete(true);
    } else {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      if (view === 'LEARN') loadCard(studyQueue[nextIdx]);
      else {
        setUserAnswer('');
        setFeedback('NONE');
        setShowHint(false);
        setTimeout(() => inputRef.current?.focus(), 100);
      }
    }
  };

  const checkAnswer = () => {
    const currentWord = studyQueue[currentIndex].word.toLowerCase();
    const input = userAnswer.trim().toLowerCase();
    if (input === currentWord) {
      setFeedback('CORRECT');
      speak("Correct!");
      setTimeout(() => { setFeedback('NONE'); setUserAnswer(''); nextCard(); }, 1000);
    } else {
      setFeedback('WRONG');
      speak("Try again");
    }
  };

  // --- Views ---

  if (view === 'IMPORT') {
      return (
          <div className="h-full p-6 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-y-auto animate-in fade-in relative">
              <Mascot type="CAT" mood="HAPPY" size={100} className="absolute -top-5 -right-5 opacity-10" />
              <div className="max-w-2xl mx-auto">
                  <div className="flex items-center gap-2 mb-6">
                      <button onClick={() => setView('DASHBOARD')} className="text-slate-400 hover:text-slate-600"><ChevronRight className="rotate-180"/></button>
                      <h2 className="text-2xl font-bold text-slate-800">导入词书</h2>
                  </div>
                  {importStep === 1 ? (
                      <div className="space-y-6">
                          <div>
                              <label className="block text-sm font-medium text-slate-700 mb-2">词书名称</label>
                              <input type="text" value={importBookName} onChange={e => setImportBookName(e.target.value)} placeholder="例如：我的考研难词本" className="w-full p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-200 outline-none"/>
                          </div>
                          <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:bg-slate-50 transition-colors relative">
                              <input type="file" accept=".txt,.json,.csv" onChange={handleFileRead} className="absolute inset-0 opacity-0 cursor-pointer" />
                              <Upload className="mx-auto text-slate-400 mb-2" size={32} />
                              <p className="text-slate-600 font-medium">点击上传 TXT / JSON / CSV 文件</p>
                          </div>
                          <div>
                              <label className="block text-sm font-medium text-slate-700 mb-2">或者直接粘贴文本</label>
                              <textarea value={importText} onChange={e => setImportText(e.target.value)} placeholder={"apple 苹果\nbanana 香蕉\n..."} className="w-full h-48 p-4 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-200 outline-none font-mono text-sm"/>
                          </div>
                          <button onClick={parseImportText} disabled={!importText.trim()} className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors disabled:opacity-50">下一步：解析预览</button>
                      </div>
                  ) : (
                      <div className="space-y-6">
                          <div className="flex items-center justify-between">
                              <h3 className="font-bold text-slate-800">解析结果预览 ({parsedWords.length} 词)</h3>
                              <button onClick={() => setImportStep(1)} className="text-sm text-indigo-600 hover:underline">重新编辑</button>
                          </div>
                          <div className="bg-slate-50 rounded-xl border border-slate-200 max-h-96 overflow-y-auto p-4 space-y-2">
                              {parsedWords.slice(0, 100).map((w, i) => (
                                  <div key={i} className="flex justify-between text-sm border-b border-slate-100 pb-1">
                                      <span className="font-bold">{w.word}</span>
                                      <span className="text-slate-500">{w.definition}</span>
                                  </div>
                              ))}
                              {parsedWords.length > 100 && <div className="text-center text-xs text-slate-400 py-2">...还有 {parsedWords.length - 100} 个单词</div>}
                          </div>
                          <button onClick={saveImportedBook} className="w-full py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-colors">确认创建词书</button>
                      </div>
                  )}
              </div>
          </div>
      );
  }

  if (view === 'DASHBOARD') {
    const stats = getProgressStats(settings.currentBookId);
    const currentBookName = settings.isCustomBook ? customBooks.find(b => b.id === settings.currentBookId)?.name : settings.currentBookId.split(' ')[0];

    return (
      <div className="h-full overflow-y-auto p-4 md:p-8 bg-slate-50 animate-in fade-in">
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Stats with Mascot - Bear */}
          <div className="relative bg-white p-6 rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
             <Mascot type="BEAR" mood="SMART" size={120} className="absolute -right-4 -bottom-4 opacity-20" />
             <h2 className="text-xl font-bold text-slate-800 mb-4">学习概览 (Progress)</h2>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative z-10">
               <div className="bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100">
                 <p className="text-indigo-500 text-xs font-bold uppercase tracking-wider mb-1">已掌握</p>
                 <p className="text-3xl font-black text-indigo-700">{stats.mastered}</p>
               </div>
               <div className="bg-orange-50/50 p-4 rounded-2xl border border-orange-100">
                 <p className="text-orange-500 text-xs font-bold uppercase tracking-wider mb-1">词库总量</p>
                 <p className="text-3xl font-black text-orange-700">{stats.totalAvailable}</p>
               </div>
               <div className="bg-green-50/50 p-4 rounded-2xl border border-green-100">
                 <p className="text-green-500 text-xs font-bold uppercase tracking-wider mb-1">当前词书</p>
                 <p className="text-lg font-bold text-green-700 truncate">{currentBookName}</p>
               </div>
             </div>
          </div>

          {/* Book Selection */}
          <div>
             <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-800">我的词书</h2>
                <button onClick={() => setView('IMPORT')} className="flex items-center gap-1 text-sm font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-colors"><Plus size={16}/> 导入新词书</button>
             </div>
             <div className="flex gap-3 overflow-x-auto pb-2">
                {customBooks.length > 0 ? customBooks.map(book => (
                   <button key={book.id} onClick={() => setSettings(s => ({...s, currentBookId: book.id, isCustomBook: true}))} className={`shrink-0 p-4 w-40 rounded-xl border text-left transition-all relative group ${settings.currentBookId === book.id ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white text-slate-600 border-slate-200'}`}>
                      <span className="font-bold text-sm block mb-1 truncate">{book.name}</span>
                      <span className={`text-xs ${settings.currentBookId === book.id ? 'text-indigo-200' : 'text-slate-400'}`}>{book.words.length} words</span>
                      <div onClick={(e) => deleteCustomBook(book.id, e)} className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-red-500 bg-white p-1 rounded-full shadow-sm"><Trash2 size={12}/></div>
                   </button>
                )) : <div className="text-slate-400 text-xs bg-slate-100 p-3 rounded-lg">暂无自建词书，点击右侧导入</div>}
                {Object.values(VocabCategory).map(cat => (
                  <button key={cat} onClick={() => setSettings(s => ({...s, currentBookId: cat, isCustomBook: false}))} className={`shrink-0 p-4 w-40 rounded-xl border text-left transition-all ${(!settings.isCustomBook && settings.currentBookId === cat) ? 'bg-slate-800 text-white border-slate-800 shadow-md' : 'bg-white text-slate-600 border-slate-200'}`}>
                    <span className="font-bold text-sm block mb-1 truncate">{cat.split(' ')[0]}</span>
                    <span className="text-xs opacity-70 block truncate">{cat.split(' ')[1]?.replace(/[()]/g, '')}</span>
                  </button>
                ))}
             </div>
          </div>

          {/* Action Cards - Bear & Pig */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow cursor-pointer relative overflow-hidden group" onClick={startLearning}>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-xl text-slate-800">开始学习</h3>
                  <span className="px-3 py-1 bg-indigo-100 text-indigo-600 rounded-full text-xs font-bold">New: {settings.dailyNewWords}</span>
                </div>
                <p className="text-slate-500 text-sm mb-6 max-w-[200px]">Katrina 老师陪你，通过艾宾浩斯曲线科学记忆。</p>
                <button className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors">Go</button>
              </div>
              <Mascot type="BEAR" mood="HAPPY" size={100} className="absolute -right-4 -bottom-6 opacity-80 group-hover:scale-110 transition-transform" />
            </div>
            
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow relative overflow-hidden group">
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-xl text-slate-800">专项复习</h3>
                  <span className="px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-xs font-bold">CoCo Review</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <button onClick={() => startReview('DICTATION')} className="py-3 bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-blue-600 rounded-xl text-xs font-bold border border-slate-100 flex flex-col items-center gap-1"><Volume2 size={18}/> 听写</button>
                  <button onClick={() => startReview('SPELLING')} className="py-3 bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-blue-600 rounded-xl text-xs font-bold border border-slate-100 flex flex-col items-center gap-1"><PenTool size={18}/> 拼写</button>
                  <button onClick={() => startReview('COMPLETION')} className="py-3 bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-blue-600 rounded-xl text-xs font-bold border border-slate-100 flex flex-col items-center gap-1"><Layout size={18}/> 补全</button>
                </div>
              </div>
              {/* Replaced Dog with Pig (CoCo) for Review Mode */}
              <Mascot type="PIG" mood="EXCITED" size={90} className="absolute -right-2 -bottom-4 opacity-80 group-hover:scale-110 transition-transform" />
            </div>
          </div>

          <button onClick={() => setView('LIST')} className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors mx-auto text-sm font-medium">
             <List size={16}/> 查看当前词书列表
          </button>
        </div>
      </div>
    );
  }

  if (view === 'LIST') {
    const myWords = Object.values(progressMap).filter(p => p.category === settings.currentBookId).sort((a, b) => b.lastStudied - a.lastStudied);
    const allWords = getCurrentBookWords();
    
    return (
      <div className="h-full flex flex-col bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden animate-in slide-in-from-right-4">
         <div className="p-4 border-b border-slate-100 flex flex-col gap-4 bg-slate-50">
            <div className="flex items-center justify-between">
              <button onClick={() => setView('DASHBOARD')} className="text-slate-500 hover:text-indigo-600 flex items-center gap-1 text-sm font-bold">
                <RotateCcw size={16}/> 返回
              </button>
              <h2 className="font-bold text-slate-800">词表预览</h2>
            </div>
            <div className="flex p-1 bg-slate-200 rounded-lg self-center">
              <button onClick={() => setListTab('MY_WORDS')} className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${listTab === 'MY_WORDS' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                学习进度 ({myWords.length})
              </button>
              <button onClick={() => setListTab('ALL_WORDS')} className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${listTab === 'ALL_WORDS' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                整本词书 ({allWords.length})
              </button>
            </div>
         </div>
         <div className="flex-1 overflow-y-auto p-4">
            {listTab === 'MY_WORDS' ? (
              myWords.length > 0 ? myWords.map((p, i) => (
                <div key={i} className="flex items-center justify-between p-3 border-b border-slate-50 hover:bg-slate-50 transition-colors group">
                   <div className="flex items-center gap-4">
                      <button onClick={() => speak(p.word)} className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center hover:bg-indigo-100"><Volume2 size={14}/></button>
                      <div><p className="font-bold text-slate-800">{p.word}</p></div>
                   </div>
                   <span className={`text-[10px] px-2 rounded-full ${p.repetition > 3 ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}`}>{p.repetition > 3 ? '已掌握' : '学习中'}</span>
                </div>
              )) : <div className="flex flex-col items-center justify-center h-64 text-slate-400"><Mascot type="KOALA" mood="SLEEPY" size={80}/><p className="mt-2">暂无记录</p></div>
            ) : (
              allWords.map((w, i) => (
                  <div key={i} className={`flex items-center justify-between p-3 border-b border-slate-50 hover:bg-slate-50 transition-colors`}>
                     <div className="flex items-center gap-4">
                        <button onClick={() => speak(w.word)} className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-indigo-100 hover:text-indigo-600"><Volume2 size={14}/></button>
                        <div>
                           <div className="flex items-center gap-2"><p className="font-bold text-slate-800">{w.word}</p>{w.phonetic && <span className="text-xs text-slate-400 italic">/{w.phonetic}/</span>}</div>
                           <p className="text-sm text-slate-600">{w.definition}</p>
                        </div>
                     </div>
                  </div>
              ))
            )}
         </div>
      </div>
    )
  }

  if (isSessionComplete) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 bg-white rounded-2xl shadow-sm border border-slate-200 text-center animate-in zoom-in-95 relative overflow-hidden">
        <div className="flex items-end justify-center gap-4 mb-6">
           <Mascot type="BEAR" mood="EXCITED" size={120} className="animate-bounce" />
           <Mascot type="PIG" mood="EXCITED" size={100} className="animate-bounce delay-100" />
        </div>
        <h2 className="text-3xl font-black text-slate-800 mb-2">太棒了!</h2>
        <p className="text-slate-500 mb-8">Katrina 和 CoCo 祝贺你完成了 {studyQueue.length} 个单词的训练。</p>
        <button onClick={() => setView('DASHBOARD')} className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg">返回仪表盘</button>
      </div>
    );
  }

  if (view === 'LEARN') {
    const currentBasic = studyQueue[currentIndex];
    
    return (
      <div className="h-full flex flex-col max-w-2xl mx-auto w-full">
        <div className="flex items-center justify-between mb-4 px-2">
          <button onClick={() => setView('DASHBOARD')} className="text-slate-400 hover:text-slate-600"><XCircle size={24}/></button>
          <ProgressBar current={currentIndex + 1} total={studyQueue.length} />
          <div className="flex items-center gap-2">
             <Mascot type="BEAR" mood="SMART" size={40} />
             <span className="text-slate-400 font-mono text-xs">{currentIndex + 1}/{studyQueue.length}</span>
          </div>
        </div>

        <div onClick={() => !isFlipped && setIsFlipped(true)} className={`flex-1 relative transition-all duration-500 transform-style-3d cursor-pointer mb-6 ${isFlipped ? 'rotate-y-180' : ''}`}>
          {/* Front */}
          <div className="absolute inset-0 bg-white rounded-3xl shadow-xl border border-slate-200 flex flex-col items-center justify-center p-8 backface-hidden hover:shadow-2xl transition-shadow">
             <h1 className="text-5xl font-black text-slate-800 mb-4 text-center">{currentBasic.word}</h1>
             <div className="flex items-center gap-3 mb-8">
               {currentBasic.phonetic && <span className="text-xl text-slate-500 font-serif italic">/{currentBasic.phonetic}/</span>}
               <button onClick={(e) => { e.stopPropagation(); speak(currentBasic.word); }} className="p-2 rounded-full bg-indigo-50 text-indigo-600 hover:bg-indigo-100"><Volume2 size={20}/></button>
             </div>
             <div className="absolute bottom-10 text-slate-300 animate-bounce flex flex-col items-center">
                <span className="text-xs uppercase tracking-widest mb-1">点击翻转</span>
                <ChevronRight className="rotate-90" />
             </div>
          </div>

          {/* Back */}
          <div className="absolute inset-0 bg-white rounded-3xl shadow-xl border border-slate-200 flex flex-col backface-hidden rotate-y-180 overflow-hidden">
             <div className="flex-1 overflow-y-auto p-6 md:p-8">
                <div className="text-center pb-6 border-b border-slate-100">
                   <h2 className="text-3xl font-bold text-indigo-600 mb-2">{currentBasic.word}</h2>
                   <p className="text-xl font-medium text-slate-800">{currentBasic.definition}</p>
                </div>

                {isEnriching ? (
                  <div className="py-10 flex flex-col items-center justify-center text-slate-400 space-y-3">
                    <RefreshCw className="animate-spin text-indigo-400" size={24} />
                    <span className="text-xs">AI 正在生成深度解析与漫画...</span>
                  </div>
                ) : (
                  <div className="mt-6 space-y-6 animate-in fade-in">
                     {currentEnriched?.etymology && (
                       <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">词源</h3>
                          <p className="text-sm text-slate-600">{currentEnriched.etymology.explanation}</p>
                       </div>
                     )}
                     <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1 bg-orange-50 p-4 rounded-xl border border-orange-100">
                           <h3 className="text-xs font-bold text-orange-400 uppercase tracking-wider mb-2">联想记忆</h3>
                           <p className="text-slate-700 font-medium">{currentEnriched?.mnemonic.text}</p>
                        </div>
                        {currentImage && (
                           <div className="w-32 h-32 shrink-0 rounded-xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100">
                              <img src={currentImage} className="w-full h-full object-cover hover:scale-110 transition-transform" alt="Mnemonic" />
                           </div>
                        )}
                     </div>
                  </div>
                )}
             </div>
             <div className="p-4 border-t border-slate-100 grid grid-cols-3 gap-3 bg-slate-50/50" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => handleRate(1)} className="py-3 rounded-xl bg-white border border-red-200 text-red-600 font-bold hover:bg-red-50 shadow-sm">陌生</button>
                <button onClick={() => handleRate(3)} className="py-3 rounded-xl bg-white border border-yellow-200 text-yellow-600 font-bold hover:bg-yellow-50 shadow-sm">模糊</button>
                <button onClick={() => handleRate(5)} className="py-3 rounded-xl bg-white border border-green-200 text-green-600 font-bold hover:bg-green-50 shadow-sm">认识</button>
             </div>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'REVIEW') {
    const currentBasic = studyQueue[currentIndex];
    const isCorrect = feedback === 'CORRECT';
    const isWrong = feedback === 'WRONG';

    useEffect(() => {
      if (reviewMode === 'DICTATION') speak(currentBasic.word);
    }, [currentIndex, reviewMode]);

    return (
      <div className="h-full flex flex-col max-w-xl mx-auto w-full pt-10">
         <div className="flex items-center justify-between mb-8">
            <button onClick={() => setView('DASHBOARD')} className="text-slate-400 hover:text-slate-600">退出</button>
            <span className="px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-xs font-bold">
               {reviewMode === 'DICTATION' ? 'CoCo 听写' : reviewMode === 'SPELLING' ? 'CoCo 拼写' : 'CoCo 补全'}
            </span>
            <span className="text-slate-400 font-mono text-sm">{currentIndex + 1}/{studyQueue.length}</span>
         </div>
         <div className="flex-1 flex flex-col items-center justify-start space-y-10">
            <div className="text-center space-y-4">
               {reviewMode === 'DICTATION' && (
                 <button onClick={() => speak(currentBasic.word)} className="w-24 h-24 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-lg hover:scale-105 transition-transform mx-auto relative">
                    <Volume2 size={40} />
                    {/* REPLACED DOG WITH PIG (COCO) */}
                    <Mascot type="PIG" mood="HAPPY" size={60} className="absolute -bottom-2 -right-2"/>
                 </button>
               )}
               {reviewMode === 'SPELLING' && (
                 <div className="text-2xl font-bold text-slate-800">{currentBasic.definition}</div>
               )}
               {reviewMode === 'COMPLETION' && (
                 <div className="space-y-2">
                    <div className="text-4xl font-mono tracking-[0.5em] text-slate-800">
                       {showHint || isCorrect ? currentBasic.word : currentBasic.word.split('').map((c, i) => i === 0 || i === currentBasic.word.length - 1 ? c : '_').join('')}
                    </div>
                    <div className="text-slate-500">{currentBasic.definition}</div>
                 </div>
               )}
            </div>
            <div className="w-full relative">
               <input 
                 ref={inputRef}
                 type="text" 
                 value={userAnswer}
                 onChange={(e) => setUserAnswer(e.target.value)}
                 onKeyDown={(e) => e.key === 'Enter' && checkAnswer()}
                 disabled={isCorrect}
                 autoFocus
                 className={`w-full text-center text-2xl py-4 border-b-2 bg-transparent focus:outline-none transition-colors font-bold ${isCorrect ? 'border-green-500 text-green-600' : isWrong ? 'border-red-500 text-red-600' : 'border-slate-300 text-slate-800 focus:border-blue-600'}`}
                 placeholder="输入答案..."
               />
               {isCorrect && <CheckCircle className="absolute right-2 top-4 text-green-500 animate-bounce" />}
            </div>
            <div className="flex gap-4">
               <button onClick={() => speak(currentBasic.word)} className="p-3 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200"><Volume2/></button>
               <button onClick={() => setShowHint(true)} className="p-3 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200"><Eye/></button>
            </div>
            {isWrong && <div className="text-red-500 font-medium animate-shake flex items-center gap-2"><XCircle size={16}/> Try Again!</div>}
         </div>
      </div>
    );
  }

  return null;
};

export default VocabularyBuilder;