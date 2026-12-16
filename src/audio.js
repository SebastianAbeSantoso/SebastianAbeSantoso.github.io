/**
 * Optional, muted-by-default procedural Web Audio soundscape:
 * Gentle filtered lake-water lapping + subtle crystalline chime on cat pet / cartridge lift.
 * Zero external audio files required.
 */

export function createAudioEngine() {
  let ctx = null;
  let masterGain = null;
  let enabled = false;

  function init() {
    if (ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.0;
    masterGain.connect(ctx.destination);

    // Gentle filtered pink-ish noise loop for soft lake lapping
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + w * 0.029;
      b1 = 0.985 * b1 + w * 0.032;
      b2 = 0.950 * b2 + w * 0.048;
      ch[i] = (b0 + b1 + b2) * 0.45;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 380;

    // Slow LFO modulating water-lap swell
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.22;
    lfoGain.gain.value = 140;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const waterGain = ctx.createGain();
    waterGain.gain.value = 0.22;

    src.connect(filter);
    filter.connect(waterGain);
    waterGain.connect(masterGain);

    src.start();
    lfo.start();
  }

  function toggle() {
    init();
    if (!ctx) return false;
    if (ctx.state === 'suspended') ctx.resume();
    enabled = !enabled;
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(enabled ? 0.55 : 0.0, now, 0.25);
    if (enabled) playChime(523.25, 0.14);
    return enabled;
  }

  function playChime(freq = 659.25, vol = 0.12) {
    if (!enabled || !ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.02, now + 0.35);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.6);
  }

  function playPurr() {
    if (!enabled || !ctx) return;
    playChime(587.33, 0.10);
    setTimeout(() => playChime(880.0, 0.08), 110);
  }

  return {
    toggle,
    isEnabled: () => enabled,
    playChime,
    playPurr,
  };
}
