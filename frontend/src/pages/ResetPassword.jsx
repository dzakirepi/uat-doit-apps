import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, LockKeyhole } from 'lucide-react';
import Brand from '../components/Brand';
import { api, errorMessage } from '../services/api';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  // Penanganan submit pembaruan password baru
  async function submit(e) {
    e.preventDefault();
    setError('');

    // Validasi kesesuaian data input
    if (password.length < 12) {
      return setError('Password baru minimal 12 karakter.');
    }
    if (password !== confirm) {
      return setError('Konfirmasi password belum sama.');
    }

    setBusy(true);
    try {
      await api.post('/auth/reset-password', { token, password });
      setDone(true);
    } catch (err) {
      setError(errorMessage(err, 'Tautan tidak valid atau sudah kedaluwarsa.'));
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
          <LockKeyhole size={26} />
        </div>

        {/* Text Header */}
        <h1 className="text-2xl font-bold text-slate-900">Atur password baru</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Buat password baru minimal 12 karakter untuk akun Anda.
        </p>

        {/* Error Alert Box */}
        {error && (
          <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
            {error}
          </p>
        )}

        {/* Conditional Content Matrix */}
        {!token ? (
          <p className="mt-5 text-sm text-rose-600 font-medium">
            Tautan reset tidak lengkap atau tidak valid.
          </p>
        ) : done ? (
          <p 
            role="status" 
            className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm leading-6 text-emerald-700 border border-emerald-100"
          >
            Password berhasil diperbarui. Silakan masuk menggunakan password baru Anda.
          </p>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            {/* Input Password Baru */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Password baru
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
                minLength={12}
                placeholder="Masukkan password baru"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
              />
            </div>

            {/* Input Konfirmasi Password */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Ulangi password
              </label>
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
                required
                placeholder="Ulangi password baru"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-rose-600 py-3.5 font-semibold text-white hover:bg-rose-700 disabled:opacity-60 transition-colors mt-2"
            >
              {busy ? 'Menyimpan...' : 'Simpan password baru'}
            </button>
          </form>
        )}

        {/* Navigation Link Footer */}
        <Link 
          className="mt-7 flex items-center justify-center gap-2 text-sm font-semibold text-rose-600 hover:text-rose-700 transition-colors" 
          to="/login"
        >
          <ArrowLeft size={16} /> Kembali ke login
        </Link>
        
      </div>
    </main>
  );
}
