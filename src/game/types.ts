export type SymbolId = 'seven' | 'cherry' | 'bell';

export const SYMBOLS: SymbolId[] = ['seven', 'cherry', 'bell'];

export interface SpinRequest {
  bet: number;
}

export interface SpinResponse {
  reels: [SymbolId, SymbolId, SymbolId];
  isWin: boolean;
}

export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;
export const BACKGROUND_COLOR = 0x061428;

export const REEL_COUNT = 3;

export const REEL_WINDOW_HEIGHT = 180;
export const SYMBOL_SLOT = 60;
export const REEL_WIDTH = 180;

/** Frame sprite is 880×400, anchor at center (440, 200) */
export const FRAME_WIDTH = 880;
export const FRAME_HEIGHT = 400;

export const REEL_PITCH_X = 200;

/**
 * Middle reel center sits on frame anchor (x=0).
 * Left edges land at frame x=150, 350, 550.
 */
export const FRAME_REEL_OFFSET_X = -REEL_PITCH_X - REEL_WIDTH / 2;

/** UI stacked below frame bottom (frame bottom at y=+200) */
export const SPIN_BUTTON_Y = 228;
export const JACKPOT_Y = -228;

export const REEL_HEIGHT = REEL_WINDOW_HEIGHT;
export const SYMBOL_SIZE = SYMBOL_SLOT;
