type BrushProps = {
  position: { x: number; y: number } | null;
};

export function Brush({ position }: BrushProps) {
  return (
    <div
      className={`pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2 transition-[left,top,opacity] duration-75 ${
        position ? "opacity-100" : "opacity-90"
      }`}
      style={{
        left: position?.x ?? "83%",
        top: position?.y ?? "78%",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/cepillo.png"
        alt="Cepillo"
        draggable={false}
        className="h-[4.5rem] w-[4.5rem] rotate-12 object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.35)]"
      />
    </div>
  );
}
