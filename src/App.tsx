import { useEffect, useRef, useState } from 'react';
import { Music2, Disc3 } from 'lucide-react';
import { AudioEngine, Track } from './lib/audioEngine';
import { Deck } from './components/Deck';
import { Crossfader } from './components/Crossfader';
import { EffectsPanel } from './components/EffectsPanel';

interface DeckState {
  track: Track | null;
  isPlaying: boolean;
  volume: number;
  speed: number;
  currentTime: number;
  duration: number;
  bpm: number;
  bass: number;
  mid: number;
  treble: number;
  filter: number;
  reverb: number;
  delay: number;
  loopEnabled: boolean;
  waveformData: Uint8Array | null;
  frequencyData: Uint8Array | null;
}

function App() {
  const audioEngineRef = useRef<AudioEngine | null>(null);
  const animationFrameRef = useRef<number>();

  const [crossfaderValue, setCrossfaderValue] = useState(0.5);
  const [deckA, setDeckA] = useState<DeckState>({
    track: null,
    isPlaying: false,
    volume: 0.8,
    speed: 1,
    currentTime: 0,
    duration: 0,
    bpm: 0,
    bass: 0,
    mid: 0,
    treble: 0,
    filter: 1,
    reverb: 0,
    delay: 0,
    loopEnabled: false,
    waveformData: null,
    frequencyData: null,
  });

  const [deckB, setDeckB] = useState<DeckState>({
    track: null,
    isPlaying: false,
    volume: 0.8,
    speed: 1,
    currentTime: 0,
    duration: 0,
    bpm: 0,
    bass: 0,
    mid: 0,
    treble: 0,
    filter: 1,
    reverb: 0,
    delay: 0,
    loopEnabled: false,
    waveformData: null,
    frequencyData: null,
  });

  useEffect(() => {
    audioEngineRef.current = new AudioEngine();

    const updateVisualization = () => {
      if (!audioEngineRef.current) return;

      setDeckA((prev) => ({
        ...prev,
        currentTime: audioEngineRef.current!.getCurrentTime('A'),
        waveformData: audioEngineRef.current!.getWaveformData('A'),
        frequencyData: audioEngineRef.current!.getAnalyserData('A'),
      }));

      setDeckB((prev) => ({
        ...prev,
        currentTime: audioEngineRef.current!.getCurrentTime('B'),
        waveformData: audioEngineRef.current!.getWaveformData('B'),
        frequencyData: audioEngineRef.current!.getAnalyserData('B'),
      }));

      animationFrameRef.current = requestAnimationFrame(updateVisualization);
    };

    updateVisualization();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      audioEngineRef.current?.destroy();
    };
  }, []);

  const handleLoadTrackA = async (file: File) => {
    if (!audioEngineRef.current) return;

    const track: Track = {
      id: Math.random().toString(36),
      title: file.name.replace(/\.[^/.]+$/, ''),
      artist: 'Unknown Artist',
      file: file,
      duration: 0,
    };

    await audioEngineRef.current.loadTrackToDeck('A', track);
    const duration = audioEngineRef.current.getDuration('A');
    const bpm = await audioEngineRef.current.detectBPM('A');

    setDeckA((prev) => ({ ...prev, track, duration, bpm }));
  };

  const handleLoadTrackB = async (file: File) => {
    if (!audioEngineRef.current) return;

    const track: Track = {
      id: Math.random().toString(36),
      title: file.name.replace(/\.[^/.]+$/, ''),
      artist: 'Unknown Artist',
      file: file,
      duration: 0,
    };

    await audioEngineRef.current.loadTrackToDeck('B', track);
    const duration = audioEngineRef.current.getDuration('B');
    const bpm = await audioEngineRef.current.detectBPM('B');

    setDeckB((prev) => ({ ...prev, track, duration, bpm }));
  };

  const handlePlayA = () => {
    audioEngineRef.current?.play('A');
    setDeckA((prev) => ({ ...prev, isPlaying: true }));
  };

  const handlePauseA = () => {
    audioEngineRef.current?.pause('A');
    setDeckA((prev) => ({ ...prev, isPlaying: false }));
  };

  const handleStopA = () => {
    audioEngineRef.current?.stop('A');
    setDeckA((prev) => ({ ...prev, isPlaying: false, currentTime: 0 }));
  };

  const handlePlayB = () => {
    audioEngineRef.current?.play('B');
    setDeckB((prev) => ({ ...prev, isPlaying: true }));
  };

  const handlePauseB = () => {
    audioEngineRef.current?.pause('B');
    setDeckB((prev) => ({ ...prev, isPlaying: false }));
  };

  const handleStopB = () => {
    audioEngineRef.current?.stop('B');
    setDeckB((prev) => ({ ...prev, isPlaying: false, currentTime: 0 }));
  };

  const handleVolumeChangeA = (volume: number) => {
    audioEngineRef.current?.setVolume('A', volume);
    setDeckA((prev) => ({ ...prev, volume }));
  };

  const handleVolumeChangeB = (volume: number) => {
    audioEngineRef.current?.setVolume('B', volume);
    setDeckB((prev) => ({ ...prev, volume }));
  };

  const handleSpeedChangeA = (speed: number) => {
    audioEngineRef.current?.setSpeed('A', speed);
    setDeckA((prev) => ({ ...prev, speed }));
  };

  const handleSpeedChangeB = (speed: number) => {
    audioEngineRef.current?.setSpeed('B', speed);
    setDeckB((prev) => ({ ...prev, speed }));
  };

  const handleEQChangeA = (band: 'bass' | 'mid' | 'treble', value: number) => {
    audioEngineRef.current?.setEQ('A', band, value);
    setDeckA((prev) => ({ ...prev, [band]: value }));
  };

  const handleEQChangeB = (band: 'bass' | 'mid' | 'treble', value: number) => {
    audioEngineRef.current?.setEQ('B', band, value);
    setDeckB((prev) => ({ ...prev, [band]: value }));
  };

  const handleFilterChangeA = (value: number) => {
    audioEngineRef.current?.setFilter('A', value);
    setDeckA((prev) => ({ ...prev, filter: value }));
  };

  const handleFilterChangeB = (value: number) => {
    audioEngineRef.current?.setFilter('B', value);
    setDeckB((prev) => ({ ...prev, filter: value }));
  };

  const handleReverbChangeA = (value: number) => {
    audioEngineRef.current?.setReverb('A', value);
    setDeckA((prev) => ({ ...prev, reverb: value }));
  };

  const handleReverbChangeB = (value: number) => {
    audioEngineRef.current?.setReverb('B', value);
    setDeckB((prev) => ({ ...prev, reverb: value }));
  };

  const handleDelayChangeA = (value: number) => {
    audioEngineRef.current?.setDelay('A', value);
    setDeckA((prev) => ({ ...prev, delay: value }));
  };

  const handleDelayChangeB = (value: number) => {
    audioEngineRef.current?.setDelay('B', value);
    setDeckB((prev) => ({ ...prev, delay: value }));
  };

  const handleSeekA = (position: number) => {
    audioEngineRef.current?.seek('A', position);
  };

  const handleSeekB = (position: number) => {
    audioEngineRef.current?.seek('B', position);
  };

  const handleToggleLoopA = () => {
    audioEngineRef.current?.toggleLoop('A');
    setDeckA((prev) => ({ ...prev, loopEnabled: !prev.loopEnabled }));
  };

  const handleToggleLoopB = () => {
    audioEngineRef.current?.toggleLoop('B');
    setDeckB((prev) => ({ ...prev, loopEnabled: !prev.loopEnabled }));
  };

  const handleCrossfaderChange = (value: number) => {
    audioEngineRef.current?.setCrossfader(value);
    setCrossfaderValue(value);
  };

  const handleSyncDecks = () => {
    audioEngineRef.current?.syncDecks();
  };

  return (
    <div className="min-h-screen bg-black text-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Disc3 size={48} className="text-cyan-400 animate-spin" style={{ animationDuration: '3s' }} />
            <h1 className="text-5xl font-bold bg-gradient-to-r from-cyan-400 via-green-400 to-pink-500 text-transparent bg-clip-text">
              AI DJ Studio
            </h1>
            <Music2 size={48} className="text-pink-500" />
          </div>
          <p className="text-gray-400 text-lg">Professional DJ Mixing Console</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <Deck
            deckId="A"
            track={deckA.track}
            isPlaying={deckA.isPlaying}
            currentTime={deckA.currentTime}
            duration={deckA.duration}
            volume={deckA.volume}
            speed={deckA.speed}
            bpm={deckA.bpm}
            bass={deckA.bass}
            mid={deckA.mid}
            treble={deckA.treble}
            filter={deckA.filter}
            waveformData={deckA.waveformData}
            frequencyData={deckA.frequencyData}
            loopEnabled={deckA.loopEnabled}
            onPlay={handlePlayA}
            onPause={handlePauseA}
            onStop={handleStopA}
            onSeek={handleSeekA}
            onVolumeChange={handleVolumeChangeA}
            onSpeedChange={handleSpeedChangeA}
            onEQChange={handleEQChangeA}
            onFilterChange={handleFilterChangeA}
            onToggleLoop={handleToggleLoopA}
            onLoadTrack={handleLoadTrackA}
          />

          <Deck
            deckId="B"
            track={deckB.track}
            isPlaying={deckB.isPlaying}
            currentTime={deckB.currentTime}
            duration={deckB.duration}
            volume={deckB.volume}
            speed={deckB.speed}
            bpm={deckB.bpm}
            bass={deckB.bass}
            mid={deckB.mid}
            treble={deckB.treble}
            filter={deckB.filter}
            waveformData={deckB.waveformData}
            frequencyData={deckB.frequencyData}
            loopEnabled={deckB.loopEnabled}
            onPlay={handlePlayB}
            onPause={handlePauseB}
            onStop={handleStopB}
            onSeek={handleSeekB}
            onVolumeChange={handleVolumeChangeB}
            onSpeedChange={handleSpeedChangeB}
            onEQChange={handleEQChangeB}
            onFilterChange={handleFilterChangeB}
            onToggleLoop={handleToggleLoopB}
            onLoadTrack={handleLoadTrackB}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <EffectsPanel
            deckId="A"
            reverb={deckA.reverb}
            delay={deckA.delay}
            onReverbChange={handleReverbChangeA}
            onDelayChange={handleDelayChangeA}
            onSync={handleSyncDecks}
          />

          <Crossfader value={crossfaderValue} onChange={handleCrossfaderChange} />

          <EffectsPanel
            deckId="B"
            reverb={deckB.reverb}
            delay={deckB.delay}
            onReverbChange={handleReverbChangeB}
            onDelayChange={handleDelayChangeB}
            onSync={handleSyncDecks}
          />
        </div>

        <footer className="mt-8 text-center text-gray-500 text-sm">
          <p>Load audio files and start mixing like a pro DJ</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
