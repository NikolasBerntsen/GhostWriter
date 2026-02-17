import { useState, useRef, useCallback, useEffect } from 'react';
import { TypingConfig, TypingState, SimulationStats } from '../types';
import { KEYBOARD_ADJACENCY } from '../constants';

export const useHumanTyper = (config: TypingConfig) => {
  const [output, setOutput] = useState<string>('');
  const [status, setStatus] = useState<TypingState>(TypingState.IDLE);
  const [stats, setStats] = useState<SimulationStats>({ charactersTyped: 0, errorsMade: 0, timeElapsed: 0 });

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startTimeRef = useRef<number>(0);
  const isCancelledRef = useRef<boolean>(false);
  const pendingTextRef = useRef<string>('');

  // Rhythm factor: drifts over time to simulate "bursts" vs "fatigue/thinking"
  // 1.0 = normal, < 1.0 = fast burst, > 1.0 = slow hesitation
  const currentRhythmRef = useRef<number>(1.0);

  // Helper to get a random number between min and max
  const randomRange = (min: number, max: number) => Math.random() * (max - min) + min;

  // Helper to wait
  const wait = (ms: number) => new Promise(resolve => {
    timeoutRef.current = setTimeout(resolve, ms);
  });

  // Helper to send keys to Electron (Macro)
  const sendMacroKey = (keyOrChar: string, isSpecialKey: boolean = false) => {
    if (window.electronAPI) {
      if (isSpecialKey) {
        window.electronAPI.pressKey(keyOrChar);
      } else {
        window.electronAPI.typeChar(keyOrChar);
      }
    }
  };

  const getAdjacentChar = (char: string): string => {
    const lowerChar = char.toLowerCase();
    const neighbors = KEYBOARD_ADJACENCY[lowerChar];
    if (!neighbors) return char;
    const neighborList = neighbors.split(' ');
    const randomNeighbor = neighborList[Math.floor(Math.random() * neighborList.length)];
    return char === char.toUpperCase() && char !== char.toLowerCase() 
      ? randomNeighbor.toUpperCase() 
      : randomNeighbor;
  };

  /**
   * Calculates a chaotic, human-like delay.
   * Updates the internal rhythm for subsequent calls.
   */
  const calculateDynamicDelay = (cfg: TypingConfig, isPunctuation: boolean) => {
    // 1. Update Rhythm (Random Walk)
    // Small chance to drastically change rhythm (start thinking or start bursting)
    if (Math.random() < 0.1) {
      // New target rhythm between 0.5 (fast) and 2.0 (slow)
      currentRhythmRef.current = randomRange(0.5, 2.0); 
    } else {
      // Slight drift
      currentRhythmRef.current += randomRange(-0.1, 0.1);
    }
    // Clamp rhythm
    currentRhythmRef.current = Math.max(0.4, Math.min(2.5, currentRhythmRef.current));

    // 2. Base calculation (Log-normal distribution approximation for reaction time)
    // We use a power curve instead of Gaussian for a "long tail" of slow keystrokes
    const distribution = Math.pow(Math.random(), 3) * cfg.speedVariance; // Skews towards 0 but has spikes
    let delay = (cfg.baseSpeed * 0.5) + distribution;

    // 3. Apply Rhythm
    delay *= currentRhythmRef.current;

    // 4. Micro-pauses and Bursts
    const rand = Math.random();
    if (rand < 0.05) delay *= 3.0; // Random hesitation
    else if (rand > 0.95) delay *= 0.3; // Random burst of speed

    // 5. Contextual Delays
    if (isPunctuation) {
       delay = Math.max(delay, cfg.baseSpeed * 2.5 + randomRange(0, 200));
    }

    // Clamp min/max
    return Math.max(20, Math.min(2000, delay));
  };

  const stopTyping = useCallback(() => {
    isCancelledRef.current = true;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setStatus((prev) => prev === TypingState.COMPLETED ? TypingState.COMPLETED : TypingState.IDLE);
  }, []);

  const reset = useCallback(() => {
    stopTyping();
    setOutput('');
    setStats({ charactersTyped: 0, errorsMade: 0, timeElapsed: 0 });
    setStatus(TypingState.IDLE);
  }, [stopTyping]);

  const startTyping = useCallback((textToType: string) => {
    pendingTextRef.current = textToType;
    stopTyping();
    setOutput('');
    setStats({ charactersTyped: 0, errorsMade: 0, timeElapsed: 0 });
    setStatus(TypingState.TYPING);
    
    isCancelledRef.current = false;
    startTimeRef.current = Date.now();
    currentRhythmRef.current = 1.0;
    
    let currentIndex = 0;
    let currentOutput = '';
    
    const typeLoop = async () => {
      if (isCancelledRef.current) return;

      if (currentIndex >= textToType.length) {
        setStatus(TypingState.COMPLETED);
        return;
      }

      const targetChar = textToType[currentIndex];
      const nextChar = currentIndex + 1 < textToType.length ? textToType[currentIndex + 1] : null;

      // -- Line Break Handling --
      if (targetChar === '\n') {
         const enterDelay = config.baseSpeed * 3 + randomRange(100, 400); // Heavy pause for Enter
         await wait(enterDelay);
         if (isCancelledRef.current) return;
         
         currentOutput += targetChar;
         setOutput(currentOutput);
         sendMacroKey('enter', true);

         currentIndex++;
         await wait(config.baseSpeed * 2); // Pause after Enter
         if (!isCancelledRef.current) timeoutRef.current = setTimeout(typeLoop, 0);
         return;
      }

      // -- Error Generation Logic --
      const isPunctuation = /[.,;!?]/.test(targetChar);
      const shouldError = Math.random() < config.errorRate && !isPunctuation && targetChar !== ' ';
      
      if (shouldError) {
        setStats(prev => ({ ...prev, errorsMade: prev.errorsMade + 1 }));

        // Determine Error Type
        const errorTypeRoll = Math.random();
        
        // 1. Transposition (swapping 'th' -> 'ht') - 30% chance if next char exists
        if (errorTypeRoll < 0.3 && nextChar && nextChar !== '\n') {
          // Type next char first
          currentOutput += nextChar;
          setOutput(currentOutput);
          sendMacroKey(nextChar);
          await wait(calculateDynamicDelay(config, false));
          
          // Type target char second
          currentOutput += targetChar;
          setOutput(currentOutput);
          sendMacroKey(targetChar);
          
          // Realization pause
          await wait(config.correctionDelay * randomRange(0.8, 1.3));
          
          // Backspace x2
          currentOutput = currentOutput.slice(0, -1);
          setOutput(currentOutput);
          sendMacroKey('backspace', true);
          await wait(config.baseSpeed * 0.6);
          currentOutput = currentOutput.slice(0, -1);
          setOutput(currentOutput);
          sendMacroKey('backspace', true);
          await wait(config.baseSpeed * 0.6);
          
          // Correct: Type target
          currentOutput += targetChar;
          setOutput(currentOutput);
          sendMacroKey(targetChar);
          
          // Loop continues naturally to next char (which we already peeked at, but logic handles index)
        } 
        // 2. Doubling (hitting key twice 'tt') - 20% chance
        else if (errorTypeRoll < 0.5) {
          currentOutput += targetChar;
          setOutput(currentOutput);
          sendMacroKey(targetChar);
          await wait(50); // Fast double tap
          currentOutput += targetChar;
          setOutput(currentOutput);
          sendMacroKey(targetChar);
          
          // Realize
          await wait(config.correctionDelay * randomRange(0.8, 1.2));
          
          // Backspace x1
          currentOutput = currentOutput.slice(0, -1);
          setOutput(currentOutput);
          sendMacroKey('backspace', true);
        }
        // 3. Omission (skipping char, typing next, then fixing) - 20% chance if next char exists
        else if (errorTypeRoll < 0.7 && nextChar && nextChar !== '\n') {
           // Skip current, type next
           currentOutput += nextChar;
           setOutput(currentOutput);
           sendMacroKey(nextChar);
           
           // Realize
           await wait(config.correctionDelay * randomRange(1.0, 1.5));
           
           // Backspace
           currentOutput = currentOutput.slice(0, -1);
           setOutput(currentOutput);
           sendMacroKey('backspace', true);
           await wait(config.baseSpeed * 0.6);
           
           // Type missed char (Target)
           currentOutput += targetChar;
           setOutput(currentOutput);
           sendMacroKey(targetChar);
        }
        // 4. Substitution (Standard Typo) - Remaining chance
        else {
          const wrongChar = getAdjacentChar(targetChar);
          currentOutput += wrongChar;
          setOutput(currentOutput);
          sendMacroKey(wrongChar);
          
          await wait(calculateDynamicDelay(config, false));
          await wait(config.correctionDelay * randomRange(0.8, 1.5)); // Realize
          
          currentOutput = currentOutput.slice(0, -1);
          setOutput(currentOutput);
          sendMacroKey('backspace', true);
          await wait(config.baseSpeed * 0.5); // Backspace
          
          currentOutput += targetChar;
          setOutput(currentOutput);
          sendMacroKey(targetChar);
        }
      } else {
        // Normal Typing
        currentOutput += targetChar;
        setOutput(currentOutput);
        sendMacroKey(targetChar);
      }

      currentIndex++;
      setStats(prev => ({ 
        ...prev, 
        charactersTyped: currentIndex,
        timeElapsed: Date.now() - startTimeRef.current
      }));

      if (!isCancelledRef.current) {
        const nextDelay = calculateDynamicDelay(config, isPunctuation);
        timeoutRef.current = setTimeout(typeLoop, nextDelay);
      }
    };

    typeLoop();

  }, [config, stopTyping]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Hotkey listener for Ctrl+Alt+P
      if (e.ctrlKey && e.altKey && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
        if (pendingTextRef.current) startTyping(pendingTextRef.current);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [startTyping]);

  useEffect(() => {
    return () => stopTyping();
  }, [stopTyping]);

  return { output, status, stats, startTyping, stopTyping, reset };
};