import { Container, FillGradient, Graphics, Sprite, Texture } from 'pixi.js';
import gsap from 'gsap';
import { REEL_WIDTH, REEL_WINDOW_HEIGHT, SYMBOLS, SYMBOL_SLOT, SymbolId } from './types';

const SYMBOL_TEXTURE_MAP: Record<SymbolId, string> = {
  seven: 'symbol-seven',
  cherry: 'symbol-cherry',
  bell: 'symbol-bell',
};

const SYMBOL_PADDING = 0.88;

type SymbolSprite = Sprite & { baseScale?: number };

export class Reel extends Container {
  private readonly symbolsContainer: Container;
  private readonly maskGraphics: Graphics;
  private symbolIds: SymbolId[];
  private spinning = false;

  constructor(symbolIds: SymbolId[]) {
    super();
    this.symbolIds = [...symbolIds, ...symbolIds, ...symbolIds];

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

    this.buildSymbols();
    this.snapToSymbol(SYMBOLS.indexOf('seven'));
  }

  private buildSymbols(): void {
    this.symbolsContainer.removeChildren();
    this.symbolIds.forEach((id, index) => {
      const texture = Texture.from(SYMBOL_TEXTURE_MAP[id]);
      const sprite = new Sprite(texture) as SymbolSprite;
      sprite.anchor.set(0.5);

      const fitSize = Math.min(REEL_WIDTH, SYMBOL_SLOT) * SYMBOL_PADDING;
      const scale = fitSize / Math.max(texture.width, texture.height);
      sprite.baseScale = scale;
      sprite.scale.set(scale);

      sprite.x = REEL_WIDTH / 2;
      sprite.y = index * SYMBOL_SLOT + SYMBOL_SLOT / 2;
      this.symbolsContainer.addChild(sprite);
    });
    this.applyCylinderPerspective();
  }

  private applyCylinderPerspective(): void {
    const winCenter = REEL_WINDOW_HEIGHT / 2;
    const halfWindow = REEL_WINDOW_HEIGHT / 2;

    this.symbolsContainer.children.forEach((child) => {
      const sprite = child as SymbolSprite;
      const base = sprite.baseScale ?? 1;
      const symY = sprite.y + this.symbolsContainer.y;
      const norm = (symY - winCenter) / halfWindow;
      const t = Math.min(1, Math.abs(norm));
      const pinch = 1 - t * 0.38;
      sprite.scale.set(base, base * pinch);
      sprite.alpha = 1 - t * 0.2;
    });
  }

  private rowCenterY(row: number): number {
    return row * SYMBOL_SLOT + SYMBOL_SLOT / 2;
  }

  private snapToSymbol(symbolIndex: number): void {
    const row = SYMBOLS.length + symbolIndex;
    this.symbolsContainer.y = REEL_WINDOW_HEIGHT / 2 - this.rowCenterY(row);
    this.applyCylinderPerspective();
  }

  async spinTo(targetSymbol: SymbolId, duration: number, delay: number): Promise<void> {
    if (this.spinning) return;
    this.spinning = true;

    const symbolIndex = SYMBOLS.indexOf(targetSymbol);
    const targetRow = this.symbolIds.length + symbolIndex;
    const endY = REEL_WINDOW_HEIGHT / 2 - this.rowCenterY(targetRow);

    await new Promise<void>((resolve) => {
      gsap.to(this.symbolsContainer, {
        y: endY,
        duration,
        delay,
        ease: 'power2.out',
        onUpdate: () => this.applyCylinderPerspective(),
        onComplete: () => {
          this.snapToSymbol(symbolIndex);
          this.spinning = false;
          resolve();
        },
      });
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
