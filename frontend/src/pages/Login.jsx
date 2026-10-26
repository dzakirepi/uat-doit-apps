import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Eye, EyeOff, LockKeyhole, ShieldCheck, UserRound } from 'lucide-react';
import Brand from '../components/Brand';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../services/api';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Proteksi rute: Jika user sudah login, langsung alihkan ke dashboard
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  // Penanganan submit form login
  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    
    try {
      await login(username.trim(), password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      // Validasi pesan error dari auth provider
      const customMessage = err.message === 'Login berhasil, tetapi profil atau menu gagal dimuat.'
        ? err.message
        : errorMessage(err);
      
      setError(customMessage);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen bg-white">
      {/* Left Section: Hero Banner (Desktop Only) */}
      <section className="relative hidden w-[53%] flex-col justify-between overflow-hidden bg-[#111e37] p-10 text-white lg:flex xl:p-16">
        {/* Decorative Background Ornaments */}
        <div className="absolute -right-36 -top-32 h-[550px] w-[550px] rounded-full border border-white/10" />
        <div className="absolute -right-16 -top-10 h-[350px] w-[350px] rounded-full border border-white/10" />
        <div className="absolute -bottom-40 -left-32 h-[500px] w-[500px] rounded-full bg-rose-600/10 blur-3xl" />
        
        <div className="relative z-10">
          <Brand light />
        </div>
        
        <div className="relative z-10 max-w-xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-rose-200">
            <ShieldCheck size={15} /> Quality assurance workspace
          </div>
          
          <h1 className="text-5xl font-bold leading-[1.15] tracking-tight xl:text-6xl">
            Pengujian lebih rapi.<br />
            <span className="text-rose-400">Rilis lebih pasti.</span>
          </h1>
          
          <p className="mt-6 max-w-lg text-base leading-8 text-slate-300">
            Kelola Internal & External UAT, pantau hasil testing, dan selesaikan proses approval dalam satu tempat.
          </p>
          
          {/* Highlight Features Feature Grid */}
          <div className="mt-10 grid max-w-md grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
              <CheckCircle2 className="mb-3 text-rose-400" size={22} />
              <p className="text-sm font-semibold">Test tracking</p>
              <p className="mt-1 text-xs text-slate-400">Pass, Fail & Blocked</p>
            </div>
            
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
              <ShieldCheck className="mb-3 text-rose-400" size={22} />
              <p className="text-sm font-semibold">UAT approval</p>
              <p className="mt-1 text-xs text-slate-400">Terdokumentasi rapi</p>
            </div>
          </div>
        </div>
        
        <p className="relative z-10 text-xs text-slate-500">
          © {new Date().getFullYear()} PT Digital Optima Integra
        </p>
      </section>

      {/* Right Section: Interactive Login Form */}
      <section className="flex w-full items-center justify-center px-6 py-12 sm:px-12 lg:w-[47%]">
        <div className="w-full max-w-[410px]">
          {/* Logo Brand on Mobile Screen */}
          <div className="mb-10 lg:hidden">
            <Brand />
          </div>
          
          {/* Form Header */}
          <div className="mb-9">
            <p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-rose-600">
              Welcome back
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Masuk ke akun Anda
            </h2>
            <p className="mt-3 text-sm text-slate-500">
              Gunakan akun UAT Management untuk melanjutkan.
            </p>
          </div>

          {/* Error Message Box */}
          {error && (
            <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Input Username */}
            <div>
              <label htmlFor="username" className="mb-2 block text-sm font-semibold text-slate-700">
                Username
              </label>
              <div className="relative">
                <UserRound size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                  placeholder="Masukkan username"
                  className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 outline-none transition focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
                />
              </div>
            </div>

            {/* Input Password */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label htmlFor="password" className="text-sm font-semibold text-slate-700">
                  Password
                </label>
                <Link to="/forgot-password" className="text-xs font-semibold text-rose-600 hover:text-rose-700">
                  Lupa password?
                </Link>
              </div>
              
              <div className="relative">
                <LockKeyhole size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  placeholder="Masukkan password"
                  className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-12 outline-none transition focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
                />
                
                {/* Toggle Eye Visibility Button */}
                <button
                  type="button"
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3.5 font-semibold text-white shadow-lg shadow-rose-600/20 transition hover:bg-rose-700 disabled:opacity-60"
            >
              {submitting ? 'Memproses...' : 'Masuk ke Dashboard'}
              {!submitting && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="mt-9 text-center text-xs text-slate-400">
            Akses khusus untuk pengguna yang terdaftar.
          </p>
        </div>
      </section>
    </main>
  );
}
