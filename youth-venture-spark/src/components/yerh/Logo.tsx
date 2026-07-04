import logoAsset from "/src/assets/yerh-logo (2).png";

export function Logo({ className = "", size = 40, withWordmark = true }: { className?: string; size?: number; withWordmark?: boolean }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="flex items-center justify-center rounded-full bg-gold/10 shadow-[0_0_15px_rgba(212,175,55,0.4)] transition-all duration-300 hover:scale-110 hover:shadow-[0_0_25px_rgba(212,175,55,0.7)] p-2">
        <img src="/src/assets/yerh-logo (2).png" alt="YERH logo" width={size} height={size} className="object-contain drop-shadow-sm" style={{ width: size, height: size }} />
      </div>
      {withWordmark && (
        <div className="leading-tight">
          <div className="font-display text-lg font-bold tracking-tight text-navy">YERH</div>
          <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Youth Entrepreneurship Hub</div>
        </div> 
      )}
    </div>
  );
}
