export enum GameStatus {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER'
}

export enum CharacterType {
  NINJA = 'NINJA',
  MAGICAL_GIRL = 'MAGICAL_GIRL',
  MECHA = 'MECHA',
  SHONEN_FOX = 'SHONEN_FOX',
  PIRATE_CAPTAIN = 'PIRATE_CAPTAIN'
}

export enum Difficulty {
  EASY = 'EASY',
  NORMAL = 'NORMAL',
  HARD = 'HARD',
  INSANE = 'INSANE'
}

export interface CharacterConfig {
  id: CharacterType;
  name: string;
  description: string;
  baseColor: string;
  emoji: string;
  stats: {
    jumpPower: number;
    gravity: number;
    speed: number;
    doubleJump: boolean;
  };
}

export interface GameState {
  score: number;
  highScore: number;
  status: GameStatus;
  distance: number;
}

export interface StoryResult {
  title: string;
  content: string;
}