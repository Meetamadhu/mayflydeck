// Web Audio API soundscape & subtle UI interaction audio engine for Mayfly LaunchVideoStage

class MayflyAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientFilter: BiquadFilterNode | null = null;
  private ambientNodes: AudioNode[] = [];
  private isAmbientRunning = false;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.75;
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  public async unlock(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }
    return ctx.state === 'running';
  }

  public setMuted(isMuted: boolean): void {
    this.muted = isMuted;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(isMuted ? 0 : 0.75, now, 0.06);
  }

  public startAmbient(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || ctx.state !== 'running' || this.isAmbientRunning) return;

    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(360, now);
    filter.Q.setValueAtTime(0.8, now);

    const ambGain = ctx.createGain();
    ambGain.gain.setValueAtTime(0.0001, now);
    ambGain.gain.linearRampToValueAtTime(0.05, now + 1.2);

    filter.connect(ambGain);
    ambGain.connect(this.masterGain);

    // Warm D-major9 / Dsus2 harmonic drone (D2, A2, E3, F#4 very soft)
    const freqs = [73.42, 110.0, 164.81, 293.66];
    const gains = [0.42, 0.3, 0.16, 0.08];
    const created: AudioNode[] = [filter, ambGain];

    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i < 2 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((i % 2 === 0 ? 1 : -1) * 3.5, now);

      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(gains[i], now);

      osc.connect(voiceGain);
      voiceGain.connect(filter);
      osc.start(now);
      created.push(osc, voiceGain);
    });

    // Slow breathing LFO on filter cutoff
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.09, now);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(95, now);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start(now);
    created.push(lfo, lfoGain);

    this.ambientFilter = filter;
    this.ambientGain = ambGain;
    this.ambientNodes = created;
    this.isAmbientRunning = true;
  }

  public setAmbientMood(chapterId: string): void {
    if (!this.ctx || !this.ambientFilter || !this.ambientGain || !this.isAmbientRunning) return;
    const now = this.ctx.currentTime;
    let cutoff = 380;
    let targetGain = 0.05;

    if (chapterId === 'sleep-wake') {
      cutoff = 230;
      targetGain = 0.036;
    } else if (chapterId === 'kinetic-blades' || chapterId === 'pipeline-flow') {
      cutoff = 440;
      targetGain = 0.052;
    } else if (chapterId === 'closing') {
      cutoff = 500;
      targetGain = 0.056;
    }

    this.ambientFilter.frequency.setTargetAtTime(cutoff, now, 0.45);
    this.ambientGain.gain.setTargetAtTime(targetGain, now, 0.45);
  }

  public stopAmbient(): void {
    if (!this.ctx || !this.ambientGain || !this.isAmbientRunning) return;
    const now = this.ctx.currentTime;
    const nodesToStop = [...this.ambientNodes];
    this.ambientGain.gain.cancelScheduledValues(now);
    this.ambientGain.gain.setTargetAtTime(0.0001, now, 0.15);

    this.isAmbientRunning = false;
    this.ambientNodes = [];
    this.ambientFilter = null;
    this.ambientGain = null;

    window.setTimeout(() => {
      nodesToStop.forEach((node) => {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          try {
            (node as OscillatorNode).stop();
          } catch {
            // already stopped
          }
        }
        try {
          node.disconnect();
        } catch {
          // already disconnected
        }
      });
    }, 550);
  }

  private playTone(
    freq: number,
    duration: number,
    peakGain = 0.05,
    type: OscillatorType = 'sine',
    delay = 0,
    endFreq?: number
  ): void {
    if (this.muted) return;
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
    }

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peakGain, start + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(start);
    osc.stop(start + duration + 0.03);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  }

  // Gentle notification ping for new video chapters
  public playChapterPing(chapterIndex: number): void {
    const scale = [587.33, 659.25, 739.99, 880.0, 493.88, 739.99, 880.0, 1174.66];
    const base = scale[chapterIndex % scale.length];
    this.playTone(base, 0.42, 0.045, 'sine', 0);
    this.playTone(base * 1.5, 0.5, 0.02, 'sine', 0.05);
  }

  // Soft arpeggio ping when PR preview cards pop in (Scene 1)
  public playPreviewCardPing(cardIndex: number): void {
    const notes = [587.33, 739.99, 880.0];
    const freq = notes[cardIndex % notes.length];
    this.playTone(freq, 0.28, 0.038, 'sine', 0);
  }

  // Silky kinetic blade fan tone (Scene 3)
  public playBladeExpand(bladeIndex: number): void {
    const pentatonic = [440, 493.88, 587.33, 659.25, 880];
    const freq = pentatonic[bladeIndex % pentatonic.length];
    this.playTone(freq * 0.85, 0.22, 0.032, 'triangle', 0, freq);
  }

  // Crisp micro-tick for 9-step pipeline progression (Scene 4)
  public playPipelineStep(stepIndex: number): void {
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 392.0, 783.99, 659.25, 587.33];
    const freq = notes[stepIndex % notes.length];
    this.playTone(freq, 0.16, 0.028, 'sine', 0);
  }

  // Sleep & Wake state transition cues (Scene 5)
  public playSleepCue(): void {
    this.playTone(659.25, 0.28, 0.038, 'sine', 0);
    this.playTone(440.0, 0.42, 0.035, 'sine', 0.11);
  }

  public playWakeCue(): void {
    this.playTone(440.0, 0.22, 0.035, 'sine', 0);
    this.playTone(587.33, 0.28, 0.04, 'sine', 0.08);
    this.playTone(880.0, 0.45, 0.036, 'sine', 0.16);
  }

  // Warm resolving chord on Economics / Closing
  public playResolveChord(): void {
    this.playTone(293.66, 0.75, 0.03, 'sine', 0);
    this.playTone(440.0, 0.8, 0.028, 'sine', 0.04);
    this.playTone(739.99, 0.9, 0.024, 'sine', 0.08);
  }

  // Subtle UI interaction sounds
  public playUiClick(): void {
    this.playTone(540, 0.065, 0.032, 'triangle', 0, 410);
  }

  public playPlayToggle(isNowPlaying: boolean): void {
    if (isNowPlaying) {
      this.playTone(440, 0.14, 0.035, 'sine', 0, 659.25);
    } else {
      this.playTone(523.25, 0.14, 0.03, 'sine', 0, 349.23);
    }
  }
}

export const mayflyAudio = new MayflyAudioEngine();
