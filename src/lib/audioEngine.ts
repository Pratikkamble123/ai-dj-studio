export interface Track {
  id: string;
  title: string;
  artist: string;
  file: File | string;
  duration: number;
  bpm?: number;
}

export interface DeckState {
  track: Track | null;
  isPlaying: boolean;
  volume: number;
  speed: number;
  position: number;
  cuePoints: number[];
  loopStart: number | null;
  loopEnd: number | null;
  loopEnabled: boolean;
}

export interface EffectsState {
  bass: number;
  mid: number;
  treble: number;
  filter: number;
  reverb: number;
  delay: number;
}

export class AudioEngine {
  private audioContext: AudioContext;
  private deckA: AudioDeck;
  private deckB: AudioDeck;
  private masterGain: GainNode;
  private crossfader: number = 0.5;
  private analyserA: AnalyserNode;
  private analyserB: AnalyserNode;

  constructor() {
    this.audioContext = new AudioContext();
    this.masterGain = this.audioContext.createGain();
    this.masterGain.connect(this.audioContext.destination);

    this.analyserA = this.audioContext.createAnalyser();
    this.analyserA.fftSize = 2048;

    this.analyserB = this.audioContext.createAnalyser();
    this.analyserB.fftSize = 2048;

    this.deckA = new AudioDeck(this.audioContext, this.masterGain, this.analyserA);
    this.deckB = new AudioDeck(this.audioContext, this.masterGain, this.analyserB);
  }

  async loadTrackToDeck(deck: 'A' | 'B', track: Track): Promise<void> {
    const audioDeck = deck === 'A' ? this.deckA : this.deckB;
    await audioDeck.loadTrack(track);
  }

  play(deck: 'A' | 'B'): void {
    const audioDeck = deck === 'A' ? this.deckA : this.deckB;
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
    audioDeck.play();
  }

  pause(deck: 'A' | 'B'): void {
    const audioDeck = deck === 'A' ? this.deckA : this.deckB;
    audioDeck.pause();
  }

  stop(deck: 'A' | 'B'): void {
    const audioDeck = deck === 'A' ? this.deckA : this.deckB;
    audioDeck.stop();
  }

  setVolume(deck: 'A' | 'B', volume: number): void {
    const audioDeck = deck === 'A' ? this.deckA : this.deckB;
    audioDeck.setVolume(volume);
  }

  setSpeed(deck: 'A' | 'B', speed: number): void {
    const audioDeck = deck === 'A' ? this.deckA : this.deckB;
    audioDeck.setSpeed(speed);
  }

  setCrossfader(value: number): void {
    this.crossfader = Math.max(0, Math.min(1, value));

    const volumeA = Math.cos(this.crossfader * Math.PI / 2);
    const volumeB = Math.sin(this.crossfader * Math.PI / 2);

    this.deckA.setCrossfaderVolume(volumeA);
    this.deckB.setCrossfaderVolume(volumeB);
  }

  setEQ(deck: 'A' | 'B', band: 'bass' | 'mid' | 'treble', value: number): void {
    const audioDeck = deck === 'A' ? this.deckA : this.deckB;
    audioDeck.setEQ(band, value);
  }

  setFilter(deck: 'A' | 'B', value: number): void {
    const audioDeck = deck === 'A' ? this.deckA : this.deckB;
    audioDeck.setFilter(value);
  }

  setReverb(deck: 'A' | 'B', value: number): void {
    const audioDeck = deck === 'A' ? this.deckA : this.deckB;
    audioDeck.setReverb(value);
  }

  setDelay(deck: 'A' | 'B', value: number): void {
    const audioDeck = deck === 'A' ? this.deckA : this.deckB;
    audioDeck.setDelay(value);
  }

  seek(deck: 'A' | 'B', position: number): void {
    const audioDeck = deck === 'A' ? this.deckA : this.deckB;
    audioDeck.seek(position);
  }

  addCuePoint(deck: 'A' | 'B', position: number): void {
    const audioDeck = deck === 'A' ? this.deckA : this.deckB;
    audioDeck.addCuePoint(position);
  }

  jumpToCue(deck: 'A' | 'B', index: number): void {
    const audioDeck = deck === 'A' ? this.deckA : this.deckB;
    audioDeck.jumpToCue(index);
  }

  setLoop(deck: 'A' | 'B', start: number, end: number): void {
    const audioDeck = deck === 'A' ? this.deckA : this.deckB;
    audioDeck.setLoop(start, end);
  }

  toggleLoop(deck: 'A' | 'B'): void {
    const audioDeck = deck === 'A' ? this.deckA : this.deckB;
    audioDeck.toggleLoop();
  }

  getCurrentTime(deck: 'A' | 'B'): number {
    const audioDeck = deck === 'A' ? this.deckA : this.deckB;
    return audioDeck.getCurrentTime();
  }

  getDuration(deck: 'A' | 'B'): number {
    const audioDeck = deck === 'A' ? this.deckA : this.deckB;
    return audioDeck.getDuration();
  }

  getAnalyserData(deck: 'A' | 'B'): Uint8Array {
    const analyser = deck === 'A' ? this.analyserA : this.analyserB;
    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(dataArray);
    return dataArray;
  }

  getWaveformData(deck: 'A' | 'B'): Uint8Array {
    const analyser = deck === 'A' ? this.analyserA : this.analyserB;
    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteTimeDomainData(dataArray);
    return dataArray;
  }

  async detectBPM(deck: 'A' | 'B'): Promise<number> {
    const audioDeck = deck === 'A' ? this.deckA : this.deckB;
    return await audioDeck.detectBPM();
  }

  syncDecks(): void {
    const bpmA = this.deckA.getBPM();
    const bpmB = this.deckB.getBPM();

    if (bpmA && bpmB && bpmA !== bpmB) {
      const ratio = bpmA / bpmB;
      this.deckB.setSpeed(ratio);
    }
  }

  destroy(): void {
    this.deckA.destroy();
    this.deckB.destroy();
    this.audioContext.close();
  }
}

class AudioDeck {
  private audioContext: AudioContext;
  private audioBuffer: AudioBuffer | null = null;
  private source: AudioBufferSourceNode | null = null;
  private gainNode: GainNode;
  private crossfaderGain: GainNode;
  private eqBass: BiquadFilterNode;
  private eqMid: BiquadFilterNode;
  private eqTreble: BiquadFilterNode;
  private filterNode: BiquadFilterNode;
  private reverbGain: GainNode;
  private delayNode: DelayNode;
  private delayGain: GainNode;
  private convolverNode: ConvolverNode;
  private analyser: AnalyserNode;

  private track: Track | null = null;
  private isPlaying: boolean = false;
  private startTime: number = 0;
  private pauseTime: number = 0;
  private playbackRate: number = 1;
  private cuePoints: number[] = [];
  private loopStart: number | null = null;
  private loopEnd: number | null = null;
  private loopEnabled: boolean = false;
  private bpm: number = 0;

  constructor(audioContext: AudioContext, destination: AudioNode, analyser: AnalyserNode) {
    this.audioContext = audioContext;
    this.analyser = analyser;

    this.gainNode = audioContext.createGain();
    this.gainNode.gain.value = 0.8;

    this.crossfaderGain = audioContext.createGain();
    this.crossfaderGain.gain.value = 1;

    this.eqBass = audioContext.createBiquadFilter();
    this.eqBass.type = 'lowshelf';
    this.eqBass.frequency.value = 100;
    this.eqBass.gain.value = 0;

    this.eqMid = audioContext.createBiquadFilter();
    this.eqMid.type = 'peaking';
    this.eqMid.frequency.value = 1000;
    this.eqMid.Q.value = 0.5;
    this.eqMid.gain.value = 0;

    this.eqTreble = audioContext.createBiquadFilter();
    this.eqTreble.type = 'highshelf';
    this.eqTreble.frequency.value = 10000;
    this.eqTreble.gain.value = 0;

    this.filterNode = audioContext.createBiquadFilter();
    this.filterNode.type = 'lowpass';
    this.filterNode.frequency.value = 22050;
    this.filterNode.Q.value = 1;

    this.reverbGain = audioContext.createGain();
    this.reverbGain.gain.value = 0;

    this.convolverNode = audioContext.createConvolver();
    this.createReverbImpulse();

    this.delayNode = audioContext.createDelay(5);
    this.delayNode.delayTime.value = 0;

    this.delayGain = audioContext.createGain();
    this.delayGain.gain.value = 0;

    this.gainNode
      .connect(this.eqBass)
      .connect(this.eqMid)
      .connect(this.eqTreble)
      .connect(this.filterNode)
      .connect(this.crossfaderGain)
      .connect(this.analyser)
      .connect(destination);

    this.crossfaderGain.connect(this.convolverNode);
    this.convolverNode.connect(this.reverbGain);
    this.reverbGain.connect(destination);

    this.crossfaderGain.connect(this.delayNode);
    this.delayNode.connect(this.delayGain);
    this.delayGain.connect(this.crossfaderGain);
  }

  private createReverbImpulse(): void {
    const rate = this.audioContext.sampleRate;
    const length = rate * 2;
    const impulse = this.audioContext.createBuffer(2, length, rate);

    for (let channel = 0; channel < 2; channel++) {
      const channelData = impulse.getChannelData(channel);
      for (let i = 0; i < length; i++) {
        channelData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2);
      }
    }

    this.convolverNode.buffer = impulse;
  }

  async loadTrack(track: Track): Promise<void> {
    this.track = track;

    try {
      let arrayBuffer: ArrayBuffer;

      if (track.file instanceof File) {
        arrayBuffer = await track.file.arrayBuffer();
      } else {
        const response = await fetch(track.file);
        arrayBuffer = await response.arrayBuffer();
      }

      this.audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);

      if (!track.bpm) {
        this.bpm = await this.detectBPM();
      } else {
        this.bpm = track.bpm;
      }
    } catch (error) {
      console.error('Error loading track:', error);
      throw error;
    }
  }

  play(): void {
    if (!this.audioBuffer) return;

    if (this.source) {
      this.source.stop();
      this.source.disconnect();
    }

    this.source = this.audioContext.createBufferSource();
    this.source.buffer = this.audioBuffer;
    this.source.playbackRate.value = this.playbackRate;
    this.source.connect(this.gainNode);

    if (this.loopEnabled && this.loopStart !== null && this.loopEnd !== null) {
      this.source.loop = true;
      this.source.loopStart = this.loopStart;
      this.source.loopEnd = this.loopEnd;
    }

    const offset = this.pauseTime % this.audioBuffer.duration;
    this.source.start(0, offset);
    this.startTime = this.audioContext.currentTime - offset;
    this.isPlaying = true;
  }

  pause(): void {
    if (this.source && this.isPlaying) {
      this.pauseTime = this.getCurrentTime();
      this.source.stop();
      this.isPlaying = false;
    }
  }

  stop(): void {
    if (this.source) {
      this.source.stop();
      this.source.disconnect();
      this.source = null;
    }
    this.isPlaying = false;
    this.pauseTime = 0;
    this.startTime = 0;
  }

  setVolume(volume: number): void {
    this.gainNode.gain.setTargetAtTime(
      Math.max(0, Math.min(1, volume)),
      this.audioContext.currentTime,
      0.01
    );
  }

  setCrossfaderVolume(volume: number): void {
    this.crossfaderGain.gain.setTargetAtTime(
      Math.max(0, Math.min(1, volume)),
      this.audioContext.currentTime,
      0.01
    );
  }

  setSpeed(speed: number): void {
    this.playbackRate = Math.max(0.5, Math.min(2, speed));
    if (this.source) {
      this.source.playbackRate.setTargetAtTime(
        this.playbackRate,
        this.audioContext.currentTime,
        0.01
      );
    }
  }

  setEQ(band: 'bass' | 'mid' | 'treble', value: number): void {
    const gain = Math.max(-12, Math.min(12, value));

    switch (band) {
      case 'bass':
        this.eqBass.gain.setTargetAtTime(gain, this.audioContext.currentTime, 0.01);
        break;
      case 'mid':
        this.eqMid.gain.setTargetAtTime(gain, this.audioContext.currentTime, 0.01);
        break;
      case 'treble':
        this.eqTreble.gain.setTargetAtTime(gain, this.audioContext.currentTime, 0.01);
        break;
    }
  }

  setFilter(value: number): void {
    const frequency = 20 + (value * 22030);
    this.filterNode.frequency.setTargetAtTime(
      frequency,
      this.audioContext.currentTime,
      0.01
    );
  }

  setReverb(value: number): void {
    this.reverbGain.gain.setTargetAtTime(
      Math.max(0, Math.min(1, value)),
      this.audioContext.currentTime,
      0.01
    );
  }

  setDelay(value: number): void {
    this.delayNode.delayTime.setTargetAtTime(
      value * 2,
      this.audioContext.currentTime,
      0.01
    );
    this.delayGain.gain.setTargetAtTime(
      Math.max(0, Math.min(0.7, value)),
      this.audioContext.currentTime,
      0.01
    );
  }

  seek(position: number): void {
    if (!this.audioBuffer) return;

    this.pauseTime = Math.max(0, Math.min(this.audioBuffer.duration, position));

    if (this.isPlaying) {
      this.pause();
      this.play();
    }
  }

  addCuePoint(position: number): void {
    if (!this.cuePoints.includes(position)) {
      this.cuePoints.push(position);
      this.cuePoints.sort((a, b) => a - b);
    }
  }

  jumpToCue(index: number): void {
    if (index >= 0 && index < this.cuePoints.length) {
      this.seek(this.cuePoints[index]);
    }
  }

  setLoop(start: number, end: number): void {
    this.loopStart = start;
    this.loopEnd = end;

    if (this.source) {
      this.source.loop = this.loopEnabled;
      this.source.loopStart = start;
      this.source.loopEnd = end;
    }
  }

  toggleLoop(): void {
    this.loopEnabled = !this.loopEnabled;

    if (this.source) {
      this.source.loop = this.loopEnabled;
    }
  }

  getCurrentTime(): number {
    if (this.isPlaying && this.audioBuffer) {
      return ((this.audioContext.currentTime - this.startTime) * this.playbackRate) % this.audioBuffer.duration;
    }
    return this.pauseTime;
  }

  getDuration(): number {
    return this.audioBuffer?.duration || 0;
  }

  getBPM(): number {
    return this.bpm;
  }

  async detectBPM(): Promise<number> {
    if (!this.audioBuffer) return 0;

    const offlineContext = new OfflineAudioContext(
      1,
      this.audioBuffer.length,
      this.audioBuffer.sampleRate
    );

    const source = offlineContext.createBufferSource();
    source.buffer = this.audioBuffer;

    const lowpass = offlineContext.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 150;

    source.connect(lowpass);
    lowpass.connect(offlineContext.destination);
    source.start(0);

    const renderedBuffer = await offlineContext.startRendering();
    const channelData = renderedBuffer.getChannelData(0);

    const peaks: number[] = [];
    const threshold = 0.3;
    const minDistance = renderedBuffer.sampleRate * 0.3;

    for (let i = 0; i < channelData.length; i++) {
      if (Math.abs(channelData[i]) > threshold) {
        if (peaks.length === 0 || i - peaks[peaks.length - 1] > minDistance) {
          peaks.push(i);
        }
      }
    }

    if (peaks.length < 2) return 0;

    const intervals: number[] = [];
    for (let i = 1; i < peaks.length; i++) {
      intervals.push(peaks[i] - peaks[i - 1]);
    }

    const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const bpm = Math.round((60 * renderedBuffer.sampleRate) / avgInterval);

    return Math.max(60, Math.min(200, bpm));
  }

  destroy(): void {
    if (this.source) {
      this.source.stop();
      this.source.disconnect();
    }
    this.gainNode.disconnect();
    this.crossfaderGain.disconnect();
    this.eqBass.disconnect();
    this.eqMid.disconnect();
    this.eqTreble.disconnect();
    this.filterNode.disconnect();
    this.reverbGain.disconnect();
    this.delayNode.disconnect();
    this.delayGain.disconnect();
    this.convolverNode.disconnect();
  }
}
