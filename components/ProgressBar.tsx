type ProgressBarProps = {
  value: number;
};

export function ProgressBar({ value }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm font-black text-[#fff5d9]">
        <span className="rounded-full bg-[#4c2588] px-3 py-1 shadow-[inset_0_-2px_0_rgba(0,0,0,0.22)]">
          Progreso
        </span>
        <span className="rounded-full bg-[#ffdb63] px-3 py-1 text-[#5b2d00] shadow-[inset_0_-2px_0_rgba(0,0,0,0.18)]">
          {Math.round(clamped)}%
        </span>
      </div>
      <div className="h-5 overflow-hidden rounded-full border-2 border-[#2d1450] bg-[#3d2165] shadow-[inset_0_3px_0_rgba(255,255,255,0.08)]">
        <div
          className="h-full rounded-full bg-[linear-gradient(90deg,_#ffe267_0%,_#ffa63d_45%,_#ff5c8f_100%)] transition-[width] duration-150"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
