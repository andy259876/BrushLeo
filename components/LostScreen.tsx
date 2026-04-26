type LostScreenProps = {
  score: number;
  onRestart: () => void;
};

export function LostScreen({ score, onRestart }: LostScreenProps) {
  return (
    <div className="absolute inset-0 z-50 overflow-hidden rounded-[2rem]">
      <div className="absolute inset-0 bg-black/45" />

      <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
        <div className="jumpscare-zoom absolute inset-0 flex items-center justify-center">
          <div className="jumpscare-shake h-full w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/gato_perdio.png"
              alt="Leo te atrapó"
              draggable={false}
              className="h-full w-full scale-[1.03] object-cover object-center opacity-95"
            />
          </div>
        </div>
        <div className="absolute inset-0 bg-black/36 backdrop-blur-[1px]" />
      </div>

      <div className="relative z-10 flex h-full flex-col justify-between p-4">
        <div className="rounded-[1.75rem] border-4 border-[#242424] bg-[#060606]/95 p-5 text-center shadow-[0_12px_0_#111111,0_28px_45px_rgba(0,0,0,0.48)]">
          <p className="inline-flex rounded-full bg-[#1b1b1b] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.28em] text-[#ff8e8e]">
            MINI JUEGO
          </p>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-white">
            Leo te chapó 
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#d5d5d5]">
            No alcanzaste a soltar el cepillo a tiempo.
          </p>
          <p className="mt-1 text-sm leading-6 text-[#d5d5d5]">
            Reintenta con reflejos más rápidos.
          </p>
          <p className="mt-4 text-base font-black text-[#ffe888]">
            Puntaje final: {Math.floor(score)}
          </p>
        </div>

        <button
          type="button"
          onClick={onRestart}
          className="w-full rounded-full border-2 border-[#5a1111] bg-[linear-gradient(180deg,_#ff7a7a_0%,_#d92b2b_100%)] px-6 py-4 text-base font-black text-white shadow-[0_5px_0_#8a1616] transition-transform active:translate-y-[2px] active:shadow-[0_3px_0_#8a1616]"
        >
          Reintentar
        </button>
      </div>
    </div>
  );
}
