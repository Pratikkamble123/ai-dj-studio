interface EffectsPanelProps {
  deckId: 'A' | 'B';
  reverb: number;
  delay: number;
  onReverbChange: (value: number) => void;
  onDelayChange: (value: number) => void;
  onSync: () => void;
}

export function EffectsPanel({
  deckId,
  reverb,
  delay,
  onReverbChange,
  onDelayChange,
  onSync,
}: EffectsPanelProps) {
  const deckColor = deckId === 'A' ? '#00ff88' : '#ff0088';

  return (
    <div className="bg-gray-900 rounded-xl p-4 border-2 border-gray-800 shadow-2xl">
      <h3 className="text-white text-center mb-3 font-bold" style={{ color: deckColor }}>
        Deck {deckId} Effects
      </h3>

      <div className="space-y-3">
        <div>
          <label className="text-white text-xs mb-1 block">Reverb</label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={reverb}
            onChange={(e) => onReverbChange(parseFloat(e.target.value))}
            className="w-full"
            style={{ accentColor: deckColor }}
          />
          <div className="text-xs text-gray-400 text-center mt-1">
            {Math.round(reverb * 100)}%
          </div>
        </div>

        <div>
          <label className="text-white text-xs mb-1 block">Delay</label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={delay}
            onChange={(e) => onDelayChange(parseFloat(e.target.value))}
            className="w-full"
            style={{ accentColor: deckColor }}
          />
          <div className="text-xs text-gray-400 text-center mt-1">
            {Math.round(delay * 100)}%
          </div>
        </div>

        <button
          onClick={onSync}
          className="w-full bg-gray-800 hover:bg-gray-700 text-white py-2 rounded-lg transition-all font-bold text-sm"
          style={{
            borderWidth: '2px',
            borderColor: deckColor + '40',
          }}
        >
          Sync BPM
        </button>
      </div>
    </div>
  );
}
