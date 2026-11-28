// Web Audio API soundscape & UI cues for Mayfly LaunchVideoStage

class MayflyAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientFilter: BiquadFilterNode | null = null;
  private ambientNodes: AudioNode[] = [];
  private isAmbientRunning = false;
  private muted = false;

  private createContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (this.ctx) return this.ctx;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 1;

    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -18;
    this.compressor.knee.value = 12;
    this.compressor.ratio.value = 3;
    this.compressor.attack.value = 0.008;
    this.compressor.release.value = 0.18;

    this.masterGain.connect(this.compressor);
    this.compressor.connect(this.ctx.destination);
    return this.ctx;
  }

  public async unlock(): Promise<boolean> {
    const ctx = this.createContext();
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
    this.masterGain.gain.setTargetAtTime(isMuted ? 0 : 1, now, 0.04);
  }

  public startAmbient(): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || ctx.state !== 'running' || this.muted) return;

    if (this.isAmbientRunning && this.ambientGain) {
      this.ambientGain.gain.cancelScheduledValues(ctx.currentTime);
      this.ambientGain.gain.setTargetAtTime(0.22, ctx.currentTime, 0.08);
      return;
    }

    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.Q.setValueAtTime(0.7, now);

    const ambGain = ctx.createGain();
    ambGain.gain.setValueAtTime(0.0001, now);
    ambGain.gain.linearRampToValueAtTime(0.22, now + 0.35);

    filter.connect(ambGain);
    ambGain.connect(this.masterGain);

    // Mix of low drone + mid/high voices so laptop speakers can hear it
    const freqs = [110.0, 164.81, 220.0, 329.63, 440.0];
    const gains = [0.28, 0.22, 0.2, 0.16, 0.12];
    const created: AudioNode[] = [filter, ambGain];

    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i < 2 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((i % 2 === 0 ? 1 : -1) * 4, now);

      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(gains[i], now);

      osc.connect(voiceGain);
      voiceGain.connect(filter);
      osc.start(now);
      created.push(osc, voiceGain);
    });

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.12, now);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(180, now);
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
    let cutoff = 2000;
    let targetGain = 0.22;

    if (chapterId === 'sleep-wake') {
      cutoff = 1400;
      targetGain = 0.18;
    } else if (chapterId === 'kinetic-blades' || chapterId === 'pipeline-flow') {
      cutoff = 2600;
      targetGain = 0.24;
    } else if (chapterId === 'closing') {
      cutoff = 2800;
      targetGain = 0.26;
    }

    this.ambientFilter.frequency.setTargetAtTime(cutoff, now, 0.25);
    this.ambientGain.gain.setTargetAtTime(targetGain, now, 0.25);
  }

  public stopAmbient(): void {
    if (!this.ctx || !this.ambientGain || !this.isAmbientRunning) return;
    const now = this.ctx.currentTime;
    const nodesToStop = [...this.ambientNodes];
    this.ambientGain.gain.cancelScheduledValues(now);
    this.ambientGain.gain.setTargetAtTime(0.0001, now, 0.08);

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
    }, 350);
  }

  private playTone(
    freq: number,
    duration: number,
    peakGain = 0.14,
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
    gain.gain.linearRampToValueAtTime(peakGain, start + 0.012);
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

  public playUnlockChime(): void {
    this.playTone(440, 0.18, 0.18, 'sine', 0, 659.25);
    this.playTone(659.25, 0.28, 0.14, 'triangle', 0.08, 880);
  }

  public playChapterPing(chapterIndex: number): void {
    const scale = [587.33, 659.25, 739.99, 880.0, 493.88, 739.99, 880.0, 1174.66];
    const base = scale[chapterIndex % scale.length];
    this.playTone(base, 0.36, 0.14, 'sine', 0);
    this.playTone(base * 1.5, 0.42, 0.08, 'triangle', 0.04);
  }

  public playPreviewCardPing(cardIndex: number): void {
    const notes = [587.33, 739.99, 880.0];
    const freq = notes[cardIndex % notes.length];
    this.playTone(freq, 0.24, 0.13, 'sine', 0);
  }

  public playBladeExpand(bladeIndex: number): void {
    const pentatonic = [440, 493.88, 587.33, 659.25, 880];
    const freq = pentatonic[bladeIndex % pentatonic.length];
    this.playTone(freq * 0.85, 0.22, 0.12, 'triangle', 0, freq);
  }

  public playPipelineStep(stepIndex: number): void {
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 392.0, 783.99, 659.25, 587.33];
    const freq = notes[stepIndex % notes.length];
    this.playTone(freq, 0.14, 0.11, 'triangle', 0);
  }

  public playSleepCue(): void {
    this.playTone(659.25, 0.24, 0.13, 'sine', 0);
    this.playTone(440.0, 0.38, 0.12, 'sine', 0.08);
  }

  public playWakeCue(): void {
    this.playTone(440.0, 0.2, 0.13, 'sine', 0);
    this.playTone(587.33, 0.24, 0.14, 'sine', 0.06);
    this.playTone(880.0, 0.4, 0.12, 'triangle', 0.12);
  }

  public playResolveChord(): void {
    this.playTone(293.66, 0.7, 0.12, 'sine', 0);
    this.playTone(440.0, 0.75, 0.11, 'triangle', 0.03);
    this.playTone(739.99, 0.85, 0.1, 'sine', 0.06);
  }

  public playUiClick(): void {
    this.playTone(620, 0.08, 0.12, 'triangle', 0, 410);
  }

  public playPlayToggle(isNowPlaying: boolean): void {
    if (isNowPlaying) {
      this.playTone(440, 0.16, 0.14, 'sine', 0, 659.25);
    } else {
      this.playTone(523.25, 0.16, 0.12, 'sine', 0, 349.23);
    }
  }
}

export const mayflyAudio = new MayflyAudioEngine();
