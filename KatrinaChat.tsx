import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, BookOpen, Network, List, X, ChevronDown } from 'lucide-react';
import { ChatMessage } from '../types';
import { askKatrinaStream } from '../services/geminiService';
import Mascot from './Mascot';

interface KatrinaChatProps {
  contextText: string;
  isOpen: boolean;
  onClose: () => void;
  initialPrompt?: string;
}

type Persona = 'KATRINA' | 'COCO';

const KatrinaChat: React.FC<KatrinaChatProps> = ({ contextText, isOpen, onClose, initialPrompt }) => {
  const [persona, setPersona] = useState<Persona>('KATRINA');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  
  // Initialize message based on persona
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([{
        role: 'model',
        content: persona === 'KATRINA' 
          ? "你好！我是 Katrina (✧ω✧)。我可以帮你总结内容、制作思维导图或回答问题。"
          : "嘿！我是 CoCo (•̀ᴗ•́)و。叫我帮你复习或者整理笔记吧！",
        timestamp: Date.now()
      }]);
    }
  }, [persona]);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const processedPromptRef = useRef<string>('');

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle external triggers
  useEffect(() => {
    if (isOpen && initialPrompt && initialPrompt !== processedPromptRef.current) {
      processedPromptRef.current = initialPrompt;
      handleSendMessage(initialPrompt);
    }
  }, [isOpen, initialPrompt]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = { role: 'user', content: text, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const modelMsgId = Date.now();
      setMessages(prev => [...prev, { role: 'model', content: '', timestamp: modelMsgId }]);

      // Modify system instruction implicitly by how we act, or could pass persona to service if needed.
      // For now, we share logic but the UI shows the persona.
      const stream = await askKatrinaStream(
        messages.slice(1), 
        contextText,
        text
      );

      let fullResponse = '';
      for await (const chunk of stream) {
        const chunkText = chunk.text || '';
        fullResponse += chunkText;
        setMessages(prev => prev.map(msg => msg.timestamp === modelMsgId ? { ...msg, content: fullResponse } : msg));
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', content: "抱歉，连接出现问题。", timestamp: Date.now() }]);
    } finally {
      setIsLoading(false);
    }
  };

  const togglePersona = () => {
    setPersona(prev => {
       const newPersona = prev === 'KATRINA' ? 'COCO' : 'KATRINA';
       // Reset chat with new greeting
       setMessages([{
        role: 'model',
        content: newPersona === 'KATRINA' 
          ? "你好！我是 Katrina (✧ω✧)。又见面啦！"
          : "嘿！CoCo 来啦 (•̀ᴗ•́)و。",
        timestamp: Date.now()
       }]);
       return newPersona;
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-full md:w-[400px] bg-white shadow-2xl border-l border-slate-200 transform transition-transform duration-300 z-50 flex flex-col">
      {/* Header with Persona Switcher */}
      <div className={`p-4 border-b border-slate-100 flex items-center justify-between text-white transition-colors ${persona === 'KATRINA' ? 'bg-indigo-600' : 'bg-blue-600'}`}>
        <div className="flex items-center gap-3 cursor-pointer hover:opacity-90 transition-opacity" onClick={togglePersona} title="点击切换助手">
          <div className="bg-white/20 rounded-full p-1 relative">
             <Mascot type={persona === 'KATRINA' ? 'BEAR' : 'PIG'} size={32} mood="HAPPY" />
             <div className="absolute -bottom-1 -right-1 bg-white text-[8px] rounded-full p-0.5 border border-slate-100 shadow-sm text-slate-500">
                <ChevronDown size={8}/>
             </div>
          </div>
          <div>
            <h3 className="font-bold text-lg flex items-center gap-2">
               {persona === 'KATRINA' ? 'Katrina AI' : 'CoCo AI'}
            </h3>
            <p className={`text-xs opacity-90 ${persona === 'KATRINA' ? 'text-indigo-100' : 'text-blue-100'}`}>
               {persona === 'KATRINA' ? '智能助手 (点击切换)' : '复习搭档 (点击切换)'}
            </p>
          </div>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition-colors"><X size={20} /></button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
        {!contextText && (
           <div className={`p-4 border rounded-lg text-xs flex gap-2 mb-4 ${persona === 'KATRINA' ? 'bg-yellow-50 border-yellow-100 text-yellow-700' : 'bg-blue-50 border-blue-100 text-blue-700'}`}>
              <Mascot type={persona === 'KATRINA' ? 'BEAR' : 'PIG'} size={24} />
              <span>提示: 翻译一些文本或上传文档后，我才能进行分析哦。</span>
           </div>
        )}
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start items-end gap-2'}`}>
            {msg.role === 'model' && <div className="mb-2 shrink-0"><Mascot type={persona === 'KATRINA' ? 'BEAR' : 'PIG'} size={28} /></div>}
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
              msg.role === 'user' 
                ? (persona === 'KATRINA' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-blue-600 text-white rounded-tr-none') 
                : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
            }`}>
              <div className="whitespace-pre-wrap">{msg.content}</div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start items-end gap-2">
            <div className="mb-2 shrink-0"><Mascot type={persona === 'KATRINA' ? 'BEAR' : 'PIG'} size={28} /></div>
            <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm"><div className="flex space-x-1"><div className={`w-2 h-2 rounded-full animate-bounce ${persona === 'KATRINA' ? 'bg-indigo-400' : 'bg-blue-400'}`}></div><div className={`w-2 h-2 rounded-full animate-bounce delay-75 ${persona === 'KATRINA' ? 'bg-indigo-400' : 'bg-blue-400'}`}></div><div className={`w-2 h-2 rounded-full animate-bounce delay-150 ${persona === 'KATRINA' ? 'bg-indigo-400' : 'bg-blue-400'}`}></div></div></div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-white border-t border-slate-200">
        <div className="flex gap-2">
          <input
            type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(input)}
            placeholder={persona === 'KATRINA' ? "问问 Katrina..." : "问问 CoCo..."} disabled={isLoading}
            className={`flex-1 bg-slate-100 border-transparent focus:bg-white rounded-xl px-4 py-2.5 outline-none transition-all text-sm focus:ring-2 ${persona === 'KATRINA' ? 'focus:border-indigo-300 focus:ring-indigo-100' : 'focus:border-blue-300 focus:ring-blue-100'}`}
          />
          <button onClick={() => handleSendMessage(input)} disabled={!input.trim() || isLoading} className={`p-2.5 text-white rounded-xl disabled:opacity-50 transition-colors shadow-md ${persona === 'KATRINA' ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-blue-600 hover:bg-blue-700'}`}>
            {isLoading ? <Sparkles size={20} className="animate-spin" /> : <Send size={20} />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default KatrinaChat;