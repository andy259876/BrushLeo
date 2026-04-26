"use client";

import type { PointerEvent as ReactPointerEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Brush } from "@/components/Brush";
import { GameOverlay } from "@/components/GameOverlay";
import { LostScreen } from "@/components/LostScreen";

type GamePhase = "start" | "playing" | "lost";
type CatState = "away" | "warning" | "looking";
type Point = { x: number; y: number };

const FAST_ATTACK_CHANCE = 0.3;
const FAST_ATTACK_MIN_TIME = 1000;
const FAST_ATTACK_MAX_TIME = 2500;
const SLOW_ATTACK_MIN_TIME = 4000;
const SLOW_ATTACK_MAX_TIME = 8000;
const WARNING_WINDOW_MIN = 2500;
const WARNING_WINDOW_MAX = 4000;
const DETECTION_GRACE_MS = 100;
const PROGRESS_PER_PIXEL = 0.03;
const PURR_VOLUME = 0.35;
const MEOW_VOLUME = 0.8;
const CAT_HITBOX = {
  x: 0.12,
  y: 0.2,
  width: 0.76,
  height: 0.58,
};

function randomBetween(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomAttackDelay() {
  if (Math.random() < FAST_ATTACK_CHANCE) {
    return randomBetween(FAST_ATTACK_MIN_TIME, FAST_ATTACK_MAX_TIME);
  }

  return randomBetween(SLOW_ATTACK_MIN_TIME, SLOW_ATTACK_MAX_TIME);
}

export function CatGame() {
  const [gamePhase, setGamePhase] = useState<GamePhase>("start");
  const [catState, setCatState] = useState<CatState>("away");
  const [score, setScore] = useState(0);
  const [isMouseDown, setIsMouseDown] = useState(false);
  const [isBrushing, setIsBrushing] = useState(false);
  const [brushPosition, setBrushPosition] = useState<Point | null>(null);

  const boardRef = useRef<HTMLDivElement | null>(null);
  const awayTimerRef = useRef<number | null>(null);
  const warningTimerRef = useRef<number | null>(null);
  const detectionTimerRef = useRef<number | null>(null);
  const lastPointRef = useRef<Point | null>(null);
  const pointerDownRef = useRef(false);
  const isMouseDownRef = useRef(false);
  const gamePhaseRef = useRef<GamePhase>("start");
  const catStateRef = useRef<CatState>("away");
  const purrRef = useRef<HTMLAudioElement | null>(null);
  const meowRef = useRef<HTMLAudioElement | null>(null);

  const clearAwayTimer = useCallback(() => {
    if (awayTimerRef.current !== null) {
      window.clearTimeout(awayTimerRef.current);
      awayTimerRef.current = null;
    }
  }, []);

  const clearWarningTimer = useCallback(() => {
    if (warningTimerRef.current !== null) {
      window.clearTimeout(warningTimerRef.current);
      warningTimerRef.current = null;
    }
  }, []);

  const clearDetectionTimer = useCallback(() => {
    if (detectionTimerRef.current !== null) {
      window.clearTimeout(detectionTimerRef.current);
      detectionTimerRef.current = null;
    }
  }, []);

  const clearAllTimers = useCallback(() => {
    clearAwayTimer();
    clearWarningTimer();
    clearDetectionTimer();
  }, [clearAwayTimer, clearDetectionTimer, clearWarningTimer]);

  const stopPurr = useCallback(() => {
    const purr = purrRef.current;
    if (!purr) {
      return;
    }

    purr.pause();
    purr.currentTime = 0;
  }, []);

  const playPurr = useCallback(() => {
    const purr = purrRef.current;
    if (!purr || !purr.paused) {
      return;
    }

    void purr.play().catch(() => {
      // Si el navegador bloquea autoplay, el juego sigue funcionando.
    });
  }, []);

  const playLostMeow = useCallback(() => {
    const meow = meowRef.current;
    if (!meow) {
      return;
    }

    meow.currentTime = 0;
    void meow.play().catch(() => {
      // Si falla la reproducción, no rompemos el flujo del juego.
    });
  }, []);

  const unlockSounds = useCallback(async () => {
    if (!purrRef.current) {
      purrRef.current = new Audio("/sounds/purr.mp3");
      purrRef.current.loop = true;
      purrRef.current.preload = "auto";
      purrRef.current.volume = PURR_VOLUME;
    }

    if (!meowRef.current) {
      meowRef.current = new Audio("/sounds/meow_lost.mp3");
      meowRef.current.loop = false;
      meowRef.current.preload = "auto";
      meowRef.current.volume = MEOW_VOLUME;
    }

    const purr = purrRef.current;
    const meow = meowRef.current;

    await Promise.allSettled([
      purr.play().then(() => {
        purr.pause();
        purr.currentTime = 0;
      }),
      meow.play().then(() => {
        meow.pause();
        meow.currentTime = 0;
      }),
    ]);
  }, []);

  const resetPointerState = useCallback(() => {
    pointerDownRef.current = false;
    isMouseDownRef.current = false;
    setIsMouseDown(false);
    setIsBrushing(false);
    lastPointRef.current = null;
    stopPurr();
  }, [stopPurr]);

  const scheduleNextAttack = useCallback(() => {
    clearAwayTimer();
    clearWarningTimer();
    clearDetectionTimer();

    if (gamePhaseRef.current !== "playing") {
      return;
    }

    awayTimerRef.current = window.setTimeout(() => {
      if (gamePhaseRef.current !== "playing" || catStateRef.current !== "away") {
        return;
      }

      stopPurr();
      setIsBrushing(false);
      setCatState("warning");

      if (isMouseDownRef.current) {
        detectionTimerRef.current = window.setTimeout(() => {
          if (
            gamePhaseRef.current === "playing" &&
            catStateRef.current === "warning" &&
            isMouseDownRef.current
          ) {
            clearAllTimers();
            stopPurr();
            resetPointerState();
            setCatState("looking");
            setGamePhase("lost");
            playLostMeow();
          }
        }, DETECTION_GRACE_MS);
        return;
      }
    }, randomAttackDelay());
  }, [
    clearAllTimers,
    clearAwayTimer,
    clearDetectionTimer,
    clearWarningTimer,
    playLostMeow,
    resetPointerState,
    stopPurr,
  ]);

  const loseGame = useCallback(() => {
    if (gamePhaseRef.current !== "playing") {
      return;
    }

    clearAllTimers();
    stopPurr();
    resetPointerState();
    setCatState("looking");
    setGamePhase("lost");
    playLostMeow();
  }, [clearAllTimers, playLostMeow, resetPointerState, stopPurr]);

  const checkGameOver = useCallback(() => {
    if (
      gamePhaseRef.current === "playing" &&
      (catStateRef.current === "warning" || catStateRef.current === "looking") &&
      isMouseDownRef.current
    ) {
      loseGame();
      return true;
    }

    return false;
  }, [loseGame]);

  const getLocalPoint = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };
    },
    [],
  );

  const isInsideCat = useCallback((point: Point) => {
    const board = boardRef.current;
    if (!board) {
      return false;
    }

    const width = board.clientWidth;
    const height = board.clientHeight;
    const hitboxX = width * CAT_HITBOX.x;
    const hitboxY = height * CAT_HITBOX.y;
    const hitboxW = width * CAT_HITBOX.width;
    const hitboxH = height * CAT_HITBOX.height;

    return (
      point.x >= hitboxX &&
      point.x <= hitboxX + hitboxW &&
      point.y >= hitboxY &&
      point.y <= hitboxY + hitboxH
    );
  }, []);

  async function startGame() {
    await unlockSounds();
    clearAllTimers();
    stopPurr();
    pointerDownRef.current = false;
    isMouseDownRef.current = false;
    lastPointRef.current = null;
    setScore(0);
    setIsMouseDown(false);
    setIsBrushing(false);
    setCatState("away");
    setGamePhase("playing");
  }

  async function restartGame() {
    await startGame();
  }

  const handlePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const point = getLocalPoint(event);
      setBrushPosition(point);

      if (gamePhaseRef.current !== "playing") {
        return;
      }

      pointerDownRef.current = true;
      isMouseDownRef.current = true;
      setIsMouseDown(true);
      lastPointRef.current = point;

      if (catStateRef.current === "looking") {
        loseGame();
        return;
      }

      if (catStateRef.current === "warning") {
        clearDetectionTimer();
        detectionTimerRef.current = window.setTimeout(() => {
          if (
            gamePhaseRef.current === "playing" &&
            catStateRef.current === "warning" &&
            isMouseDownRef.current
          ) {
            loseGame();
          }
        }, DETECTION_GRACE_MS);
        return;
      }

      if (catStateRef.current === "away" && isInsideCat(point)) {
        setIsBrushing(true);
      }
    },
    [clearDetectionTimer, getLocalPoint, isInsideCat, loseGame],
  );

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const point = getLocalPoint(event);
      setBrushPosition(point);

      if (gamePhaseRef.current !== "playing") {
        return;
      }

      if (!pointerDownRef.current) {
        setIsBrushing(false);
        stopPurr();
        return;
      }

      if (catStateRef.current === "looking" && pointerDownRef.current) {
        loseGame();
        return;
      }

      const previous = lastPointRef.current;
      lastPointRef.current = point;

      if (!previous) {
        setIsBrushing(false);
        stopPurr();
        return;
      }

      const insideCat = isInsideCat(point);
      const safeToBrush =
        gamePhaseRef.current === "playing" &&
        catStateRef.current === "away" &&
        pointerDownRef.current &&
        insideCat;

      if (!safeToBrush) {
        setIsBrushing(false);
        stopPurr();
        return;
      }

      const distance = Math.hypot(point.x - previous.x, point.y - previous.y);
      const brushingNow = distance > 0;
      setIsBrushing(brushingNow);

      if (!brushingNow) {
        stopPurr();
        return;
      }

      playPurr();
      setScore((currentScore) => currentScore + distance * PROGRESS_PER_PIXEL);
    },
    [getLocalPoint, isInsideCat, loseGame, playPurr, stopPurr],
  );

  const handlePointerUpLike = useCallback(() => {
    const wasWarning = gamePhaseRef.current === "playing" && catStateRef.current === "warning";
    resetPointerState();

    if (wasWarning) {
      clearWarningTimer();
      clearDetectionTimer();
      setCatState("away");
    }
  }, [clearDetectionTimer, clearWarningTimer, resetPointerState]);

  const helpText = useMemo(() => {
    if (catState === "warning") {
      return "Cuidado...";
    }

    if (catState === "looking") {
      return "¡No te muevas!";
    }

    return "Cepilla para sumar puntos. ¡Suelta el clic si Leo te mira!";
  }, [catState]);

  useEffect(() => {
    gamePhaseRef.current = gamePhase;
  }, [gamePhase]);

  useEffect(() => {
    catStateRef.current = catState;
  }, [catState]);

  useEffect(() => {
    if (gamePhase !== "playing") {
      return;
    }

    if (catState === "away") {
      scheduleNextAttack();
      return;
    }

    if (catState === "warning") {
      clearAwayTimer();
      clearWarningTimer();
      stopPurr();

      warningTimerRef.current = window.setTimeout(() => {
        if (gamePhaseRef.current !== "playing" || catStateRef.current !== "warning") {
          return;
        }

        setCatState("away");
      }, randomBetween(WARNING_WINDOW_MIN, WARNING_WINDOW_MAX));
      return;
    }

    if (catState === "looking") {
      stopPurr();
    }
  }, [
    catState,
    clearAwayTimer,
    clearWarningTimer,
    gamePhase,
    scheduleNextAttack,
    stopPurr,
  ]);

  useEffect(() => {
    isMouseDownRef.current = isMouseDown;
  }, [isMouseDown]);

  useEffect(() => {
    const shouldPlayPurr =
      gamePhase === "playing" &&
      catState === "away" &&
      isMouseDown &&
      isBrushing;

    if (shouldPlayPurr) {
      playPurr();
    } else {
      stopPurr();
    }
  }, [catState, gamePhase, isBrushing, isMouseDown, playPurr, stopPurr]);

  useEffect(() => {
    if (gamePhase === "playing" && catState === "looking" && isMouseDownRef.current) {
      checkGameOver();
    }
  }, [catState, checkGameOver, gamePhase]);

  useEffect(() => {
    return () => {
      clearAllTimers();
      stopPurr();
      purrRef.current?.pause();
      meowRef.current?.pause();
    };
  }, [clearAllTimers, stopPurr]);

  return (
    <section className="arcade-panel relative w-full overflow-hidden rounded-[2rem] border-4 border-[#2e1550] bg-[#7a38dd] p-3">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.16),_transparent_26%),linear-gradient(180deg,_#8c47f3_0%,_#6f2ad2_30%,_#4e1d9a_100%)]" />
      <div className="pointer-events-none absolute inset-x-3 top-3 h-8 rounded-full bg-white/10" />

      <div className="relative z-10 space-y-3">
        <header className="rounded-[1.6rem] border-4 border-[#2d1450] bg-[#5f29b7] px-4 py-3 shadow-[0_6px_0_#3c166f]">
          <div className="flex items-center justify-between gap-3 text-sm font-black text-[#fff6d8]">
            <div className="rounded-full bg-[#4c2588] px-3 py-1">
              Puntos: {Math.floor(score)}
            </div>
            <div className="rounded-full bg-[#2f1451] px-3 py-1">
              {isMouseDown ? "Cepillando" : "Listo"}
            </div>
          </div>
        </header>

        <div className="rounded-[1.6rem] border-4 border-[#2d1450] bg-[#311456] px-4 py-3 text-center text-sm font-bold text-[#fff6d8] shadow-[0_6px_0_#220c3a]">
          {helpText}
        </div>

        <div
          ref={boardRef}
          className="relative aspect-[9/14] overflow-hidden rounded-[1.8rem] border-4 border-[#2d1450] bg-[linear-gradient(180deg,_#66d6ff_0%,_#8b63ff_40%,_#5c2bb7_100%)] shadow-[0_8px_0_#240d41]"
          style={{ touchAction: "none" }}
          onDragStart={(event) => event.preventDefault()}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUpLike}
          onPointerCancel={handlePointerUpLike}
          onPointerLeave={handlePointerUpLike}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.35),_transparent_18%)]" />
          <div className="absolute left-4 right-4 top-4 rounded-full border-2 border-[#43207f] bg-[#2a1152]/70 px-4 py-2 text-center text-xs font-black uppercase tracking-[0.28em] text-[#ffe680]">
            Rasca a Leo ..... XD
          </div>

          {catState === "warning" && gamePhase === "playing" ? (
            <div className="absolute left-1/2 top-20 z-20 -translate-x-1/2 rounded-full border-2 border-[#9d4d00] bg-[#ffd44f] px-4 py-2 text-sm font-black text-[#6b2f00] shadow-[0_4px_0_#b56d00] animate-bounce">
              Cuidado...
            </div>
          ) : null}

          {catState === "looking" && gamePhase === "playing" ? (
            <div className="absolute left-1/2 top-20 z-20 -translate-x-1/2 rounded-full border-2 border-[#5a1111] bg-[#ff5d5d] px-4 py-2 text-sm font-black text-white shadow-[0_4px_0_#8a1616]">
              ¡No te muevas!
            </div>
          ) : null}

          <div className="absolute inset-x-0 bottom-0 h-52 bg-[linear-gradient(180deg,_transparent_0%,_rgba(0,0,0,0.08)_8%,_#4f258d_8%,_#4f258d_100%)]" />
          <div className="absolute bottom-0 left-0 right-0 h-16 bg-[repeating-linear-gradient(90deg,_#7247d7_0px,_#7247d7_24px,_#6740c4_24px,_#6740c4_48px)]" />

          <div className="absolute inset-x-4 bottom-12 top-24 rounded-[2rem]">
            <div className="absolute inset-0 flex items-end justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={
                  gamePhase === "lost"
                    ? "/images/gato_perdio.png"
                    : catState === "warning" || catState === "looking"
                      ? "/images/gato_frente.png"
                      : "/images/gato_espalda.png"
                }
                alt="Leo"
                draggable={false}
                className={`h-[88%] w-full object-contain drop-shadow-[0_16px_24px_rgba(0,0,0,0.38)] transition-transform duration-100 ${
                  gamePhase === "lost" ? "opacity-0" : "opacity-100"
                }`}
              />
            </div>
          </div>

          <Brush position={brushPosition} />

          <GameOverlay phase={gamePhase} onStart={startGame} />

          {gamePhase === "lost" ? (
            <LostScreen score={score} onRestart={restartGame} />
          ) : null}
        </div>
      </div>
    </section>
  );
}
