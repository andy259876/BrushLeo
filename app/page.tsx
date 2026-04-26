import { CatGame } from "@/components/CatGame";

export default function Home() {
  return (
    <main className="min-h-[100dvh] overflow-hidden bg-[#2c1451] px-3 py-3 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,239,128,0.20),_transparent_20%),radial-gradient(circle_at_15%_20%,_rgba(76,214,255,0.22),_transparent_18%),linear-gradient(180deg,_#6a2cff_0%,_#3f1e76_52%,_#24113f_100%)]" />
      <div className="pointer-events-none absolute inset-y-0 left-0 w-5 bg-[repeating-linear-gradient(180deg,_rgba(255,255,255,0.10)_0px,_rgba(255,255,255,0.10)_22px,_transparent_22px,_transparent_44px)] opacity-40" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-5 bg-[repeating-linear-gradient(180deg,_rgba(255,255,255,0.10)_0px,_rgba(255,255,255,0.10)_22px,_transparent_22px,_transparent_44px)] opacity-40" />

      <div className="relative mx-auto flex min-h-[calc(100dvh-1.5rem)] w-full max-w-md items-center justify-center">
        <CatGame />
      </div>
    </main>
  );
}
