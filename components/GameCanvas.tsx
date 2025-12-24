import React, { useEffect, useRef } from 'react';
import { CharacterConfig, GameStatus, Difficulty } from '../types';
import { CANVAS_HEIGHT, CANVAS_WIDTH, DIFFICULTY_SETTINGS } from '../constants';

interface GameCanvasProps {
  status: GameStatus;
  character: CharacterConfig;
  difficulty: Difficulty;
  onGameOver: (score: number, snapshot: string) => void;
  onScoreUpdate: (score: number) => void;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ status, character, difficulty, onGameOver, onScoreUpdate }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  const touchStartRef = useRef<{ x: number, y: number } | null>(null);
  
  // Game State Refs
  const gameState = useRef({
    frame: 0,
    score: 0,
    speed: 0,
    player: {
      x: 50,
      y: 200,
      dy: 0,
      width: 40,
      height: 40,
      originalHeight: 40,
      grounded: false,
      jumpCount: 0,
      sliding: false,
      scaleX: 1,
      scaleY: 1,
      scaleVx: 0,
      scaleVy: 0
    },
    obstacles: [] as { x: number; y: number; w: number; h: number; type: 'GROUND' | 'FLYING' }[],
    clouds: [] as { x: number; y: number; speed: number }[]
  });

  const resetGame = () => {
    const diffConfig = DIFFICULTY_SETTINGS[difficulty];
    
    gameState.current = {
      frame: 0,
      score: 0,
      speed: character.stats.speed * diffConfig.speedMod,
      player: {
        x: 50,
        y: CANVAS_HEIGHT - 60,
        dy: 0,
        width: 40,
        height: 40,
        originalHeight: 40,
        grounded: true,
        jumpCount: 0,
        sliding: false,
        scaleX: 1,
        scaleY: 1,
        scaleVx: 0,
        scaleVy: 0
      },
      obstacles: [],
      clouds: Array.from({ length: 5 }, () => ({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * (CANVAS_HEIGHT / 2),
        speed: 0.5 + Math.random()
      }))
    };
  };

  // Actions
  const handleJump = () => {
    if (status !== GameStatus.PLAYING) return;
    const { player } = gameState.current;
    
    // If sliding, stop sliding and jump
    if (player.sliding) {
        handleSlide(false);
    }

    const canJump = player.grounded || (character.stats.doubleJump && player.jumpCount < 2);
    if (canJump) {
      player.dy = character.stats.jumpPower;
      player.grounded = false;
      player.jumpCount++;
      
      // Jump Stretch (Elongate vertically to show force)
      player.scaleX = 0.7;
      player.scaleY = 1.4; 
      // Reset spring velocity to prevent interference
      player.scaleVx = 0;
      player.scaleVy = 0;
    }
  };

  const handleSlide = (active: boolean) => {
    if (status !== GameStatus.PLAYING) return;
    const { player } = gameState.current;

    // Only slide if on ground
    if (active && !player.sliding && player.grounded) {
        player.sliding = true;
        player.height = player.originalHeight / 2;
        player.y += player.originalHeight / 2; // Move down to align bottom
        
        // Slide Squash: Flatten immediately on start
        player.scaleX = 1.5;
        player.scaleY = 0.5;
        player.scaleVx = 0;
        player.scaleVy = 0;
        
    } else if (!active && player.sliding) {
        player.sliding = false;
        player.y -= player.originalHeight / 2; // Move up to align bottom
        player.height = player.originalHeight;
        
        // Pop-up Effect: Stretch vertically when standing up
        player.scaleX = 0.8;
        player.scaleY = 1.25;
        player.scaleVx = 0;
        player.scaleVy = 0;
    }
  };

  const handleQuickDive = () => {
     // If in air and press down, dive faster
     const { player } = gameState.current;
     if (!player.grounded) {
         player.dy += 12; // Increase downward force slightly
         // Streamline shape - EXAGGERATED for effect
         player.scaleX = 0.5; // Very narrow
         player.scaleY = 1.6; // Very tall
         player.scaleVx = 0;
         player.scaleVy = 0;
     }
  };

  // Input Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        handleJump();
      }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        if (gameState.current.player.grounded) {
            handleSlide(true);
        } else {
            handleQuickDive();
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
        if (e.code === 'ArrowDown' || e.code === 'KeyS') {
            e.preventDefault();
            handleSlide(false);
        }
    };

    // Touch Handling for Canvas Gestures (Swipe)
    const handleTouchStart = (e: TouchEvent) => {
        // Prevent default to avoid scrolling
        if(e.target === canvasRef.current) e.preventDefault(); 
        
        touchStartRef.current = {
            x: e.touches[0].clientX,
            y: e.touches[0].clientY
        };
    };

    const handleTouchMove = (e: TouchEvent) => {
        if(e.target === canvasRef.current) e.preventDefault();
        
        if (!touchStartRef.current) return;
        const currentY = e.touches[0].clientY;
        const diffY = currentY - touchStartRef.current.y;

        // Swipe Down
        if (diffY > 50) {
            if (gameState.current.player.grounded) {
                handleSlide(true);
            } else {
                handleQuickDive();
            }
        }
    };

    const handleTouchEnd = (e: TouchEvent) => {
        if(e.target === canvasRef.current) e.preventDefault();

        if (!touchStartRef.current) return;
        
        // Stop sliding on release
        handleSlide(false);

        // Detect Tap for Jump (if movement was small)
        // We use changedTouches for the ended touch
        const endY = e.changedTouches[0].clientY;
        const diffY = endY - touchStartRef.current.y;

        if (Math.abs(diffY) < 30) {
            handleJump();
        }
        
        touchStartRef.current = null;
    };

    // ONLY ATTACH LISTENERS IF PLAYING
    // This allows default browser behavior (scrolling) when in menu
    if (status === GameStatus.PLAYING) {
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        
        const canvas = canvasRef.current;
        if(canvas) {
            canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
            canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
            canvas.addEventListener('touchend', handleTouchEnd, { passive: false });
        }
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      const canvas = canvasRef.current;
      if(canvas) {
        canvas.removeEventListener('touchstart', handleTouchStart);
        canvas.removeEventListener('touchmove', handleTouchMove);
        canvas.removeEventListener('touchend', handleTouchEnd);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, character, difficulty]); 

  // Game Loop
  const animate = () => {
    // Run animation in MENU (for idle preview) and PLAYING
    if (status !== GameStatus.PLAYING && status !== GameStatus.MENU) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const state = gameState.current;
    const diffConfig = DIFFICULTY_SETTINGS[difficulty];
    
    state.frame++;
    
    // --- PHYSICS (ONLY WHEN PLAYING) ---
    if (status === GameStatus.PLAYING) {
        // Update Score
        if (state.frame % 10 === 0) {
          state.score += diffConfig.scoreMultiplier;
          onScoreUpdate(state.score);
          // Progressive difficulty
          if (state.score % 500 === 0) {
            state.speed += 0.5 * diffConfig.speedMod;
          }
        }

        const p = state.player;
        const wasGrounded = p.grounded;

        p.dy += character.stats.gravity;
        p.y += p.dy;

        // Ground Collision
        const groundLevel = CANVAS_HEIGHT - p.height - 20; 
        if (p.y >= groundLevel) {
          p.y = groundLevel;
          p.dy = 0;
          p.grounded = true;
          p.jumpCount = 0;

          // Landing Recoil (Squash)
          if (!wasGrounded) {
              // Significant squash to start the "spring" effect
              // This complements the dive stretch perfectly
              p.scaleX = 1.4;
              p.scaleY = 0.6;
              // Reset velocities to ensure snappy start
              p.scaleVx = 0;
              p.scaleVy = 0;
          }
        } else {
          p.grounded = false;
        }

        // Obstacle Spawning based on difficulty spawn rate
        if (state.frame % diffConfig.spawnRate === 0) { 
          // Chance for Flying obstacle based on difficulty
          let flyingChance = 0.3; // Default
          if (difficulty === Difficulty.EASY) flyingChance = 0.1;
          if (difficulty === Difficulty.HARD) flyingChance = 0.5;
          if (difficulty === Difficulty.INSANE) flyingChance = 0.6;

          const isFlying = Math.random() < flyingChance;
          
          if (isFlying) {
             state.obstacles.push({
                x: CANVAS_WIDTH,
                y: CANVAS_HEIGHT - 90, 
                w: 50,
                h: 40,
                type: 'FLYING'
             });
          } else {
             // Ground obstacle
             const height = 40 + Math.random() * 40;
             state.obstacles.push({
                x: CANVAS_WIDTH,
                y: CANVAS_HEIGHT - height - 20,
                w: 30 + Math.random() * 20,
                h: height,
                type: 'GROUND'
             });
          }
        }

        // Update Objects
        state.obstacles.forEach(obs => {
          obs.x -= state.speed;
        });
        state.obstacles = state.obstacles.filter(obs => obs.x + obs.w > 0);

        // Collision Detection
        const padding = 8; 
        for (const obs of state.obstacles) {
          if (
            p.x + padding < obs.x + obs.w &&
            p.x + p.width - padding > obs.x &&
            p.y + padding < obs.y + obs.h &&
            p.y + p.height - padding > obs.y
          ) {
            const snapshot = canvas.toDataURL('image/png');
            onGameOver(state.score, snapshot);
            return; 
          }
        }
    }

    // Clouds (Animate in both Menu and Game for polish)
    state.clouds.forEach(cloud => {
      cloud.x -= cloud.speed * (status === GameStatus.MENU ? 0.2 : 1); // Slower clouds in menu
      if (cloud.x < -50) cloud.x = CANVAS_WIDTH;
    });


    // --- DRAWING ---
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Background
    const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    gradient.addColorStop(0, '#1e1b4b'); 
    gradient.addColorStop(1, '#4c1d95'); 
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Sun/Moon
    ctx.beginPath();
    ctx.arc(CANVAS_WIDTH - 100, 80, 40, 0, Math.PI * 2);
    ctx.fillStyle = '#fcd34d';
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#fcd34d';
    ctx.fill();
    ctx.shadowBlur = 0;

    // Clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    state.clouds.forEach(cloud => {
      ctx.beginPath();
      ctx.arc(cloud.x, cloud.y, 20, 0, Math.PI * 2);
      ctx.arc(cloud.x + 15, cloud.y - 10, 25, 0, Math.PI * 2);
      ctx.arc(cloud.x + 30, cloud.y, 20, 0, Math.PI * 2);
      ctx.fill();
    });

    // Ground
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, CANVAS_HEIGHT - 20, CANVAS_WIDTH, 20);
    ctx.strokeStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(0, CANVAS_HEIGHT - 20);
    ctx.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT - 20);
    ctx.stroke();

    // Player Animation & Draw
    const p = state.player;
    ctx.save();
    
    let bobY = 0;
    let rotation = 0;
    let targetScaleX = 1;
    let targetScaleY = 1;

    if (status === GameStatus.MENU) {
        // --- MENU IDLE ANIMATION ---
        // Center the character
        const centerX = CANVAS_WIDTH / 2 - p.width / 2;
        const centerY = CANVAS_HEIGHT / 2 + 30; // Slightly lower to look like standing

        // Gentle breathing and floating
        const breathSpeed = 0.05;
        bobY = Math.sin(state.frame * breathSpeed) * 6; // Float up/down
        rotation = Math.sin(state.frame * 0.03) * 0.05; // Slight sway
        
        // Breathing scale (Synchronized with bobbing)
        // Expand slightly when moving up (inhale), contract when moving down (exhale)
        const breathAmount = 0.05;
        const scaleMod = Math.sin(state.frame * breathSpeed) * breathAmount;
        
        targetScaleX = 1 + scaleMod;
        targetScaleY = 1 + scaleMod;

        ctx.translate(centerX + p.width/2, centerY + p.height/2 + bobY);

    } else {
        // --- PLAYING ANIMATION ---
        if (p.sliding) {
            targetScaleX = 1.4; // Flattened target
            targetScaleY = 0.6; 
            rotation = -0.2;
        } else {
            if (p.grounded) {
                 // RUNNING IDLE (Grounded)
                 // Bobbing
                 bobY = Math.sin(state.frame * 0.25) * 4; 
                 // Rotation
                 rotation = 0.05 * Math.sin(state.frame * 0.15);
                 
                 // Breathing/Effort scale sync with running
                 const runCycle = Math.sin(state.frame * 0.25);
                 targetScaleY = 1 - (runCycle * 0.05); // Subtle squash on impact
                 targetScaleX = 1 + (runCycle * 0.05);
            } else {
                 // Jumping/Air
                 rotation = Math.min(Math.max(p.dy * 0.05, -0.4), 0.4);
                 // Stretch in air is handled by jump initial squash/stretch usually, but we can hold it
            }
        }
        
        ctx.translate(p.x + p.width/2, p.y + p.height/2 + bobY);
    }

    // Apply Spring Physics to Scale (Shared by both modes for smoothness)
    const tension = 0.15;
    const damping = 0.75; 

    // Spring X
    const ax = (targetScaleX - p.scaleX) * tension;
    p.scaleVx = (p.scaleVx + ax) * damping;
    p.scaleX += p.scaleVx;

    // Spring Y
    const ay = (targetScaleY - p.scaleY) * tension;
    p.scaleVy = (p.scaleVy + ay) * damping;
    p.scaleY += p.scaleVy;

    ctx.rotate(rotation);
    ctx.scale(p.scaleX, p.scaleY);
    
    ctx.shadowBlur = 15;
    ctx.shadowColor = character.baseColor;
    
    ctx.font = '32px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(character.emoji, 0, 0);
    
    ctx.restore();

    // Obstacles (Only Draw when Playing)
    if (status === GameStatus.PLAYING) {
        ctx.lineWidth = 2;
        state.obstacles.forEach(obs => {
          if (obs.type === 'FLYING') {
              ctx.fillStyle = '#f43f5e'; 
              ctx.strokeStyle = '#fff';
              ctx.shadowColor = '#f43f5e';
              ctx.shadowBlur = 10;
              
              ctx.beginPath();
              ctx.moveTo(obs.x + obs.w/2, obs.y);
              ctx.lineTo(obs.x + obs.w, obs.y + obs.h/2);
              ctx.lineTo(obs.x + obs.w/2, obs.y + obs.h);
              ctx.lineTo(obs.x, obs.y + obs.h/2);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();

          } else {
              ctx.shadowBlur = 0;
              ctx.fillStyle = '#111';
              ctx.strokeStyle = '#ef4444';
              ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
              ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);
              
              ctx.fillStyle = 'red';
              ctx.fillRect(obs.x + 5, obs.y + 10, 5, 5);
              ctx.fillRect(obs.x + obs.w - 10, obs.y + 10, 5, 5);
          }
        });
    }

    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    // Reset Logic
    if (status === GameStatus.PLAYING) {
        resetGame();
    }
    
    // Start Loop (for both Menu and Playing)
    if (status === GameStatus.PLAYING || status === GameStatus.MENU) {
        requestRef.current = requestAnimationFrame(animate);
    }
    
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [status]); 

  return (
    <div 
        className={`relative w-full max-w-4xl mx-auto border-4 border-indigo-500 rounded-lg overflow-hidden shadow-[0_0_20px_rgba(99,102,241,0.5)] select-none ${status === GameStatus.PLAYING ? 'touch-none' : 'touch-auto'}`}
        style={{ touchAction: 'none' }} // Crucial for mobile game
    >
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className={`w-full h-auto bg-gray-900 block ${status === GameStatus.PLAYING ? 'touch-none' : 'touch-auto'}`}
      />
      
      {/* Scanline Effect */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-10 bg-[length:100%_2px,3px_100%]"></div>
      
      {/* Score HUD */}
      <div className={`absolute top-4 right-4 z-20 font-sci text-2xl text-cyan-400 drop-shadow-[0_0_5px_rgba(34,211,238,0.8)] transition-opacity duration-300 ${status === GameStatus.PLAYING ? 'opacity-100' : 'opacity-0'}`}>
        SCORE: {Math.floor(gameState.current.score).toString().padStart(6, '0')}
      </div>
      {/* Difficulty HUD */}
      <div className={`absolute top-4 left-4 z-20 font-sci text-xl drop-shadow-[0_0_5px_rgba(0,0,0,0.8)] transition-opacity duration-300 ${status === GameStatus.PLAYING ? 'opacity-100' : 'opacity-0'}`} style={{color: DIFFICULTY_SETTINGS[difficulty].color}}>
        {DIFFICULTY_SETTINGS[difficulty].label}
      </div>

      {/* Mobile Controls Overlay */}
      {status === GameStatus.PLAYING && (
        <>
            <div 
                className="absolute bottom-4 left-4 z-30 w-24 h-24 bg-blue-500/20 rounded-full border-2 border-blue-400/50 flex items-center justify-center active:bg-blue-500/50 active:scale-95 transition-all md:hidden pointer-events-auto backdrop-blur-sm"
                onTouchStart={(e) => { e.preventDefault(); handleSlide(true); }}
                onTouchEnd={(e) => { e.preventDefault(); handleSlide(false); }}
                onMouseDown={() => handleSlide(true)}
                onMouseUp={() => handleSlide(false)}
            >
                <span className="font-sci text-blue-200 text-sm font-bold tracking-wider">SLIDE</span>
            </div>

            <div 
                className="absolute bottom-4 right-4 z-30 w-24 h-24 bg-pink-500/20 rounded-full border-2 border-pink-400/50 flex items-center justify-center active:bg-pink-500/50 active:scale-95 transition-all md:hidden pointer-events-auto backdrop-blur-sm"
                onTouchStart={(e) => { e.preventDefault(); handleJump(); }}
                onMouseDown={() => handleJump()}
            >
                <span className="font-sci text-pink-200 text-sm font-bold tracking-wider">JUMP</span>
            </div>
        </>
      )}
    </div>
  );
};

export default GameCanvas;