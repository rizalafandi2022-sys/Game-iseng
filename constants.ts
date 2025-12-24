import { CharacterConfig, CharacterType, Difficulty } from './types';

export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 400;
export const GRAVITY_DEFAULT = 0.6;
export const JUMP_POWER_DEFAULT = -12;
export const OBSTACLE_SPEED = 6;
export const SPAWN_RATE = 100; // Frames

export const DIFFICULTY_SETTINGS: Record<Difficulty, { label: string; speedMod: number; spawnRate: number; scoreMultiplier: number; color: string }> = {
  [Difficulty.EASY]: {
    label: "EASY",
    speedMod: 0.8,
    spawnRate: 140,
    scoreMultiplier: 1,
    color: "#4ade80" // Green
  },
  [Difficulty.NORMAL]: {
    label: "NORMAL",
    speedMod: 1.0,
    spawnRate: 110,
    scoreMultiplier: 1.5,
    color: "#fbbf24" // Amber
  },
  [Difficulty.HARD]: {
    label: "HARD",
    speedMod: 1.3,
    spawnRate: 90,
    scoreMultiplier: 2.5,
    color: "#f87171" // Red
  },
  [Difficulty.INSANE]: {
    label: "INSANE",
    speedMod: 1.6,
    spawnRate: 70,
    scoreMultiplier: 4,
    color: "#c084fc" // Purple
  }
};

export const CHARACTERS: Record<CharacterType, CharacterConfig> = {
  [CharacterType.NINJA]: {
    id: CharacterType.NINJA,
    name: "Kaze the Shinobi",
    description: "Fast runner with double jump capabilities.",
    baseColor: "#ef4444", // Red
    emoji: "🥷",
    stats: {
      jumpPower: -10,
      gravity: 0.6,
      speed: 7,
      doubleJump: true
    }
  },
  [CharacterType.SHONEN_FOX]: {
    id: CharacterType.SHONEN_FOX,
    name: "Leaf Village Hero",
    description: "Believe it! Uses chakra for extra speed.",
    baseColor: "#f97316", // Orange
    emoji: "🦊",
    stats: {
      jumpPower: -11,
      gravity: 0.55,
      speed: 8, // Faster base speed
      doubleJump: true
    }
  },
  [CharacterType.PIRATE_CAPTAIN]: {
    id: CharacterType.PIRATE_CAPTAIN,
    name: "Straw Hat Captain",
    description: "Rubber body allows for massive jumps.",
    baseColor: "#eab308", // Yellow
    emoji: "👒",
    stats: {
      jumpPower: -16, // Very high jump
      gravity: 0.7,
      speed: 6.5,
      doubleJump: true
    }
  },
  [CharacterType.MAGICAL_GIRL]: {
    id: CharacterType.MAGICAL_GIRL,
    name: "Luna Starlight",
    description: "Floats gracefully. Low gravity, high jumps.",
    baseColor: "#d8b4fe", // Purple
    emoji: "🧚‍♀️",
    stats: {
      jumpPower: -14,
      gravity: 0.4,
      speed: 6,
      doubleJump: false
    }
  },
  [CharacterType.MECHA]: {
    id: CharacterType.MECHA,
    name: "RX-Zero",
    description: "Heavy metal. Falls fast, jumps quick.",
    baseColor: "#3b82f6", // Blue
    emoji: "🤖",
    stats: {
      jumpPower: -13,
      gravity: 0.9,
      speed: 6,
      doubleJump: false
    }
  }
};