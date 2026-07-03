import { Application, Container } from 'pixi.js';
import { BACKGROUND_COLOR, GAME_HEIGHT, GAME_WIDTH } from './game/game-config';
import { GameScene } from './scenes/GameScene';
import { LoadingScene } from './scenes/LoadingScene';
import { PreloadScene } from './scenes/PreloadScene';

export class App {
  private app!: Application;
  private sceneContainer!: Container;

  async init(container: HTMLElement): Promise<void> {
    this.app = new Application();
    await this.app.init({
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
      backgroundColor: BACKGROUND_COLOR,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
      antialias: true,
    });

    container.appendChild(this.app.canvas);
    this.resize();
    window.addEventListener('resize', () => this.resize());

    this.sceneContainer = new Container();
    this.app.stage.addChild(this.sceneContainer);

    this.showPreloadScene();
  }

  private resize(): void {
    const container = this.app.canvas.parentElement;
    if (!container) return;

    const scale = Math.min(
      container.clientWidth / GAME_WIDTH,
      container.clientHeight / GAME_HEIGHT,
    );
    this.app.canvas.style.width = `${GAME_WIDTH * scale}px`;
    this.app.canvas.style.height = `${GAME_HEIGHT * scale}px`;
  }

  private clearScene(): void {
    this.sceneContainer.removeChildren().forEach((child) => child.destroy({ children: true }));
  }

  private showPreloadScene(): void {
    this.clearScene();
    const scene = new PreloadScene(() => this.showLoadingScene());
    this.sceneContainer.addChild(scene);
  }

  private showLoadingScene(): void {
    this.clearScene();
    const scene = new LoadingScene(this.app, () => this.showGameScene());
    this.sceneContainer.addChild(scene);
  }

  private showGameScene(): void {
    this.clearScene();
    const scene = new GameScene(this.app);
    this.sceneContainer.addChild(scene);
  }
}
