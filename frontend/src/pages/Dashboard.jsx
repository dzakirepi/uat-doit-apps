import { ClipboardCheck, FileCheck2, LayoutDashboard, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();

  // Menentukan nama tampilan user secara bersih
  const userDisplayName = user?.employee_name || user?.name || user?.username || 'User';

  // Memisahkan data kartu ke dalam array statis agar JSX tetap bersih
  const dashboardFeatures = [
    {
      title: 'Internal UAT',
      icon: ClipboardCheck,
      desc: 'Kelola pengujian internal.',
    },
    {
      title: 'External UAT',
      icon: FileCheck2,
      desc: 'Pengujian dan validasi bersama klien.',
    },
    {
      title: 'Documentation UAT',
      icon: LayoutDashboard,
      desc: 'Form dokumen UAT akan hadir di sini.',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-[#132340] p-8 text-white sm:p-10">
        {/* Background Decorative Circles */}
        <div className="absolute -right-14 -top-24 h-72 w-72 rounded-full border border-white/10" />
        <div className="absolute -right-2 -top-8 h-52 w-52 rounded-full border border-white/10" />
        
        {/* Banner Content */}
        <div className="relative">
          <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-rose-300">
            <Sparkles size={14} /> Your workspace
          </p>
          <h2 className="text-2xl font-bold sm:text-3xl">
            Selamat datang, {userDisplayName}!
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">
            Dashboard UAT Management sudah siap. Selanjutnya form Documentation UAT akan ditempatkan pada halaman ini.
          </p>
        </div>
      </section>

      {/* Features Grid */}
      <div className="grid gap-4 md:grid-cols-3">
        {dashboardFeatures.map(({ title, icon: Icon, desc }) => (
          <div 
            key={title} 
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <Icon size={22} />
              </div>
              <h3 className="text-lg font-bold">{title}</h3>
              <p className="mt-2 text-sm text-slate-500">{desc}</p>
            </div>
            
            <div>
              <span className="mt-6 inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
                Coming soon
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
