import type { SymbolId } from './types';

export const SYMBOLS: SymbolId[] = ['seven', 'cherry', 'bell'];

export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;
export const BACKGROUND_COLOR = 0x061428;

export const REEL_COUNT = 3;
export const REEL_WINDOW_HEIGHT = 180;
export const SYMBOL_SLOT = 60;
export const REEL_WIDTH = 180;

export const FRAME_WIDTH = 880;
export const FRAME_HEIGHT = 400;
export const REEL_PITCH_X = 200;

/** Middle reel center sits on frame anchor (x=0). */
export const FRAME_REEL_OFFSET_X = -REEL_PITCH_X - REEL_WIDTH / 2;

export const SPIN_BUTTON_Y = 228;
export const JACKPOT_Y = -228;

/** Reel spin tuning */
export const MIN_STOP_ROWS = 8;
export const REEL_SPIN_EASE = 'power3.out';
export const REEL_BUFFER_ROWS = 2;
export const SPIN_LOOP_DURATION = 0.07;
export const REEL_STAGGER_DELAY = 0.12;
