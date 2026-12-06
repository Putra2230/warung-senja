// Synthesised sound only (WebAudio, no audio files): a click, a pickup chime, a
// success arpeggio and a quiet cricket ambience for the dusk. Nothing here loads a
// file, and every call is safe before the first user gesture — the context is created
// lazily and resumed on the first interaction, so headless play-tests stay silent
// instead of throwing.

export function createAudio() {
  let context = null;
  let muted = false;
  let ambienceTimer = null;
  let cricketCount = 0;

  function ensure() {
    if (context !== null) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      context = null;
    }
    return context;
  }

  function resume() {
    const ctx = ensure();
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  /** One short tone: frequency, seconds, gain, and an optional slide to a second frequency. */
  function tone(freq, seconds, gain, slideTo) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + seconds);
      amp.gain.setValueAtTime(gain, now);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
      osc.connect(amp);
      amp.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + seconds + 0.02);
    } catch {
      // Sound is garnish: a failed note never breaks the game.
    }
  }

  function click() {
    tone(660, 0.07, 0.12, 520);
  }

  function pickup() {
    tone(523, 0.12, 0.14);
    setTimeout(() => tone(784, 0.16, 0.14), 90);
  }

  function locked() {
    tone(180, 0.12, 0.12, 140);
  }

  function success() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, index) => {
      setTimeout(() => tone(freq, 0.22, 0.15), index * 110);
    });
  }

  /** Crickets: a soft high chirp every couple of seconds, on a timer, never louder than a whisper. */
  function startAmbience() {
    if (ambienceTimer !== null) return;
    ambienceTimer = setInterval(() => {
      if (muted) return;
      cricketCount += 1;
      tone(4200 + (cricketCount % 3) * 300, 0.05, 0.02);
      setTimeout(() => tone(4200, 0.04, 0.015), 90);
    }, 2400);
  }

  function stopAmbience() {
    if (ambienceTimer !== null) {
      clearInterval(ambienceTimer);
      ambienceTimer = null;
    }
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  return {
    resume,
    click,
    pickup,
    locked,
    success,
    startAmbience,
    stopAmbience,
    toggleMute,
    get muted() {
      return muted;
    },
  };
}
