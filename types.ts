
export interface TypingConfig {
  baseSpeed: number; // ms per keystroke (average)
  speedVariance: number; // Random variance in ms
  errorRate: number; // 0 to 1 probability of error
  correctionDelay: number; // ms to wait before noticing error
}

export enum TypingState {
  IDLE = 'IDLE',
  TYPING = 'TYPING',
  PAUSED = 'PAUSED',
  COMPLETED = 'COMPLETED',
}

export interface SimulationStats {
  charactersTyped: number;
  errorsMade: number;
  timeElapsed: number;
}

export type Language = 'en' | 'es';

declare global {
  interface Window {
    electronAPI?: {
      typeChar: (char: string) => void;
      pressKey: (key: string) => void;
      onTriggerMacro: (callback: () => void) => () => void;
    };
  }
}
