'use client';

import { useEffect, useRef, useState } from 'react';

export default function SoccerGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState({ player: 0, opponent: 0 });
  const [gameStarted, setGameStarted] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Game constants
    const FIELD_WIDTH = 800;
    const FIELD_HEIGHT = 600;
    const PLAYER_SIZE = 20;
    const BALL_SIZE = 12;
    const GOAL_WIDTH = 20;
    const GOAL_HEIGHT = 150;
    const PLAYER_SPEED = 4;
    const AI_SPEED = 2.5;
    const BALL_FRICTION = 0.98;
    const KICK_POWER = 8;

    // Game state
    let player = { x: FIELD_WIDTH / 4, y: FIELD_HEIGHT / 2, vx: 0, vy: 0 };
    let opponent = { x: (3 * FIELD_WIDTH) / 4, y: FIELD_HEIGHT / 2 };
    let ball = { x: FIELD_WIDTH / 2, y: FIELD_HEIGHT / 2, vx: 0, vy: 0 };
    let keys: { [key: string]: boolean } = {};
    let animationId: number;
    let localScore = { player: 0, opponent: 0 };

    // Keyboard controls
    const handleKeyDown = (e: KeyboardEvent) => {
      keys[e.key.toLowerCase()] = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keys[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // Collision detection
    const distance = (x1: number, y1: number, x2: number, y2: number) => {
      return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    };

    const checkGoal = () => {
      // Left goal (opponent scores)
      if (ball.x - BALL_SIZE <= GOAL_WIDTH && 
          ball.y >= FIELD_HEIGHT / 2 - GOAL_HEIGHT / 2 && 
          ball.y <= FIELD_HEIGHT / 2 + GOAL_HEIGHT / 2) {
        localScore.opponent++;
        setScore({ ...localScore });
        resetBall();
        return true;
      }
      
      // Right goal (player scores)
      if (ball.x + BALL_SIZE >= FIELD_WIDTH - GOAL_WIDTH && 
          ball.y >= FIELD_HEIGHT / 2 - GOAL_HEIGHT / 2 && 
          ball.y <= FIELD_HEIGHT / 2 + GOAL_HEIGHT / 2) {
        localScore.player++;
        setScore({ ...localScore });
        resetBall();
        return true;
      }
      
      return false;
    };

    const resetBall = () => {
      ball.x = FIELD_WIDTH / 2;
      ball.y = FIELD_HEIGHT / 2;
      ball.vx = 0;
      ball.vy = 0;
    };

    // Game loop
    const gameLoop = () => {
      // Update player position
      player.vx = 0;
      player.vy = 0;

      if (keys['arrowup'] || keys['w']) player.vy = -PLAYER_SPEED;
      if (keys['arrowdown'] || keys['s']) player.vy = PLAYER_SPEED;
      if (keys['arrowleft'] || keys['a']) player.vx = -PLAYER_SPEED;
      if (keys['arrowright'] || keys['d']) player.vx = PLAYER_SPEED;

      player.x += player.vx;
      player.y += player.vy;

      // Keep player in bounds
      player.x = Math.max(PLAYER_SIZE, Math.min(FIELD_WIDTH - PLAYER_SIZE, player.x));
      player.y = Math.max(PLAYER_SIZE, Math.min(FIELD_HEIGHT - PLAYER_SIZE, player.y));

      // Simple AI - follow the ball
      const dx = ball.x - opponent.x;
      const dy = ball.y - opponent.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist > 0) {
        opponent.x += (dx / dist) * AI_SPEED;
        opponent.y += (dy / dist) * AI_SPEED;
      }

      // Keep opponent in their half
      opponent.x = Math.max(FIELD_WIDTH / 2 + PLAYER_SIZE, Math.min(FIELD_WIDTH - PLAYER_SIZE, opponent.x));
      opponent.y = Math.max(PLAYER_SIZE, Math.min(FIELD_HEIGHT - PLAYER_SIZE, opponent.y));

      // Player kicks ball
      const distToPlayer = distance(player.x, player.y, ball.x, ball.y);
      if (distToPlayer < PLAYER_SIZE + BALL_SIZE) {
        const angle = Math.atan2(ball.y - player.y, ball.x - player.x);
        ball.vx = Math.cos(angle) * KICK_POWER;
        ball.vy = Math.sin(angle) * KICK_POWER;
      }

      // Opponent kicks ball
      const distToOpponent = distance(opponent.x, opponent.y, ball.x, ball.y);
      if (distToOpponent < PLAYER_SIZE + BALL_SIZE) {
        const angle = Math.atan2(ball.y - opponent.y, ball.x - opponent.x);
        ball.vx = Math.cos(angle) * KICK_POWER * 0.8;
        ball.vy = Math.sin(angle) * KICK_POWER * 0.8;
      }

      // Update ball position
      ball.x += ball.vx;
      ball.y += ball.vy;
      ball.vx *= BALL_FRICTION;
      ball.vy *= BALL_FRICTION;

      // Ball collision with walls
      if (ball.x - BALL_SIZE <= 0 || ball.x + BALL_SIZE >= FIELD_WIDTH) {
        ball.vx *= -0.8;
        ball.x = Math.max(BALL_SIZE, Math.min(FIELD_WIDTH - BALL_SIZE, ball.x));
      }
      if (ball.y - BALL_SIZE <= 0 || ball.y + BALL_SIZE >= FIELD_HEIGHT) {
        ball.vy *= -0.8;
        ball.y = Math.max(BALL_SIZE, Math.min(FIELD_HEIGHT - BALL_SIZE, ball.y));
      }

      // Check for goals
      checkGoal();

      // Draw everything
      ctx.fillStyle = '#15803d'; // Green field
      ctx.fillRect(0, 0, FIELD_WIDTH, FIELD_HEIGHT);

      // Center line
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(FIELD_WIDTH / 2, 0);
      ctx.lineTo(FIELD_WIDTH / 2, FIELD_HEIGHT);
      ctx.stroke();

      // Center circle
      ctx.beginPath();
      ctx.arc(FIELD_WIDTH / 2, FIELD_HEIGHT / 2, 50, 0, Math.PI * 2);
      ctx.stroke();

      // Goals
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, FIELD_HEIGHT / 2 - GOAL_HEIGHT / 2, GOAL_WIDTH, GOAL_HEIGHT);
      ctx.fillRect(FIELD_WIDTH - GOAL_WIDTH, FIELD_HEIGHT / 2 - GOAL_HEIGHT / 2, GOAL_WIDTH, GOAL_HEIGHT);

      // Goal nets
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, FIELD_HEIGHT / 2 - GOAL_HEIGHT / 2 + 5, 5, GOAL_HEIGHT - 10);
      ctx.fillRect(FIELD_WIDTH - 5, FIELD_HEIGHT / 2 - GOAL_HEIGHT / 2 + 5, 5, GOAL_HEIGHT - 10);

      // Player (blue)
      ctx.fillStyle = '#3b82f6';
      ctx.beginPath();
      ctx.arc(player.x, player.y, PLAYER_SIZE, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1e40af';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Opponent (red)
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(opponent.x, opponent.y, PLAYER_SIZE, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#991b1b';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Ball
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, BALL_SIZE, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Ball pattern (pentagon)
      ctx.fillStyle = '#000';
      for (let i = 0; i < 5; i++) {
        const angle = (i * Math.PI * 2) / 5 - Math.PI / 2;
        ctx.beginPath();
        ctx.arc(
          ball.x + Math.cos(angle) * 4,
          ball.y + Math.sin(angle) * 4,
          2,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      animationId = requestAnimationFrame(gameLoop);
    };

    if (gameStarted) {
      gameLoop();
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      cancelAnimationFrame(animationId);
    };
  }, [gameStarted]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
      <div className="flex flex-col items-center gap-6">
        <h1 className="text-5xl font-bold text-white drop-shadow-lg">
          ⚽ Mini Soccer
        </h1>
        
        <div className="flex gap-8 text-white text-xl font-semibold">
          <div className="flex items-center gap-2 bg-blue-600 px-6 py-3 rounded-lg shadow-lg">
            <span>You:</span>
            <span className="text-3xl">{score.player}</span>
          </div>
          <div className="flex items-center gap-2 bg-red-600 px-6 py-3 rounded-lg shadow-lg">
            <span>AI:</span>
            <span className="text-3xl">{score.opponent}</span>
          </div>
        </div>

        <div className="relative shadow-2xl rounded-lg overflow-hidden">
          <canvas
            ref={canvasRef}
            width={800}
            height={600}
            className="border-4 border-slate-700"
          />
          
          {!gameStarted && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm">
              <button
                onClick={() => setGameStarted(true)}
                className="px-8 py-4 bg-green-600 hover:bg-green-700 text-white text-2xl font-bold rounded-xl shadow-lg transition-all hover:scale-105"
              >
                Start Game
              </button>
              <p className="mt-6 text-white text-lg">
                Use <span className="font-bold">WASD</span> or <span className="font-bold">Arrow Keys</span> to move
              </p>
            </div>
          )}
        </div>

        <div className="text-slate-300 text-center max-w-md">
          <p className="text-sm">
            Control the blue player and score goals! The red AI will try to stop you.
            First to kick the ball into the opponent&apos;s goal wins!
          </p>
        </div>
      </div>
    </div>
  );
}
