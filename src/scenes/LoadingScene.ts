import { Application, Assets, Container, Graphics, Text } from 'pixi.js';
import { AudioManager } from '../audio/AudioManager';
import { BACKGROUND_COLOR, GAME_HEIGHT, GAME_WIDTH } from '../game/types';

const ASSET_MANIFEST = [
  { alias: 'frame', src: 'assets/images/frame.svg' },
  { alias: 'frame-trim', src: 'assets/images/frame-trim.svg' },
  { alias: 'logo', src: 'assets/images/logo.svg' },
  { alias: 'symbol-seven', src: 'assets/images/symbol-seven.svg' },
  { alias: 'symbol-cherry', src: 'assets/images/symbol-cherry.svg' },
  { alias: 'symbol-bell', src: 'assets/images/symbol-bell.svg' },
  { alias: 'sound-on', src: 'assets/images/sound-on.svg' },
  { alias: 'sound-off', src: 'assets/images/sound-off.svg' },
  { alias: 'spin-button', src: 'assets/images/spin-button.svg' },
  { alias: 'spin-button-disabled', src: 'assets/images/spin-button-disabled.svg' },
  { alias: 'bg-music', src: 'assets/audio/bg-music.wav' },
  { alias: 'win-sound', src: 'assets/audio/win.wav' },
  { alias: 'lose-sound', src: 'assets/audio/lose.wav' },
  { alias: 'spin-sound', src: 'assets/audio/spin.wav' },
];

export class LoadingScene extends Container {
  private readonly app: Application;
  private readonly onComplete: () => void;
  private progressBar!: Graphics;
  private progressFill!: Graphics;
  private progressText!: Text;
  private isLoading = true;

  constructor(app: Application, onComplete: () => void) {
    super();
    this.app = app;
    this.onComplete = onComplete;
    this.build();
    void this.loadAssets();
  }

  private build(): void {
    const bg = new Graphics();
    bg.rect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    bg.fill({ color: BACKGROUND_COLOR });
    this.addChild(bg);

    const title = new Text({
      text: 'Loading Assets...',
      style: {
        fontFamily: 'Arial, sans-serif',
        fontSize: 32,
        fill: 0xffffff,
      },
    });
    title.anchor.set(0.5);
    title.x = 640;
    title.y = 280;
    this.addChild(title);

    this.progressBar = new Graphics();
    this.progressBar.roundRect(340, 340, 600, 24, 12);
    this.progressBar.fill({ color: 0x1a2a4a });
    this.progressBar.stroke({ color: 0x4a6a9a, width: 2 });
    this.addChild(this.progressBar);

    this.progressFill = new Graphics();
    this.addChild(this.progressFill);

    this.progressText = new Text({
      text: '0%',
      style: {
        fontFamily: 'Arial, sans-serif',
        fontSize: 20,
        fill: 0xffd54f,
      },
    });
    this.progressText.anchor.set(0.5);
    this.progressText.x = 640;
    this.progressText.y = 390;
    this.addChild(this.progressText);
  }

  private updateProgress(progress: number): void {
    if (!this.isLoading || this.destroyed) return;

    const clamped = Math.max(0, Math.min(1, progress));
    const width = 596 * clamped;

    this.progressFill.clear();
    if (width > 0) {
      this.progressFill.roundRect(342, 342, width, 20, 10);
      this.progressFill.fill({ color: 0xffd54f });
    }

    this.progressText.text = `${Math.round(clamped * 100)}%`;
  }

  private showLoadError(message: string): void {
    if (this.destroyed) return;
    this.progressText.text = message;
    this.progressText.style = {
      fontFamily: 'Arial, sans-serif',
      fontSize: 20,
      fill: 0xff5252,
    };
  }

  private async loadAssets(): Promise<void> {
    const audio = AudioManager.getInstance();
    audio.registerSound('bg-music', 'assets/audio/bg-music.wav', true);
    audio.registerSound('win', 'assets/audio/win.wav');
    audio.registerSound('lose', 'assets/audio/lose.wav');
    audio.registerSound('spin', 'assets/audio/spin.wav');

    try {
      await Assets.load(ASSET_MANIFEST, (progress) => {
        this.updateProgress(progress);
      });

      if (!this.isLoading || this.destroyed) return;

      this.updateProgress(1);
      this.isLoading = false;
      setTimeout(() => {
        if (!this.destroyed) this.onComplete();
      }, 400);
    } catch (error) {
      console.error('Failed to load assets:', error);
      this.isLoading = false;
      this.showLoadError('Load failed — check console');
    }
  }

  override destroy(options?: Parameters<Container['destroy']>[0]): void {
    this.isLoading = false;
    super.destroy(options);
  }
}
