import { Container, FillGradient, Graphics, Sprite, Texture } from 'pixi.js';
import gsap from 'gsap';
import {
  MIN_STOP_ROWS,
  REEL_BUFFER_ROWS,
  REEL_SPIN_EASE,
  REEL_WIDTH,
  REEL_WINDOW_HEIGHT,
  SPIN_LOOP_DURATION,
  SYMBOL_SLOT,
  SYMBOLS,
} from './game-config';
import type { SymbolId } from './types';

const SYMBOL_TEXTURE_MAP: Record<SymbolId, string> = {
  seven: 'symbol-seven',
  cherry: 'symbol-cherry',
  bell: 'symbol-bell',
};

const SYMBOL_PADDING = 0.88;

type SymbolSprite = Sprite & { baseScale?: number; row?: number };

export class Reel extends Container {
  private readonly symbolsContainer: Container;
  private readonly maskGraphics: Graphics;
  private readonly activeSprites = new Map<number, SymbolSprite>();
  private readonly pool: SymbolSprite[] = [];
  private snapRow = 0;
  private spinning = false;

  constructor() {
    super();

    this.maskGraphics = new Graphics();
    this.maskGraphics.rect(0, 0, REEL_WIDTH, REEL_WINDOW_HEIGHT);
    this.maskGraphics.fill(0xffffff);
    this.addChild(this.maskGraphics);

    const reelBg = new Graphics();
    reelBg.rect(0, 0, REEL_WIDTH, REEL_WINDOW_HEIGHT);
    const bgGrad = new FillGradient(0, 0, 0, REEL_WINDOW_HEIGHT);
    bgGrad.addColorStop(0, '#ebebeb');
    bgGrad.addColorStop(0.42, '#ffffff');
    bgGrad.addColorStop(0.58, '#ffffff');
    bgGrad.addColorStop(1, '#ebebeb');
    reelBg.fill(bgGrad);
    this.addChild(reelBg);

    this.symbolsContainer = new Container();
    this.symbolsContainer.mask = this.maskGraphics;
    this.addChild(this.symbolsContainer);

    this.snapToSymbol(SYMBOLS.indexOf('seven'));
  }

  private symbolAtRow(row: number): SymbolId {
    const len = SYMBOLS.length;
    const index = ((row % len) + len) % len;
    return SYMBOLS[index];
  }

  private visibleRowBounds(): { min: number; max: number } {
    const scrollY = this.symbolsContainer.y;
    const pad = REEL_BUFFER_ROWS * SYMBOL_SLOT;
    const min = Math.floor((-scrollY - pad) / SYMBOL_SLOT);
    const max = Math.ceil((-scrollY + REEL_WINDOW_HEIGHT + pad) / SYMBOL_SLOT);
    return { min, max };
  }

  private fitScale(texture: Texture): number {
    const fitSize = Math.min(REEL_WIDTH, SYMBOL_SLOT) * SYMBOL_PADDING;
    return fitSize / Math.max(texture.width, texture.height);
  }

  private acquireSprite(row: number, symbolId: SymbolId): SymbolSprite {
    let sprite = this.pool.pop();

    if (!sprite) {
      sprite = new Sprite() as SymbolSprite;
      sprite.anchor.set(0.5);
    }

    const texture = Texture.from(SYMBOL_TEXTURE_MAP[symbolId]);
    sprite.texture = texture;
    sprite.baseScale = this.fitScale(texture);
    sprite.scale.set(sprite.baseScale);
    sprite.x = REEL_WIDTH / 2;
    sprite.y = row * SYMBOL_SLOT + SYMBOL_SLOT / 2;
    sprite.row = row;
    sprite.visible = true;

    return sprite;
  }

  private releaseSprite(row: number): void {
    const sprite = this.activeSprites.get(row);
    if (!sprite) return;

    this.symbolsContainer.removeChild(sprite);
    this.activeSprites.delete(row);
    sprite.visible = false;
    this.pool.push(sprite);
  }

  private updateVisibleSymbols(): void {
    const { min, max } = this.visibleRowBounds();

    for (const row of [...this.activeSprites.keys()]) {
      if (row < min || row > max) {
        this.releaseSprite(row);
      }
    }

    for (let row = min; row <= max; row++) {
      if (this.activeSprites.has(row)) continue;

      const sprite = this.acquireSprite(row, this.symbolAtRow(row));
      this.symbolsContainer.addChild(sprite);
      this.activeSprites.set(row, sprite);
    }
  }

  private applyCylinderPerspective(): void {
    const winCenter = REEL_WINDOW_HEIGHT / 2;
    const halfWindow = REEL_WINDOW_HEIGHT / 2;

    for (const sprite of this.activeSprites.values()) {
      const base = sprite.baseScale ?? 1;
      const symY = sprite.y + this.symbolsContainer.y;
      const norm = (symY - winCenter) / halfWindow;
      const t = Math.min(1, Math.abs(norm));
      const pinch = 1 - t * 0.38;
      sprite.scale.set(base, base * pinch);
      sprite.alpha = 1 - t * 0.2;
    }
  }

  private snapToSymbol(symbolIndex: number): void {
    this.snapRow = SYMBOLS.length * 2 + symbolIndex;
    this.symbolsContainer.y = this.yForRow(this.snapRow);
    this.updateVisibleSymbols();
    this.applyCylinderPerspective();
  }

  private yForRow(row: number): number {
    return REEL_WINDOW_HEIGHT / 2 - (row * SYMBOL_SLOT + SYMBOL_SLOT / 2);
  }

  private syncSnapRowFromScroll(): void {
    this.snapRow = Math.round(
      (REEL_WINDOW_HEIGHT / 2 - this.symbolsContainer.y - SYMBOL_SLOT / 2) / SYMBOL_SLOT,
    );
  }

  private computeStopRows(symbolIndex: number): number {
    const len = SYMBOLS.length;
    let rows = MIN_STOP_ROWS;
    while (((this.snapRow - rows) % len + len) % len !== symbolIndex) {
      rows++;
    }
    return rows;
  }

  private prewarmRowsForScroll(startY: number, endY: number): void {
    const pad = REEL_BUFFER_ROWS * SYMBOL_SLOT;
    const topY = Math.max(startY, endY);
    const bottomY = Math.min(startY, endY);
    const minRow = Math.floor((-topY - pad) / SYMBOL_SLOT);
    const maxRow = Math.ceil((-bottomY + REEL_WINDOW_HEIGHT + pad) / SYMBOL_SLOT);

    for (let row = minRow; row <= maxRow; row++) {
      if (this.activeSprites.has(row)) continue;
      const sprite = this.acquireSprite(row, this.symbolAtRow(row));
      this.symbolsContainer.addChild(sprite);
      this.activeSprites.set(row, sprite);
    }
  }

  /** Start continuous downward scroll immediately (no jump). */
  beginSpin(staggerDelay: number): void {
    gsap.killTweensOf(this.symbolsContainer);
    this.spinning = true;

    const step = (): void => {
      if (!this.spinning) return;

      gsap.to(this.symbolsContainer, {
        y: `+=${SYMBOL_SLOT}`,
        duration: SPIN_LOOP_DURATION,
        ease: 'none',
        overwrite: 'auto',
        onUpdate: () => {
          this.updateVisibleSymbols();
          this.applyCylinderPerspective();
        },
        onComplete: step,
      });
    };

    if (staggerDelay > 0) {
      gsap.delayedCall(staggerDelay, step);
    } else {
      step();
    }
  }

  /** Decelerate smoothly and land on the target symbol. */
  async finishAt(targetSymbol: SymbolId, stopDuration: number): Promise<void> {
    gsap.killTweensOf(this.symbolsContainer);

    this.syncSnapRowFromScroll();

    const symbolIndex = SYMBOLS.indexOf(targetSymbol);
    const rowsToAdvance = this.computeStopRows(symbolIndex);
    const targetRow = this.snapRow - rowsToAdvance;
    const startY = this.yForRow(this.snapRow);
    const endY = this.yForRow(targetRow);

    // Snap to exact row boundary before easing to stop.
    this.symbolsContainer.y = startY;

    this.prewarmRowsForScroll(startY, endY);
    this.applyCylinderPerspective();

    await new Promise<void>((resolve) => {
      gsap.fromTo(
        this.symbolsContainer,
        { y: startY },
        {
          y: endY,
          duration: stopDuration,
          ease: REEL_SPIN_EASE,
          overwrite: 'auto',
          onUpdate: () => {
            this.updateVisibleSymbols();
            this.applyCylinderPerspective();
          },
          onComplete: () => {
            this.snapRow = targetRow;
            this.symbolsContainer.y = endY;
            this.updateVisibleSymbols();
            this.applyCylinderPerspective();
            this.spinning = false;
            resolve();
          },
        },
      );
    });
  }

  playWinPulse(): void {
    gsap.fromTo(
      this,
      { scaleX: 1, scaleY: 1 },
      {
        scaleX: 1.04,
        scaleY: 1.04,
        duration: 0.15,
        yoyo: true,
        repeat: 5,
        ease: 'power1.inOut',
      },
    );
  }
}
