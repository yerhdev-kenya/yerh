import logoAsset from "/src/assets/yerh-logo (2).png";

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
    <div className={`flex items-center gap-3 ${className}`}>
      <img
        src="/src/assets/yerh-logo (2).png"
        alt="YERH logo"
        width={size}
        height={size}
        className="object-contain"
        style={{ width: size, height: size }}
      />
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
