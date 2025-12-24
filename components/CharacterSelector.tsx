import React from 'react';
import { CHARACTERS } from '../constants';
import { CharacterConfig, CharacterType } from '../types';

interface CharacterSelectorProps {
  onSelect: (char: CharacterConfig) => void;
  selectedId: CharacterType;
}

const CharacterSelector: React.FC<CharacterSelectorProps> = ({ onSelect, selectedId }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 w-full max-w-4xl px-4">
      {Object.values(CHARACTERS).map((char) => {
        const isSelected = selectedId === char.id;
        return (
          <button
            key={char.id}
            onClick={() => onSelect(char)}
            className={`
              relative overflow-hidden p-6 rounded-xl border-2 transition-all duration-300 group
              ${isSelected 
                ? `border-[${char.baseColor}] bg-gray-800 scale-105 shadow-[0_0_20px_${char.baseColor}]` 
                : 'border-gray-700 bg-gray-900/80 hover:bg-gray-800 hover:border-gray-500'}
            `}
            style={{ borderColor: isSelected ? char.baseColor : undefined }}
          >
            {/* Hover Glare */}
            <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />

            <div className="text-6xl mb-4 transform group-hover:scale-110 transition-transform duration-300">
              {char.emoji}
            </div>
            
            <h3 className="font-anime text-2xl mb-1 text-white tracking-wider">
              {char.name}
            </h3>
            
            <p className="text-gray-400 text-sm mb-4 min-h-[40px]">
              {char.description}
            </p>

            <div className="space-y-2">
              <StatBar label="Speed" value={char.stats.speed} max={10} color={char.baseColor} />
              <StatBar label="Jump" value={Math.abs(char.stats.jumpPower)} max={15} color={char.baseColor} />
            </div>

            {char.stats.doubleJump && (
              <div className="mt-4 inline-block px-2 py-1 bg-yellow-500/20 text-yellow-400 text-xs font-bold uppercase rounded border border-yellow-500/50">
                Double Jump
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
};

const StatBar: React.FC<{ label: string; value: number; max: number; color: string }> = ({ label, value, max, color }) => (
  <div className="flex items-center text-xs">
    <span className="w-12 text-gray-400">{label}</span>
    <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
      <div 
        className="h-full rounded-full"
        style={{ width: `${(value / max) * 100}%`, backgroundColor: color }}
      />
    </div>
  </div>
);

export default CharacterSelector;