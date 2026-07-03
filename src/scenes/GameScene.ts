import { Application, Container, Graphics, Sprite, Text, Texture } from 'pixi.js';
import gsap from 'gsap';
import { AudioManager } from '../audio/AudioManager';
import { SlotMachine } from '../game/SlotMachine';
import { BACKGROUND_COLOR, GAME_HEIGHT, GAME_WIDTH } from '../game/game-config';

export class GameScene extends Container {
  private readonly app: Application;
  private slotMachine!: SlotMachine;
  private soundButton!: Sprite;
  private soundOnTexture!: Texture;
  private soundOffTexture!: Texture;
  private statusText!: Text;

  constructor(app: Application) {
    super();
    this.app = app;
    this.build();
    AudioManager.getInstance().startBackgroundMusic();
  }

  private build(): void {
    const bg = new Graphics();
    bg.rect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    bg.fill({ color: BACKGROUND_COLOR });
    this.addChild(bg);

    this.slotMachine = new SlotMachine((isWin) => this.onGameResult(isWin));
    this.slotMachine.x = GAME_WIDTH / 2;
    this.slotMachine.y = 320;
    this.slotMachine.scale.set(1);
    this.addChild(this.slotMachine);

    this.statusText = new Text({
      text: 'Press SPIN to play!',
      style: {
        fontFamily: 'Arial, sans-serif',
        fontSize: 22,
        fill: 0xffffff,
        stroke: { color: 0x000000, width: 3 },
      },
    });
    this.statusText.anchor.set(0.5);
    this.statusText.x = GAME_WIDTH / 2;
    this.statusText.y = 598;
    this.addChild(this.statusText);

    this.soundOnTexture = Texture.from('sound-on');
    this.soundOffTexture = Texture.from('sound-off');
    this.soundButton = new Sprite(this.soundOnTexture);
    this.soundButton.anchor.set(0.5);
    this.soundButton.x = 1200;
    this.soundButton.y = 60;
    this.soundButton.width = 48;
    this.soundButton.height = 48;
    this.soundButton.eventMode = 'static';
    this.soundButton.cursor = 'pointer';
    this.soundButton.on('pointertap', () => this.toggleSound());
    this.addChild(this.soundButton);

    gsap.from(this.slotMachine, {
      y: 500,
      alpha: 0,
      duration: 0.8,
      ease: 'back.out(1.5)',
      delay: 0.2,
    });
  }

  private onGameResult(isWin: boolean): void {
    if (isWin) {
      this.statusText.text = 'WINNER! Three of a kind!';
      this.statusText.style = {
        fontFamily: 'Arial, sans-serif',
        fontSize: 22,
        fill: 0xffd54f,
        stroke: { color: 0x000000, width: 3 },
      };
      gsap.fromTo(
        this.statusText.scale,
        { x: 1, y: 1 },
        { x: 1.15, y: 1.15, duration: 0.2, yoyo: true, repeat: 3 },
      );
    } else {
      this.statusText.text = 'Try again — press SPIN!';
      this.statusText.style = {
        fontFamily: 'Arial, sans-serif',
        fontSize: 22,
        fill: 0xffffff,
        stroke: { color: 0x000000, width: 3 },
      };
    }
  }

  private toggleSound(): void {
    const audio = AudioManager.getInstance();
    const muted = audio.toggleMute();
    this.soundButton.texture = muted ? this.soundOffTexture : this.soundOnTexture;
  }
}
