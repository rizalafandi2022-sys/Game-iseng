import React, { useState, useEffect } from 'react';
import GameCanvas from './components/GameCanvas';
import CharacterSelector from './components/CharacterSelector';
import { CHARACTERS, DIFFICULTY_SETTINGS } from './constants';
import { CharacterType, GameStatus, StoryResult, Difficulty } from './types';
import { generateAnimeEpisode, editGameFrame } from './services/geminiService';

export default function App() {
  const [status, setStatus] = useState<GameStatus>(GameStatus.MENU);
  const [selectedChar, setSelectedChar] = useState(CHARACTERS[CharacterType.NINJA]);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.NORMAL);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [story, setStory] = useState<StoryResult | null>(null);
  const [loadingStory, setLoadingStory] = useState(false);
  
  // Snapshot / AI Edit State
  const [gameSnapshot, setGameSnapshot] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editPrompt, setEditPrompt] = useState("Make it 8-bit pixel art style");

  const startGame = () => {
    setScore(0);
    setStory(null);
    setGameSnapshot(null);
    setEditedImage(null);
    setStatus(GameStatus.PLAYING);
    // Scroll to top when game starts to ensure canvas is in view
    window.scrollTo(0, 0);
  };

  const handleGameOver = async (finalScore: number, snapshot: string) => {
    setStatus(GameStatus.GAME_OVER);
    setGameSnapshot(snapshot);
    if (finalScore > highScore) {
      setHighScore(finalScore);
      localStorage.setItem('animeRunHighScore', finalScore.toString());
    }

    // Generate Story with Gemini
    setLoadingStory(true);
    const result = await generateAnimeEpisode(finalScore, selectedChar);
    setStory(result);
    setLoadingStory(false);
  };

  const handleScoreUpdate = (currentScore: number) => {
    setScore(currentScore);
  };

  const handleMagicEdit = async () => {
    if (!gameSnapshot || !editPrompt) return;
    setIsEditing(true);
    setEditedImage(null);
    
    const result = await editGameFrame(gameSnapshot, editPrompt);
    setEditedImage(result);
    setIsEditing(false);
  };

  // Load High Score on mount
  useEffect(() => {
    const saved = localStorage.getItem('animeRunHighScore');
    if (saved) setHighScore(parseInt(saved, 10));
  }, []);

  return (
    <div 
      className={`min-h-screen bg-slate-900 text-white flex flex-col items-center p-4 relative transition-all duration-300 ${
        status === GameStatus.PLAYING 
          ? 'h-screen overflow-hidden justify-center touch-none' 
          : 'overflow-y-auto justify-start pt-8 pb-12'
      }`}
    >
      
      {/* Background Anime Patterns */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-10 fixed">
         <div className="absolute -top-20 -left-20 w-96 h-96 bg-pink-600 rounded-full blur-3xl"></div>
         <div className="absolute top-1/2 right-0 w-80 h-80 bg-cyan-600 rounded-full blur-3xl"></div>
         <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-purple-600 rounded-full blur-3xl"></div>
      </div>

      {/* Header */}
      <header className={`mb-4 text-center z-10 shrink-0 transition-all ${status === GameStatus.PLAYING ? 'scale-75 -mt-4 opacity-50' : 'scale-100'}`}>
        <h1 className="font-anime text-5xl md:text-8xl bg-clip-text text-transparent bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)]">
          MULTI DASH
        </h1>
        {status !== GameStatus.PLAYING && (
          <p className="font-sci text-cyan-300 tracking-widest text-xs md:text-base mt-2">
            CHOOSE YOUR HERO. BREAK THE LIMITS.
          </p>
        )}
      </header>

      {/* Game Canvas - Always present but status controls it */}
      <div className="shrink-0 w-full max-w-4xl flex justify-center z-10">
        <GameCanvas 
            status={status} 
            character={selectedChar} 
            difficulty={difficulty}
            onGameOver={handleGameOver}
            onScoreUpdate={handleScoreUpdate}
        />
      </div>

      {/* Menu Overlay */}
      {status === GameStatus.MENU && (
        <div className="mt-8 flex flex-col items-center w-full z-20 animate-fade-in pb-8">
          
          <CharacterSelector onSelect={setSelectedChar} selectedId={selectedChar.id} />
          
          {/* Difficulty Selector */}
          <div className="mb-8 w-full max-w-xl px-4">
             <h3 className="font-sci text-center text-cyan-400 mb-4 tracking-widest text-sm">SELECT DIFFICULTY</h3>
             <div className="flex flex-wrap justify-center gap-2 md:gap-3">
               {(Object.keys(DIFFICULTY_SETTINGS) as Difficulty[]).map((d) => {
                 const config = DIFFICULTY_SETTINGS[d];
                 const isSelected = difficulty === d;
                 return (
                    <button
                      key={d}
                      onClick={() => setDifficulty(d)}
                      className={`
                        px-3 py-2 md:px-4 md:py-2 rounded-lg font-bold font-anime text-lg md:text-xl border-2 transition-all
                        ${isSelected 
                           ? 'bg-slate-800 scale-105 md:scale-110 shadow-[0_0_15px_rgba(255,255,255,0.3)]' 
                           : 'bg-slate-900/50 border-gray-700 text-gray-500 hover:border-gray-500'}
                      `}
                      style={{ 
                        borderColor: isSelected ? config.color : undefined,
                        color: isSelected ? config.color : undefined
                      }}
                    >
                      {config.label}
                    </button>
                 );
               })}
             </div>
          </div>

          <button 
            onClick={startGame}
            className="group relative px-12 py-4 bg-gradient-to-r from-pink-600 to-purple-600 rounded-full font-anime text-3xl tracking-wider shadow-[0_0_30px_rgba(236,72,153,0.6)] hover:scale-105 hover:shadow-[0_0_50px_rgba(236,72,153,0.8)] transition-all duration-300 active:scale-95"
          >
            <span className="relative z-10">START MISSION</span>
            <div className="absolute inset-0 rounded-full bg-white opacity-0 group-hover:opacity-20 animate-pulse"></div>
          </button>
        </div>
      )}

      {/* Game Over / Results Overlay */}
      {status === GameStatus.GAME_OVER && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-slate-800 border-2 border-pink-500 rounded-2xl p-6 md:p-8 max-w-4xl w-full shadow-[0_0_50px_rgba(236,72,153,0.3)] text-center relative overflow-hidden my-auto">
            
            {/* Decorative ribbon */}
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500"></div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Left Column: Results & Story */}
                <div className="flex flex-col">
                    <h2 className="font-anime text-5xl text-white mb-2 rotate-[-2deg]">GAME OVER</h2>
                    <div className="text-6xl font-sci text-yellow-400 mb-6 drop-shadow-lg">
                    {score}m
                    </div>
                    
                    <div className="mb-4 inline-block px-3 py-1 bg-slate-700 rounded text-xs font-bold text-gray-300 uppercase tracking-widest">
                       Mode: <span style={{color: DIFFICULTY_SETTINGS[difficulty].color}}>{DIFFICULTY_SETTINGS[difficulty].label}</span>
                    </div>

                    <div className="bg-slate-900/50 rounded-xl p-6 mb-4 border border-slate-700 flex-1 flex flex-col justify-center">
                    {loadingStory ? (
                        <div className="flex flex-col items-center space-y-3">
                        <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
                        <p className="text-cyan-400 text-sm font-sci animate-pulse">Consulting the AI Manga Artist...</p>
                        </div>
                    ) : story ? (
                        <>
                        <h3 className="text-pink-400 font-bold text-lg mb-2 uppercase tracking-wide">
                            {story.title}
                        </h3>
                        <p className="text-gray-300 italic text-sm leading-relaxed">
                            "{story.content}"
                        </p>
                        </>
                    ) : (
                        <p className="text-gray-500">Data corrupted.</p>
                    )}
                    </div>
                </div>

                {/* Right Column: AI Magic Editor */}
                <div className="bg-slate-900/80 rounded-xl p-4 border border-indigo-500/30 flex flex-col">
                    <h3 className="font-sci text-cyan-300 text-sm uppercase tracking-widest mb-3 flex items-center gap-2">
                        <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></span>
                        AI Magic Editor (Flash 2.5)
                    </h3>
                    
                    {/* Image Preview Area */}
                    <div className="flex-1 bg-black rounded-lg mb-4 overflow-hidden relative min-h-[150px] flex items-center justify-center">
                        {editedImage ? (
                            <img src={editedImage} alt="AI Generated" className="w-full h-full object-contain" />
                        ) : gameSnapshot ? (
                            <img src={gameSnapshot} alt="Game Snapshot" className="w-full h-full object-contain opacity-80" />
                        ) : (
                            <span className="text-gray-600">No snapshot available</span>
                        )}
                        
                        {isEditing && (
                            <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center backdrop-blur-sm">
                                <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mb-2"></div>
                                <span className="text-pink-300 font-bold text-sm">EDITING...</span>
                            </div>
                        )}
                    </div>

                    {/* Input Controls */}
                    <div className="space-y-3">
                        <div className="flex gap-2 flex-wrap justify-center">
                            {["Cyberpunk style", "Pixel art", "Manga sketch", "Watercolor"].map(p => (
                                <button 
                                    key={p} 
                                    onClick={() => setEditPrompt(p)}
                                    className="text-xs bg-slate-700 hover:bg-slate-600 px-2 py-1 rounded border border-slate-600 transition-colors"
                                >
                                    {p}
                                </button>
                            ))}
                        </div>
                        <div className="flex gap-2">
                            <input 
                                type="text"
                                value={editPrompt}
                                onChange={(e) => setEditPrompt(e.target.value)}
                                className="flex-1 bg-slate-800 border border-slate-600 rounded px-3 py-2 text-sm focus:outline-none focus:border-cyan-500"
                                placeholder="E.g. 'Turn obstacles into cats'"
                            />
                            <button 
                                onClick={handleMagicEdit}
                                disabled={isEditing || !gameSnapshot}
                                className="bg-gradient-to-r from-pink-600 to-purple-600 px-4 py-2 rounded text-sm font-bold hover:shadow-[0_0_15px_rgba(236,72,153,0.5)] disabled:opacity-50 transition-all"
                            >
                                GEN
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Action Buttons */}
            <div className="flex flex-col gap-3 mt-6">
              <button 
                onClick={startGame}
                className="w-full py-4 bg-cyan-600 hover:bg-cyan-500 rounded-xl font-bold tracking-widest transition-colors shadow-lg shadow-cyan-500/30"
              >
                TRY AGAIN
              </button>
              <button 
                onClick={() => setStatus(GameStatus.MENU)}
                className="w-full py-3 bg-slate-700 hover:bg-slate-600 rounded-xl font-bold text-sm tracking-widest text-gray-300 transition-colors"
              >
                CHANGE SETTINGS
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Controls Hint */}
      {status === GameStatus.PLAYING && (
        <div className="absolute bottom-4 md:bottom-8 text-center animate-pulse opacity-50 pointer-events-none w-full hidden md:block">
          <p className="font-sci text-sm bg-black/50 px-4 py-2 rounded inline-block">
            JUMP: Space &nbsp;&bull;&nbsp; SLIDE: Down Arrow
          </p>
        </div>
      )}

    </div>
  );
}