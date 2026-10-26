import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, KeyRound, Mail } from 'lucide-react';
import Brand from '../components/Brand';
import { api, errorMessage } from '../services/api';

export default function ForgotPassword() {
  const [username, setUsername] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  // Penanganan submit form reset password
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      await api.post('/auth/forgot-password', { 
        username: username.trim() 
      });
      setDone(true);
    } catch (err) {
      // Custom error jika route tidak ditemukan (404) di backend
      const customMessage = err.response?.status === 404
        ? 'Fitur reset password belum diaktifkan di backend. Pasang backend-addon dari paket project.'
        : errorMessage(err);
      
      setError(customMessage);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/60 sm:p-10">
        
        {/* Brand Logo & Header Icon */}
        <Brand />
        <div className="mt-10 mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <KeyRound size={26} />
        </div>

        {/* Text Header */}
        <h1 className="text-2xl font-bold text-slate-900">Lupa password?</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500">
          Masukkan username. Jika akun memiliki email karyawan yang valid, instruksi reset akan dikirim ke email tersebut.
        </p>

        {/* Error Alert Box */}
        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
            {error}
          </p>
        )}

        {/* conditional content: Success Message OR Input Form */}
        {done ? (
          <div 
            role="status" 
            className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-800"
          >
            Jika akun terdaftar dan mempunyai email, tautan reset password akan dikirim. 
            Silakan cek inbox atau folder spam.
          </div>
        ) : (
          <form onSubmit={submit} className="mt-7 space-y-4">
            <div>
              <label 
                htmlFor="forgot-username" 
                className="block text-sm font-semibold text-slate-700 mb-2"
              >
                Username
              </label>
              
              <div className="relative">
                <Mail 
                  size={18} 
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" 
                />
                <input
                  id="forgot-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                  placeholder="Masukkan username"
                  className="w-full rounded-xl border border-slate-200 py-3.5 pl-12 pr-4 outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100 transition-all"
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={busy} 
              className="w-full rounded-xl bg-rose-600 py-3.5 font-semibold text-white hover:bg-rose-700 disabled:opacity-60 transition-colors"
            >
              {busy ? 'Mengirim...' : 'Kirim tautan reset'}
            </button>
          </form>
        )}

        {/* Navigation Link Footer */}
        <Link 
          to="/login" 
          className="mt-7 flex items-center justify-center gap-2 text-sm font-medium text-slate-600 hover:text-rose-600 transition-colors"
        >
          <ArrowLeft size={16} /> Kembali ke login
        </Link>
        
      </div>
    </main>
  );
}
