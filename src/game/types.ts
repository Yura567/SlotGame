export type SymbolId = 'seven' | 'cherry' | 'bell';

export interface SpinRequest {
  bet: number;
}

export interface SpinResponse {
  reels: [SymbolId, SymbolId, SymbolId];
  isWin: boolean;
}
