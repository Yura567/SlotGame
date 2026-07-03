import { SYMBOLS } from './game-config';
import type { SpinRequest, SpinResponse, SymbolId } from './types';

const SPIN_DELAY_MS = 600;

export async function mockSpinRequest(request: SpinRequest): Promise<SpinResponse> {
  await delay(SPIN_DELAY_MS);

  const reels = SYMBOLS.map(() => randomSymbol()) as [SymbolId, SymbolId, SymbolId];
  const isWin = reels[0] === reels[1] && reels[1] === reels[2];

  return { reels, isWin };
}

function randomSymbol(): SymbolId {
  return SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
