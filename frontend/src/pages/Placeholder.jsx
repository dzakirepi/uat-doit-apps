import { Construction } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';

export default function Placeholder() {
  // Mengambil data pageTitle dari context router parent layout
  const { pageTitle } = useOutletContext() || {};

  return (
    <section className="flex min-h-[440px] flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
      {/* Icon Wrapper */}
      <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-rose-50 text-rose-600">
        <Construction size={36} />
      </div>

      {/* Status Badge */}
      <span className="mb-3 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
        Halaman dalam pengembangan
      </span>

      {/* Dynamic Title */}
      <h2 className="text-2xl font-bold text-slate-900">
        {pageTitle || 'Menu UAT'}
      </h2>

      {/* Description Text */}
      <p className="mt-3 max-w-md text-sm leading-7 text-slate-500">
        Menu ini berasal dari database PostgreSQL. Halaman dan fitur akan diimplementasikan pada tahap pengembangan berikutnya.
      </p>
    </section>
  );
}
