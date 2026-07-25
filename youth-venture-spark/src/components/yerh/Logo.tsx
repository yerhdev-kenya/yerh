import logoAsset from "@/assets/yerh-logo (2).png";

export function Logo({
  className = "",
  size = 40,
  withWordmark = true,
}: {
  className?: string;
  size?: number;
  withWordmark?: boolean;
}) {
  return (
    <div className={`flex items-center gap-5 ${className}`}>
      <div className="flex items-center justify-center rounded-full overflow-hidden shadow-[0_0_15px_rgba(212,175,55,0.4)] transition-transform duration-500 group-hover:scale-[1.35] hover:shadow-[0_0_25px_rgba(212,175,55,0.7)] origin-center">
        <img src={logoAsset} alt="YERH logo" width={size} height={size} className="object-cover" style={{ width: size, height: size }} />
      </div>
      {withWordmark && (
        <div className="leading-tight">
          <div className="font-display text-lg font-bold tracking-tight text-navy">YERH</div>
          <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Youth Entrepreneurship Hub
          </div>
        </div>
      )}
    </div>
  );
}
