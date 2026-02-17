
import React, { useState } from 'react';
import { Controls } from './components/Controls';
import { TypingArea } from './components/TypingArea';
import { useHumanTyper } from './hooks/useHumanTyper';
import { TypingConfig, Language } from './types';
import { Menu, X } from 'lucide-react';
import { PRESETS } from './constants';

const App: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // App State
  const [configState, setConfigState] = useState<TypingConfig>(PRESETS.FAST);
  const [pendingStartText, setPendingStartText] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(true);
  const [language, setLanguage] = useState<Language>('es'); // Default to Spanish as requested by latest prompt context

  // Hook instance with dynamic config
  const typer = useHumanTyper(configState);

  const handleStart = (text: string, config: TypingConfig) => {
    setConfigState(config);
    // We need a small timeout to allow state to propagate before starting
    setTimeout(() => {
        setPendingStartText(text);
    }, 0);
    
    if (window.innerWidth < 768) {
      setIsMobileMenuOpen(false);
    }
  };

  // Effect to trigger start after config update
  React.useEffect(() => {
    if (pendingStartText) {
      typer.startTyping(pendingStartText);
      setPendingStartText(null);
    }
  }, [pendingStartText, typer]);


  return (
    <div className="flex h-screen w-full bg-background relative overflow-hidden">
      {/* Mobile Toggle */}
      <button 
        className="md:hidden absolute top-4 left-4 z-50 text-slate-300 p-2 bg-surface rounded-md border border-slate-700 shadow-lg"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      >
        {isMobileMenuOpen ? <X /> : <Menu />}
      </button>

      {/* Sidebar Controls (Responsive) */}
      <div className={`
        fixed inset-y-0 left-0 transform ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0 transition-transform duration-300 ease-in-out z-40
        ${showPreview ? 'w-80 lg:w-96 flex-shrink-0' : 'w-full md:w-full flex-1 mx-auto max-w-2xl border-r-0'}
      `}>
        <Controls 
          onStart={handleStart} 
          onStop={typer.stopTyping} 
          onReset={typer.reset}
          status={typer.status}
          showPreview={showPreview}
          onTogglePreview={() => setShowPreview(!showPreview)}
          language={language}
          onSetLanguage={setLanguage}
        />
      </div>

      {/* Overlay for mobile */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Main Content (Typing Area) */}
      {showPreview && (
        <TypingArea 
          output={typer.output} 
          status={typer.status}
          stats={typer.stats}
          language={language}
        />
      )}
    </div>
  );
};

export default App;
