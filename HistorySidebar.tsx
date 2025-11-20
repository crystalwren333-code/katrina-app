
import React from 'react';
import { Clock, Trash2, Search, FileText, MessageSquare } from 'lucide-react';
import { SavedSession } from '../types';
import Mascot from './Mascot';

interface HistorySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  history: SavedSession[];
  onSelectSession: (session: SavedSession) => void;
  onDeleteSession: (id: string) => void;
}

const HistorySidebar: React.FC<HistorySidebarProps> = ({ 
  isOpen, onClose, history, onSelectSession, onDeleteSession 
}) => {
  const [searchTerm, setSearchTerm] = React.useState('');

  const filteredHistory = history.filter(item => 
    item.sourceText.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.targetText.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className={`fixed inset-y-0 left-0 w-80 bg-white shadow-2xl transform transition-transform duration-300 z-40 flex flex-col border-r border-slate-200 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="p-5 border-b border-slate-100 bg-slate-50">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-slate-800 flex items-center gap-2">
            <Clock size={18} className="text-indigo-600"/> 历史记录
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-sm">关闭</button>
        </div>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-3 text-slate-400" />
          <input 
            type="text" 
            placeholder="搜索记录..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filteredHistory.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-400 text-sm">
            <Mascot type="KOALA" mood="SLEEPY" size={100} className="mb-4 opacity-60"/>
            <p>暂无历史记录</p>
            <p className="text-xs opacity-70">去翻译一些东西吧...</p>
          </div>
        ) : (
          filteredHistory.map(item => (
            <div 
              key={item.id} 
              className="group relative p-3 rounded-xl border border-transparent hover:bg-slate-50 hover:border-slate-200 transition-all cursor-pointer"
              onClick={() => onSelectSession(item)}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1.5">
                  {item.mode === 'DOCUMENT' ? <FileText size={12} className="text-orange-500"/> : <MessageSquare size={12} className="text-blue-500"/>}
                  <span className="text-[10px] font-medium text-slate-400 uppercase">{new Date(item.timestamp).toLocaleDateString()}</span>
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); onDeleteSession(item.id); }}
                  className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-300 hover:text-red-500 rounded-md transition-all"
                >
                  <Trash2 size={12} />
                </button>
              </div>
              <p className="text-sm font-medium text-slate-700 line-clamp-1 mb-0.5">{item.sourceText || 'Empty input'}</p>
              <p className="text-xs text-slate-500 line-clamp-1">{item.targetText || '...'}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default HistorySidebar;
