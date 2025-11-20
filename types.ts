
export enum LanguageCode {
  ZH = 'Chinese (Simplified)',
  EN = 'English',
  JA = 'Japanese',
  KO = 'Korean',
  FR = 'French',
  ES = 'Spanish',
  DE = 'German',
  RU = 'Russian',
  IT = 'Italian',
  PT = 'Portuguese'
}

export interface TranslationState {
  input: string;
  output: string;
  isTranslating: boolean;
  error: string | null;
}

// Removed restricted TranslationDirection, we will manage source/target independently
export type TranslationMode = 'TEXT' | 'DOCUMENT' | 'LEARN';

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

export interface SavedSession {
  id: string;
  timestamp: number;
  sourceText: string;
  targetText: string;
  sourceLang: LanguageCode;
  targetLang: LanguageCode;
  mode: TranslationMode;
  summary?: string; // For displayed snippet
}

// --- Vocabulary Builder Types ---

export enum VocabCategory {
  IELTS = 'IELTS (雅思核心)',
  TOEFL = 'TOEFL (托福高频)',
  PTE = 'PTE (学术英语)',
  DUOLINGO = 'Duolingo (多邻国)',
  GAOKAO = 'Gaokao (高考必备)',
  CET4 = 'CET-4 (大学四级)',
  CET6 = 'CET-6 (大学六级)',
  TEM4 = 'TEM-4 (英语专四)',
  TEM8 = 'TEM-8 (英语专八)'
}

// Basic info stored locally for instant load
export interface BasicWordInfo {
  word: string;
  phonetic: string;
  definition: string; // Simple Chinese definition
}

// Full AI-generated details
export interface WordDetails extends BasicWordInfo {
  translation: string; 
  etymology: {
    root: string;
    affix: string;
    explanation: string;
  };
  mnemonic: {
    text: string;
    imagePrompt: string;
  };
  examples: string[];
}

export interface UserWordProgress {
  word: string;
  nextReviewDate: number; // Timestamp
  interval: number; // Days
  repetition: number; // Count
  easinessFactor: number; // SM-2 Algo factor
  category: string; // Changed from VocabCategory to string to support custom books
  lastStudied: number;
}

export interface CustomBook {
  id: string;
  name: string;
  description: string;
  words: BasicWordInfo[];
  createdAt: number;
}

export interface StudySettings {
  dailyNewWords: number;
  dailyReviewLimit: number;
  currentBookId: string; // Can be VocabCategory or CustomBook.id
  isCustomBook: boolean;
}

export type ReviewMode = 'FLASHCARD' | 'DICTATION' | 'SPELLING' | 'COMPLETION';
