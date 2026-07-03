import { Container, Graphics, Rectangle, Text } from 'pixi.js';
import gsap from 'gsap';
import { BACKGROUND_COLOR, GAME_HEIGHT, GAME_WIDTH } from '../game/game-config';

export class PreloadScene extends Container {
  private readonly onComplete: () => void;

  constructor(onComplete: () => void) {
    super();
    this.onComplete = onComplete;
    this.build();
  }

  private build(): void {
    const bg = new Graphics();
    bg.rect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    bg.fill({ color: BACKGROUND_COLOR });
    this.addChild(bg);

    const title = new Text({
      text: 'LUCKY SLOTS',
      style: {
        fontFamily: 'Arial Black, sans-serif',
        fontSize: 72,
        fill: 0xffd54f,
        stroke: { color: 0x8b6914, width: 6 },
        dropShadow: {
          color: 0x000000,
          blur: 8,
          distance: 4,
          alpha: 0.6,
        },
      },
    });
    title.anchor.set(0.5);
    title.x = 640;
    title.y = 300;
    this.addChild(title);

    const subtitle = new Text({
      text: 'Press anywhere to continue',
      style: {
        fontFamily: 'Arial, sans-serif',
        fontSize: 22,
        fill: 0xffffff,
      },
    });
    subtitle.alpha = 0.8;
    subtitle.anchor.set(0.5);
    subtitle.x = 640;
    subtitle.y = 400;
    this.addChild(subtitle);

    gsap.to(subtitle, {
      alpha: 0.3,
      duration: 0.8,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut',
    });

    gsap.from(title.scale, {
      x: 0,
      y: 0,
      duration: 0.8,
      ease: 'back.out(2)',
    });

    this.eventMode = 'static';
    this.hitArea = new Rectangle(0, 0, 1280, 720);
    this.cursor = 'pointer';

    const proceed = () => {
      this.off('pointertap', proceed);
      gsap.to(this, {
        alpha: 0,
        duration: 0.5,
        onComplete: () => this.onComplete(),
      });
    };

    setTimeout(proceed, 2000);
    this.on('pointertap', proceed);
  }
}
