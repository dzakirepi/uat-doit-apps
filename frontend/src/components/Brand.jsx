export default function Brand({ light = false }) {
  // Memisahkan class dinamis untuk menjaga kebersihan JSX
  const titleColor = light ? 'text-white' : 'text-slate-900';
  const badgeColor = light ? 'text-rose-300' : 'text-rose-600';
  const subtitleColor = light ? 'text-slate-400' : 'text-slate-500';

  return (
    <div className="flex items-center gap-3">
      {/* Logo Icon */}
      <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-rose-600 text-white shadow-lg shadow-rose-900/15">
        <span className="text-xl font-black tracking-tighter">
          d<span className="text-lg">↗</span>
        </span>
      </div>

      {/* Brand Text */}
      <div>
        <p className={`text-lg font-black leading-tight tracking-tight ${titleColor}`}>
          DOIT <span className={badgeColor}>UAT</span>
        </p>
        <p className={`text-[10px] font-semibold tracking-[.14em] ${subtitleColor}`}>
          MANAGEMENT SYSTEM
        </p>
      </div>
    </div>
  );
}
