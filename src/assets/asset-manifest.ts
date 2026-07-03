export const AUDIO_PATHS = {
  bgMusic: 'assets/audio/bg-music.wav',
  win: 'assets/audio/win.wav',
  lose: 'assets/audio/lose.wav',
  spin: 'assets/audio/spin.wav',
} as const;

export const ASSET_MANIFEST = [
  { alias: 'frame', src: 'icons/frame.svg' },
  { alias: 'frame-trim', src: 'icons/frame-trim.svg' },
  { alias: 'logo', src: 'icons/logo.svg' },
  { alias: 'symbol-seven', src: 'icons/symbol-seven.svg' },
  { alias: 'symbol-cherry', src: 'icons/symbol-cherry.svg' },
  { alias: 'symbol-bell', src: 'icons/symbol-bell.svg' },
  { alias: 'sound-on', src: 'icons/sound-on.svg' },
  { alias: 'sound-off', src: 'icons/sound-off.svg' },
  { alias: 'spin-button', src: 'icons/spin-button.svg' },
  { alias: 'spin-button-disabled', src: 'icons/spin-button-disabled.svg' },
  { alias: 'bg-music', src: AUDIO_PATHS.bgMusic },
  { alias: 'win-sound', src: AUDIO_PATHS.win },
  { alias: 'lose-sound', src: AUDIO_PATHS.lose },
  { alias: 'spin-sound', src: AUDIO_PATHS.spin },
] as const;
