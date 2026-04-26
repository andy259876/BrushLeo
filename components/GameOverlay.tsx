type GamePhase = "start" | "playing" | "lost";

type GameOverlayProps = {
  phase: GamePhase;
  onStart: () => void;
};

export function GameOverlay({ phase, onStart }: GameOverlayProps) {
  if (phase !== "start") {
    return null;
  }

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center rounded-[2rem] bg-[#12051f]/62 p-5 backdrop-blur-[2px]">
      <div className="w-full rounded-[1.75rem] border-4 border-[#2f1451] bg-[#6d31c8] p-5 text-center shadow-[0_12px_0_#34175f,0_28px_45px_rgba(0,0,0,0.3)]">
        <p className="inline-flex rounded-full bg-[#2d1450] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.28em] text-[#ffe888]">
          Mini juego
        </p>
        <h2 className="mt-3 text-3xl font-black tracking-tight text-white">
          Cepilla a Leo
        </h2>
        <p className="mt-3 text-sm leading-6 text-[#f9ecff]">
          Cepíllalo cuando no mire. Si te encuentra con el cepillo, pierdes.
        </p>
        <button
          type="button"
          onClick={onStart}
          className="mt-6 w-full rounded-full border-2 border-[#7f4b00] bg-[linear-gradient(180deg,_#ffe666_0%,_#ffb62f_100%)] px-6 py-4 text-base font-black text-[#5d2a00] shadow-[0_5px_0_#9b5d00] transition-transform active:translate-y-[2px] active:shadow-[0_3px_0_#9b5d00]"
        >
          Empezar
        </button>
      </div>
    </div>
  );
}
