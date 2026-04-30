interface CrossfaderProps {
  value: number;
  onChange: (value: number) => void;
}

export function Crossfader({ value, onChange }: CrossfaderProps) {
  return (
    <div className="bg-gray-900 rounded-xl p-6 border-2 border-gray-800 shadow-2xl">
      <h3 className="text-white text-center mb-4 font-bold text-lg">Crossfader</h3>

      <div className="flex items-center gap-4">
        <div className="flex flex-col items-center">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg mb-2"
            style={{
              background: `linear-gradient(135deg, #00ff8840, #00ff8820)`,
              border: '2px solid #00ff88',
              boxShadow: `0 0 ${(1 - value) * 30}px #00ff88`,
              color: '#00ff88',
              opacity: 0.4 + (1 - value) * 0.6
            }}
          >
            A
          </div>
          <div className="text-gray-400 text-xs">{Math.round((1 - value) * 100)}%</div>
        </div>

        <div className="flex-1 relative">
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={value}
            onChange={(e) => onChange(parseFloat(e.target.value))}
            className="w-full h-3 bg-gray-800 rounded-full appearance-none cursor-pointer crossfader-input"
            style={{
              background: `linear-gradient(90deg, #00ff88 0%, #00ff88 ${(1 - value) * 50}%, #666 ${(1 - value) * 50}%, #666 ${50 + value * 50}%, #ff0088 ${50 + value * 50}%, #ff0088 100%)`
            }}
          />

          <div
            className="absolute top-1/2 -translate-y-1/2 w-6 h-10 rounded-lg pointer-events-none shadow-lg border-2"
            style={{
              left: `calc(${value * 100}% - 12px)`,
              background: 'linear-gradient(135deg, #1a1a1a, #333)',
              borderColor: value < 0.5 ? '#00ff88' : '#ff0088',
              boxShadow: `0 0 20px ${value < 0.5 ? '#00ff88' : '#ff0088'}80`
            }}
          ></div>
        </div>

        <div className="flex flex-col items-center">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg mb-2"
            style={{
              background: `linear-gradient(135deg, #ff008840, #ff008820)`,
              border: '2px solid #ff0088',
              boxShadow: `0 0 ${value * 30}px #ff0088`,
              color: '#ff0088',
              opacity: 0.4 + value * 0.6
            }}
          >
            B
          </div>
          <div className="text-gray-400 text-xs">{Math.round(value * 100)}%</div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs text-gray-400">
        <button
          onClick={() => onChange(0)}
          className="bg-gray-800 hover:bg-gray-700 py-2 rounded transition-all"
        >
          Full A
        </button>
        <button
          onClick={() => onChange(0.5)}
          className="bg-gray-800 hover:bg-gray-700 py-2 rounded transition-all"
        >
          Center
        </button>
        <button
          onClick={() => onChange(1)}
          className="bg-gray-800 hover:bg-gray-700 py-2 rounded transition-all"
        >
          Full B
        </button>
      </div>
    </div>
  );
}
