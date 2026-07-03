export class AudioManager {
  private static instance: AudioManager;

  private muted = false;
  private bgMusic: HTMLAudioElement | null = null;
  private sounds: Record<string, HTMLAudioElement> = {};

  private constructor() {}

  static getInstance(): AudioManager {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager();
    }
    return AudioManager.instance;
  }

  registerSound(id: string, src: string, loop = false): void {
    const audio = new Audio(src);
    audio.preload = 'auto';
    audio.loop = loop;
    this.sounds[id] = audio;
    if (id === 'bg-music') {
      this.bgMusic = audio;
      audio.volume = 0.35;
    }
  }

  play(id: string): void {
    if (this.muted) return;
    const sound = this.sounds[id];
    if (!sound) return;
    sound.currentTime = 0;
    void sound.play().catch(() => undefined);
  }

  startBackgroundMusic(): void {
    if (this.muted || !this.bgMusic) return;
    this.bgMusic.currentTime = 0;
    void this.bgMusic.play().catch(() => undefined);
  }

  stopBackgroundMusic(): void {
    if (!this.bgMusic) return;
    this.bgMusic.pause();
    this.bgMusic.currentTime = 0;
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.muted) {
      Object.values(this.sounds).forEach((sound) => sound.pause());
    } else {
      this.startBackgroundMusic();
    }
    return this.muted;
  }

  isMuted(): boolean {
    return this.muted;
  }
}
