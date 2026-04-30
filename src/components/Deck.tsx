import { useEffect, useState } from 'react';
import { Play, Pause, SkipForward, Repeat } from 'lucide-react';
import { WaveformVisualizer } from './WaveformVisualizer';
import { Track } from '../lib/audioEngine';

interface DeckProps {
  deckId: 'A' | 'B';
  track: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  speed: number;
  bpm: number;
  bass: number;
  mid: number;
  treble: number;
  filter: number;
  waveformData: Uint8Array | null;
  frequencyData: Uint8Array | null;
  loopEnabled: boolean;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onSeek: (position: number) => void;
  onVolumeChange: (volume: number) => void;
  onSpeedChange: (speed: number) => void;
  onEQChange: (band: 'bass' | 'mid' | 'treble', value: number) => void;
  onFilterChange: (value: number) => void;
  onToggleLoop: () => void;
  onLoadTrack: (file: File) => void;
}

export function Deck({
  deckId,
  track,
  isPlaying,
  currentTime,
  duration,
  volume,
  speed,
  bpm,
  bass,
  mid,
  treble,
  filter,
  waveformData,
  frequencyData,
  loopEnabled,
  onPlay,
  onPause,
  onStop,
  onSeek,
  onVolumeChange,
  onSpeedChange,
  onEQChange,
  onFilterChange,
  onToggleLoop,
  onLoadTrack,
}: DeckProps) {
  const [isDragging, setIsDragging] = useState(false);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onLoadTrack(file);
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    onSeek(percentage * duration);
  };

  const deckColor = deckId === 'A' ? '#00ff88' : '#ff0088';

  return (
    <div className="bg-gray-900 rounded-xl p-6 border-2 border-gray-800 shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1" style={{ background: deckColor, boxShadow: `0 0 20px ${deckColor}` }}></div>

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold"
            style={{
              background: `linear-gradient(135deg, ${deckColor}40, ${deckColor}20)`,
              border: `2px solid ${deckColor}`,
              boxShadow: `0 0 30px ${deckColor}80`,
              color: deckColor
            }}
          >
            {deckId}
          </div>
          <div>
            <h3 className="text-white font-bold text-lg">{track?.title || 'No Track Loaded'}</h3>
            <p className="text-gray-400 text-sm">{track?.artist || 'Select a track'}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-white font-mono text-2xl font-bold" style={{ color: deckColor }}>
            {bpm > 0 ? `${bpm} BPM` : '--'}
          </span>
        </div>
      </div>

      <div className="mb-4">
        <WaveformVisualizer
          dataArray={waveformData}
          width={400}
          height={80}
          color={deckColor}
          type="waveform"
        />
      </div>

      <div className="mb-4">
        <WaveformVisualizer
          dataArray={frequencyData}
          width={400}
          height={60}
          color={deckColor}
          type="frequency"
        />
      </div>

      <div
        className="h-2 bg-gray-800 rounded-full mb-2 cursor-pointer relative overflow-hidden"
        onClick={handleSeek}
      >
        <div
          className="h-full rounded-full transition-all"
          style={{
            width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%`,
            background: `linear-gradient(90deg, ${deckColor}, ${deckColor}80)`,
            boxShadow: `0 0 10px ${deckColor}`
          }}
        ></div>
      </div>

      <div className="flex justify-between text-xs text-gray-400 mb-4">
        <span>{formatTime(currentTime)}</span>
        <span>{formatTime(duration)}</span>
      </div>

      <div className="grid grid-cols-4 gap-2 mb-4">
        <button
          onClick={isPlaying ? onPause : onPlay}
          disabled={!track}
          className="bg-gray-800 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-white p-3 rounded-lg transition-all flex items-center justify-center"
          style={isPlaying ? { backgroundColor: deckColor + '40', borderColor: deckColor, borderWidth: '2px' } : {}}
        >
          {isPlaying ? <Pause size={20} /> : <Play size={20} />}
        </button>

        <button
          onClick={onStop}
          disabled={!track}
          className="bg-gray-800 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-white p-3 rounded-lg transition-all flex items-center justify-center"
        >
          <SkipForward size={20} />
        </button>

        <button
          onClick={onToggleLoop}
          disabled={!track}
          className="bg-gray-800 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-white p-3 rounded-lg transition-all flex items-center justify-center"
          style={loopEnabled ? { backgroundColor: deckColor + '40', borderColor: deckColor, borderWidth: '2px' } : {}}
        >
          <Repeat size={20} />
        </button>

        <label className="bg-gray-800 hover:bg-gray-700 text-white p-3 rounded-lg transition-all cursor-pointer flex items-center justify-center text-xs">
          Load
          <input
            type="file"
            accept="audio/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label className="text-white text-xs mb-1 block">Volume</label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
            className="w-full accent-green-500"
          />
        </div>

        <div>
          <label className="text-white text-xs mb-1 block">Speed ({speed.toFixed(2)}x)</label>
          <input
            type="range"
            min="0.5"
            max="2"
            step="0.01"
            value={speed}
            onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
            className="w-full accent-blue-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-4">
        <div>
          <label className="text-white text-xs mb-1 block text-center">Bass</label>
          <input
            type="range"
            min="-12"
            max="12"
            step="0.5"
            value={bass}
            onChange={(e) => onEQChange('bass', parseFloat(e.target.value))}
            className="w-full accent-red-500"
            orient="vertical"
          />
          <div className="text-center text-xs text-gray-400 mt-1">{bass > 0 ? '+' : ''}{bass.toFixed(1)}</div>
        </div>

        <div>
          <label className="text-white text-xs mb-1 block text-center">Mid</label>
          <input
            type="range"
            min="-12"
            max="12"
            step="0.5"
            value={mid}
            onChange={(e) => onEQChange('mid', parseFloat(e.target.value))}
            className="w-full accent-yellow-500"
          />
          <div className="text-center text-xs text-gray-400 mt-1">{mid > 0 ? '+' : ''}{mid.toFixed(1)}</div>
        </div>

        <div>
          <label className="text-white text-xs mb-1 block text-center">Treble</label>
          <input
            type="range"
            min="-12"
            max="12"
            step="0.5"
            value={treble}
            onChange={(e) => onEQChange('treble', parseFloat(e.target.value))}
            className="w-full accent-blue-500"
          />
          <div className="text-center text-xs text-gray-400 mt-1">{treble > 0 ? '+' : ''}{treble.toFixed(1)}</div>
        </div>
      </div>

      <div>
        <label className="text-white text-xs mb-1 block">Filter</label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={filter}
          onChange={(e) => onFilterChange(parseFloat(e.target.value))}
          className="w-full accent-purple-500"
        />
      </div>
    </div>
  );
}
