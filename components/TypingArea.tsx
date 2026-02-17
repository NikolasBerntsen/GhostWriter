
import React, { useEffect, useRef } from 'react';
import { TypingState, SimulationStats, Language } from '../types';
import { TRANSLATIONS } from '../constants';

interface TypingAreaProps {
  output: string;
  status: TypingState;
  stats: SimulationStats;
  language: Language;
}

export const TypingArea: React.FC<TypingAreaProps> = ({ output, status, stats, language }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isTyping = status === TypingState.TYPING;
  const t = TRANSLATIONS[language];
  
  // Auto scroll to bottom when typing
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [output]);

  const getStatusText = (s: TypingState) => {
    switch (s) {
      case TypingState.TYPING: return t.typing;
      case TypingState.COMPLETED: return t.completed;
      case TypingState.IDLE: return t.ready;
      default: return s;
    }
  };

  return (
    <div className="flex-1 h-full flex flex-col bg-background relative overflow-hidden transition-all duration-300">
      {/* Header / Stats Bar */}
      <div className="h-14 border-b border-slate-800 flex items-center justify-between px-6 bg-background/80 backdrop-blur z-10">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isTyping ? 'bg-green-500 animate-pulse' : 'bg-slate-600'}`}></div>
          <span className="text-xs font-mono uppercase tracking-wider text-slate-500">
            {getStatusText(status)}
          </span>
        </div>
        
        <div className="flex gap-6 text-xs font-mono text-slate-500">
          <div className="flex flex-col items-end sm:flex-row sm:items-center sm:gap-2">
            <span className="text-slate-700">{t.chars}</span>
            <span className="text-slate-300">{stats.charactersTyped}</span>
          </div>
          <div className="flex flex-col items-end sm:flex-row sm:items-center sm:gap-2">
            <span className="text-slate-700">{t.errors}</span>
            <span className={stats.errorsMade > 0 ? "text-red-400" : "text-slate-300"}>{stats.errorsMade}</span>
          </div>
          <div className="flex flex-col items-end sm:flex-row sm:items-center sm:gap-2 hidden sm:flex">
             <span className="text-slate-700">{t.time}</span>
             <span className="text-slate-300">{(stats.timeElapsed / 1000).toFixed(1)}s</span>
          </div>
        </div>
      </div>

      {/* Document Area */}
      <div className="flex-1 overflow-auto p-4 sm:p-8 md:p-12 lg:p-16 relative" ref={scrollRef}>
        <div className="max-w-3xl mx-auto min-h-[60vh] bg-surface rounded-xl shadow-2xl p-8 sm:p-12 md:p-16 border border-slate-700/50">
          <div className="font-serif text-lg sm:text-xl leading-relaxed text-slate-200 whitespace-pre-wrap selection:bg-primary/30 selection:text-white">
            {output}
            <span className={`inline-block w-[2px] h-[1.2em] bg-primary align-middle ml-[1px] ${isTyping || status === TypingState.IDLE ? 'cursor-blink' : 'opacity-0'}`}></span>
          </div>
        </div>
      </div>
      
      {/* Decorative gradient at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-background to-transparent pointer-events-none"></div>
    </div>
  );
};
