import { App } from './App';

async function main(): Promise<void> {
  const container = document.getElementById('game-container');
  if (!container) {
    throw new Error('Game container element not found');
  }

  const app = new App();
  await app.init(container);
}

main().catch((error) => {
  console.error('Failed to start game:', error);
});
