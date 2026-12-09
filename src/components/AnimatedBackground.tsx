export function AnimatedBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Subtle architectural grid */}
      <div
        className="absolute inset-0 opacity-60 dark:opacity-35"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(15, 118, 110, 0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 118, 110, 0.07) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
          maskImage:
            'radial-gradient(ellipse 85% 75% at 50% 25%, #000 45%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 85% 75% at 50% 25%, #000 45%, transparent 100%)',
        }}
      />

      {/* Animated aurora glow blobs */}
      <div className="animate-bg-one absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full bg-[#14b8a6]/20 blur-[100px] dark:bg-[#2dd4bf]/15" />
      <div className="animate-bg-two absolute -right-24 top-12 h-[460px] w-[460px] rounded-full bg-[#0284c7]/15 blur-[110px] dark:bg-[#38bdf8]/12" />
      <div className="animate-bg-three absolute bottom-[-120px] left-1/3 h-[380px] w-[520px] rounded-full bg-[#d97706]/15 blur-[110px] dark:bg-[#d97706]/12" />
    </div>
  );
}
