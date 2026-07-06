import { Container, Graphics, Sprite, Text, Texture } from 'pixi.js';
import gsap from 'gsap';
import { AudioManager } from '../audio/AudioManager';
import { mockSpinRequest } from './MockServer';
import { Reel } from './Reel';
import {
  FRAME_REEL_OFFSET_X,
  JACKPOT_Y,
  REEL_COUNT,
  REEL_PITCH_X,
  REEL_STAGGER_DELAY,
  REEL_WINDOW_HEIGHT,
  SPIN_BUTTON_Y,
} from './game-config';

export class SlotMachine extends Container {
  private reels: Reel[] = [];
  private spinButton!: Sprite;
  private spinButtonOn!: Texture;
  private spinButtonOff!: Texture;
  private isSpinning = false;
  private winOverlay!: Graphics;
  private winText!: Text;
  private readonly onSpinComplete: (isWin: boolean) => void;

  constructor(onSpinComplete: (isWin: boolean) => void) {
    super();
    this.onSpinComplete = onSpinComplete;
    this.build();
  }

  private build(): void {
    const frame = Sprite.from('frame');
    frame.anchor.set(0.5);
    this.addChild(frame);

    const reelsContainer = new Container();
    reelsContainer.x = FRAME_REEL_OFFSET_X;
    reelsContainer.y = -REEL_WINDOW_HEIGHT / 2;

    for (let i = 0; i < REEL_COUNT; i++) {
      const reel = new Reel();
      reel.x = i * REEL_PITCH_X;
      this.reels.push(reel);
      reelsContainer.addChild(reel);
    }
    this.addChild(reelsContainer);

    const frameTrim = Sprite.from('frame-trim');
    frameTrim.anchor.set(0.5);
    this.addChild(frameTrim);

    this.winOverlay = new Graphics();
    this.winOverlay.roundRect(-190, -36, 380, 72, 14);
    this.winOverlay.fill({ color: 0xffd700, alpha: 0.92 });
    this.winOverlay.stroke({ color: 0xffffff, width: 3 });
    this.winOverlay.visible = false;
    this.winOverlay.x = 0;
    this.winOverlay.y = JACKPOT_Y;
    this.addChild(this.winOverlay);

    this.winText = new Text({
      text: 'JACKPOT!',
      style: {
        fontFamily: 'Arial Black, sans-serif',
        fontSize: 34,
        fill: 0x8b0000,
        fontWeight: 'bold',
        align: 'center',
      },
    });
    this.winText.anchor.set(0.5);
    this.winText.x = 0;
    this.winText.y = JACKPOT_Y;
    this.winText.visible = false;
    this.addChild(this.winText);

    this.spinButtonOn = Texture.from('spin-button');
    this.spinButtonOff = Texture.from('spin-button-disabled');
    this.spinButton = new Sprite(this.spinButtonOn);
    this.spinButton.anchor.set(0.5);
    this.spinButton.x = 0;
    this.spinButton.y = SPIN_BUTTON_Y;
    this.spinButton.width = 168;
    this.spinButton.height = 58;
    this.spinButton.eventMode = 'static';
    this.spinButton.cursor = 'pointer';
    this.spinButton.on('pointertap', () => void this.onSpinClick());
    this.addChild(this.spinButton);
  }

  private setSpinEnabled(enabled: boolean): void {
    this.spinButton.texture = enabled ? this.spinButtonOn : this.spinButtonOff;
    this.spinButton.eventMode = enabled ? 'static' : 'none';
    this.spinButton.cursor = enabled ? 'pointer' : 'default';
    this.spinButton.alpha = enabled ? 1 : 0.75;
  }

  private async onSpinClick(): Promise<void> {
    if (this.isSpinning) return;

    this.isSpinning = true;
    this.hideWin();
    this.setSpinEnabled(false);

    gsap.to(this.spinButton.scale, {
      x: 0.93,
      y: 0.93,
      duration: 0.08,
      yoyo: true,
      repeat: 1,
    });

    await this.runSpin();

    this.isSpinning = false;
    this.setSpinEnabled(true);
  }

  private async runSpin(): Promise<void> {
    const audio = AudioManager.getInstance();
    audio.play('spin');

    this.reels.forEach((reel, index) => reel.beginSpin(index * REEL_STAGGER_DELAY));

    const response = await mockSpinRequest({ bet: 1 });

    await Promise.all(
      this.reels.map((reel, index) =>
        reel.finishAt(response.reels[index], 2.2 + index * 0.45),
      ),
    );

    if (response.isWin) {
      this.showWin();
      audio.play('win');
      this.reels.forEach((reel) => reel.playWinPulse());
    } else {
      audio.play('lose');
    }

    this.onSpinComplete(response.isWin);
  }

  private showWin(): void {
    this.winOverlay.visible = true;
    this.winText.visible = true;
    gsap.fromTo(
      this.winText.scale,
      { x: 0.5, y: 0.5 },
      { x: 1.2, y: 1.2, duration: 0.4, ease: 'back.out(2)' },
    );
    gsap.to(this.winOverlay, {
      alpha: 0.6,
      duration: 0.5,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut',
    });
  }

  private hideWin(): void {
    gsap.killTweensOf(this.winOverlay);
    gsap.killTweensOf(this.winText.scale);
    this.winOverlay.visible = false;
    this.winOverlay.alpha = 1;
    this.winText.visible = false;
    this.winText.scale.set(1);
  }
}
