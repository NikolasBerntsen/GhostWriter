
import React, { useState, useEffect, useRef } from 'react';
import { Play, Square, RefreshCcw, Settings2, Keyboard, Command, Eye, EyeOff } from 'lucide-react';
import { PRESETS, DEFAULT_TEXT_EN, DEFAULT_TEXT_ES, TRANSLATIONS } from '../constants';
import { TypingConfig, TypingState, Language } from '../types';

interface ControlsProps {
  onStart: (text: string, config: TypingConfig) => void;
  onStop: () => void;
  onReset: () => void;
  status: TypingState;
  showPreview: boolean;
  onTogglePreview: () => void;
  language: Language;
  onSetLanguage: (lang: Language) => void;
}

export const Controls: React.FC<ControlsProps> = ({ 
  onStart, 
  onStop, 
  onReset, 
  status, 
  showPreview, 
  onTogglePreview,
  language,
  onSetLanguage
}) => {
  // Initialize with the correct language text
  const [textInput, setTextInput] = useState(language === 'es' ? DEFAULT_TEXT_ES : DEFAULT_TEXT_EN);
  const [selectedPreset, setSelectedPreset] = useState<keyof typeof PRESETS | null>('FAST');
  const [customConfig, setCustomConfig] = useState<TypingConfig>(PRESETS.FAST);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  
  // Ref to track previous language to detect changes
  const prevLanguageRef = useRef<Language>(language);

  const t = TRANSLATIONS[language];

  // Global Shortcut Listener
  useEffect(() => {
    if (window.electronAPI) {
      // Setup listener
      const cleanup = window.electronAPI.onTriggerMacro(() => {
        // Start immediately if triggered by shortcut (User is likely already in the target window)
        // Or we can add a very short delay like 1s
        handleStartSequence(1); 
      });
      return cleanup;
    }
  }, [textInput, customConfig]); // Re-bind if text/config changes so we have latest state

  // Handle Text Translation Logic
  useEffect(() => {
    const prevLang = prevLanguageRef.current;
    
    if (prevLang !== language) {
      const currentIsDefaultEn = textInput.trim() === DEFAULT_TEXT_EN.trim();
      const currentIsDefaultEs = textInput.trim() === DEFAULT_TEXT_ES.trim();

      if (language === 'es' && currentIsDefaultEn) {
        setTextInput(DEFAULT_TEXT_ES);
      } else if (language === 'en' && currentIsDefaultEs) {
        setTextInput(DEFAULT_TEXT_EN);
      }
      
      prevLanguageRef.current = language;
    }
  }, [language, textInput]);

  // Update custom config when preset changes
  const handlePresetSelect = (preset: keyof typeof PRESETS) => {
    setSelectedPreset(preset);
    setCustomConfig(PRESETS[preset]);
  };

  const handleStartSequence = (seconds: number) => {
    if (!textInput.trim()) return;
    setCountdown(seconds);
    
    let currentCount = seconds;
    const timer = setInterval(() => {
      currentCount--;
      if (currentCount <= 0) {
        clearInterval(timer);
        setCountdown(null);
        onStart(textInput, customConfig);
      } else {
        setCountdown(currentCount);
      }
    }, 1000);
  };

  const handleManualStart = () => {
    // 5 second delay for manual start to allow window switching
    handleStartSequence(5);
  };

  const handleConfigChange = (key: keyof TypingConfig, value: number) => {
    setCustomConfig(prev => ({ ...prev, [key]: value }));
    // Deselect preset when manually modifying parameters
    setSelectedPreset(null);
  };

  const isTyping = status === TypingState.TYPING;
  const isCountingDown = countdown !== null;

  // Estimate errors per 5 sentences (assuming ~80 chars/sentence -> 400 chars)
  const errorsPer5Sentences = (customConfig.errorRate * 400).toFixed(1);

  return (
    <div className="flex flex-col h-full bg-surface border-r border-slate-700 w-full p-6 overflow-y-auto z-10 shadow-xl relative">
      
      {/* Header & Language */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2 text-primary">
          <Keyboard className="w-6 h-6" />
          <h1 className="text-xl font-bold tracking-tight text-white">{t.title}</h1>
        </div>
        <div className="flex items-center gap-1 bg-slate-800 rounded-lg p-1 border border-slate-700">
           <button 
             onClick={() => onSetLanguage('en')}
             className={`px-2 py-1 text-xs font-bold rounded ${language === 'en' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`}
           >
             EN
           </button>
           <button 
             onClick={() => onSetLanguage('es')}
             className={`px-2 py-1 text-xs font-bold rounded ${language === 'es' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`}
           >
             ES
           </button>
        </div>
      </div>
      
      {/* Hotkey Info Box */}
      <div className="mb-6 p-3 bg-slate-800/50 rounded-lg border border-slate-700/50 flex gap-3 items-start">
        <Command className="w-5 h-5 text-slate-400 mt-0.5 flex-shrink-0" />
        <div className="text-xs text-slate-400 leading-relaxed">
          <strong className="text-slate-200 block mb-1">{t.macroShortcut}</strong>
          {t.macroDesc} <code className="bg-slate-700 px-1 py-0.5 rounded text-white font-mono">Ctrl + Alt + P</code> {t.macroDesc2}
        </div>
      </div>

      {/* Input Area */}
      <div className="mb-6 flex-1 flex flex-col min-h-[200px]">
        <label className="block text-sm font-medium text-slate-400 mb-2">{t.sourceText}</label>
        <textarea 
          className="w-full h-full min-h-[150px] bg-background border border-slate-700 rounded-lg p-3 text-sm text-slate-300 focus:ring-2 focus:ring-primary focus:border-transparent outline-none resize-none transition-all placeholder-slate-600 font-mono"
          placeholder={t.placeholder}
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          disabled={isTyping || isCountingDown}
        />
      </div>

      {/* Presets */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-slate-400 mb-3">{t.speedPreset}</label>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(PRESETS) as Array<keyof typeof PRESETS>).map((preset) => (
            <button
              key={preset}
              onClick={() => handlePresetSelect(preset)}
              className={`px-3 py-2 rounded-md text-xs font-medium transition-all border uppercase ${
                selectedPreset === preset
                  ? 'bg-primary/20 border-primary text-primary shadow-[0_0_10px_rgba(59,130,246,0.3)]' 
                  : 'bg-background border-slate-700 text-slate-400 hover:border-slate-500'
              }`}
              disabled={isTyping || isCountingDown}
            >
              {/* Use translation for preset name */}
              {t.presetNames[preset] || preset} 
            </button>
          ))}
        </div>
      </div>

      {/* Advanced Toggle */}
      <div className="mb-4">
        <button 
          onClick={() => setShowAdvanced(!showAdvanced)}
          className={`flex items-center gap-2 text-xs transition-colors ${showAdvanced ? 'text-primary' : 'text-slate-400 hover:text-white'}`}
        >
          <Settings2 className="w-3 h-3" />
          {t.advancedSettings}
        </button>
      </div>

      {/* Advanced Settings */}
      {showAdvanced && (
        <div className="space-y-4 mb-6 bg-background/50 p-4 rounded-lg border border-slate-800 animate-in fade-in slide-in-from-top-2 duration-200">
          <div>
            <div className="flex justify-between mb-1">
              <label className="text-xs text-slate-400">{t.baseSpeed}</label>
              <span className="text-xs text-slate-300">{Math.round(customConfig.baseSpeed)}ms</span>
            </div>
            <input 
              type="range" min="20" max="800" step="10"
              value={customConfig.baseSpeed}
              onChange={(e) => handleConfigChange('baseSpeed', Number(e.target.value))}
              className="w-full accent-primary h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer"
              disabled={isTyping || isCountingDown}
            />
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <label className="text-xs text-slate-400">{t.variance}</label>
              <span className="text-xs text-slate-300">{Math.round(customConfig.speedVariance)}</span>
            </div>
            <input 
              type="range" min="0" max="300" step="5"
              value={customConfig.speedVariance}
              onChange={(e) => handleConfigChange('speedVariance', Number(e.target.value))}
              className="w-full accent-primary h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer"
              disabled={isTyping || isCountingDown}
            />
          </div>
          <div>
            <div className="flex justify-between mb-1 items-end">
              <label className="text-xs text-slate-400">{t.errorFrequency}</label>
              <div className="text-right">
                <div className="text-xs text-slate-300">{(customConfig.errorRate * 100).toFixed(1)}%</div>
                <div className="text-[10px] text-slate-500">~{errorsPer5Sentences} {t.errorsPer5}</div>
              </div>
            </div>
            <input 
              type="range" min="0" max="0.05" step="0.001"
              value={customConfig.errorRate}
              onChange={(e) => handleConfigChange('errorRate', Number(e.target.value))}
              className="w-full accent-primary h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer"
              disabled={isTyping || isCountingDown}
            />
          </div>
        </div>
      )}

      {/* Preview Toggle Button */}
      <div className="mb-4">
        <button 
          onClick={onTogglePreview}
          className="flex items-center gap-2 w-full justify-center text-xs text-slate-500 hover:text-slate-300 transition-colors py-2 border border-dashed border-slate-700 rounded-lg hover:bg-slate-800/50"
        >
          {showPreview ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
          {showPreview ? t.hidePreview : t.showPreview}
        </button>
      </div>

      {/* Action Buttons */}
      <div className="mt-auto grid grid-cols-2 gap-3 relative">
        {/* Countdown Overlay */}
        {isCountingDown && (
          <div className="absolute inset-0 bg-slate-900/90 z-20 rounded-lg flex flex-col items-center justify-center text-center p-2 animate-in fade-in duration-200">
            <span className="text-3xl font-bold text-white mb-1">{countdown}</span>
            <span className="text-xs text-slate-300">{t.startingIn}</span>
            <span className="text-[10px] text-primary mt-1 font-bold uppercase">{t.clickTarget}</span>
          </div>
        )}

        {isTyping ? (
          <button
            onClick={onStop}
            className="col-span-2 flex items-center justify-center gap-2 bg-red-500/10 border border-red-500/50 text-red-400 hover:bg-red-500/20 py-3 rounded-lg font-medium transition-all"
          >
            <Square className="w-4 h-4 fill-current" /> {t.stop}
          </button>
        ) : (
          <button
            onClick={handleManualStart}
            disabled={isCountingDown}
            className="col-span-2 flex items-center justify-center gap-2 bg-primary hover:bg-blue-600 text-white py-3 rounded-lg font-medium transition-all shadow-lg shadow-blue-900/20 disabled:opacity-50"
          >
            <Play className="w-4 h-4 fill-current" /> {t.simulate}
          </button>
        )}
        <button
          onClick={onReset}
          disabled={isTyping || isCountingDown}
          className="col-span-2 flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2 rounded-lg text-sm transition-all disabled:opacity-50"
        >
          <RefreshCcw className="w-3 h-3" /> {t.reset}
        </button>
      </div>
    </div>
  );
};
