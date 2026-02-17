
// A simplified map of adjacent keys on a QWERTY keyboard for realistic typos
export const KEYBOARD_ADJACENCY: Record<string, string> = {
  q: 'w a', w: 'q e s a', e: 'w r d s', r: 'e t f d', t: 'r y g f', y: 't u h g', u: 'y i j h', i: 'u o k j', o: 'i p l k', p: 'o l',
  a: 'q w s z', s: 'w e a d z x', d: 'e r s f x c', f: 'r t d g c v', g: 't y f h v b', h: 'y u g j b n', j: 'u i h k n m', k: 'i o j l m', l: 'o p k',
  z: 'a s x', x: 's d z c', c: 'd f x v', v: 'f g c b', b: 'g h v n', n: 'h j b m', m: 'j k n',
  ' ': 'v b n m' // Spacebar neighbors
};

export const DEFAULT_TEXT_EN = `The concept of artificial intelligence mimicking human behavior is fascinating.
It is not just about the output, but the imperfections that make us human.

A hesitation here, a typo there, quickly corrected.
These are the subtle nuances of thought being translated into action.`;

export const DEFAULT_TEXT_ES = `El concepto de la inteligencia artificial imitando el comportamiento humano es fascinante.
No se trata solo del resultado, sino de las imperfecciones que nos hacen humanos.

Una duda aquí, un error tipográfico allá, rápidamente corregido.
Estos son los sutiles matices del pensamiento siendo traducidos en acción.`;

export const DEFAULT_TEXT = DEFAULT_TEXT_EN;

// Revised presets based on user request:
// Error rates are drastically reduced. 
// Assumption: 1 sentence ≈ 80 chars. 5 sentences ≈ 400 chars.
// Requested default (FAST) max ~3 errors / 5 sentences. 
// 3 / 400 = 0.0075 (0.75%)
export const PRESETS = {
  // Level 1: Very slow
  VERY_SLOW: { baseSpeed: 350, speedVariance: 200, errorRate: 0.04, correctionDelay: 800 },
  // Level 2: Slow
  SLOW: { baseSpeed: 250, speedVariance: 150, errorRate: 0.02, correctionDelay: 600 },
  // Level 3: Moderate
  MODERATE: { baseSpeed: 160, speedVariance: 100, errorRate: 0.012, correctionDelay: 450 },
  // Level 4: Fast (Default) - Targets ~3 errors per 400 chars
  FAST: { baseSpeed: 90, speedVariance: 70, errorRate: 0.008, correctionDelay: 300 },
  // Level 5: Rapid
  RAPID: { baseSpeed: 50, speedVariance: 40, errorRate: 0.002, correctionDelay: 180 },
};

export const TRANSLATIONS = {
  en: {
    title: 'GhostWriter',
    macroShortcut: 'Macro Shortcut',
    macroDesc: 'Press',
    macroDesc2: 'to start typing the loaded text instantly.',
    sourceText: 'Source Text',
    placeholder: 'Enter text to simulate...',
    speedPreset: 'Speed Preset',
    advancedSettings: 'Advanced Settings',
    baseSpeed: 'Base Speed (ms)',
    variance: 'Variance',
    errorFrequency: 'Error Frequency',
    errorsPer5: 'per 5 sentences',
    stop: 'Stop',
    simulate: 'Start Simulation',
    reset: 'Reset',
    hidePreview: 'Hide Preview',
    showPreview: 'Show Preview',
    chars: 'CHARS',
    errors: 'ERRORS',
    time: 'TIME',
    ready: 'Ready',
    typing: 'Typing...',
    completed: 'Completed',
    idle: 'Idle',
    startingIn: 'Starting in',
    clickTarget: 'Click your target window!',
    presetNames: {
      VERY_SLOW: 'Very Slow',
      SLOW: 'Slow',
      MODERATE: 'Moderate',
      FAST: 'Fast',
      RAPID: 'Rapid'
    }
  },
  es: {
    title: 'GhostWriter',
    macroShortcut: 'Atajo de Macro',
    macroDesc: 'Presiona',
    macroDesc2: 'para escribir el texto cargado.',
    sourceText: 'Texto de Origen',
    placeholder: 'Ingresa el texto a simular...',
    speedPreset: 'Velocidad',
    advancedSettings: 'Configuración Avanzada',
    baseSpeed: 'Velocidad Base (ms)',
    variance: 'Variabilidad',
    errorFrequency: 'Frecuencia de Error',
    errorsPer5: 'cada 5 oraciones',
    stop: 'Detener',
    simulate: 'Iniciar Simulación',
    reset: 'Reiniciar',
    hidePreview: 'Ocultar Vista Previa',
    showPreview: 'Mostrar Vista Previa',
    chars: 'CARACTERES',
    errors: 'ERRORES',
    time: 'TIEMPO',
    ready: 'Listo',
    typing: 'Escribiendo...',
    completed: 'Completado',
    idle: 'Inactivo',
    startingIn: 'Iniciando en',
    clickTarget: '¡Haz clic en tu ventana!',
    presetNames: {
      VERY_SLOW: 'Muy Lento',
      SLOW: 'Lento',
      MODERATE: 'Moderado',
      FAST: 'Rápido',
      RAPID: 'Veloz'
    }
  }
};
