import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Eye,
  RefreshCw,
  Search,
  ShieldCheck,
} from 'lucide-react';

// ============================================
// API CONFIG
// ============================================

const API_URL =
  import.meta.env.VITE_API_URL ||
  'http://localhost:2766/api';

function formatDate(value) {
  if (!value) return '-';
  const [y, m, d] = String(value).slice(0, 10).split('-');
  if (!y || !m || !d) return value;
  return `${d}/${m}/${y}`;
}

// ============================================
// MAIN PAGE: UAT APPROVAL (INBOX APPROVER)
// ============================================

export default function UATApproval() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  const [page, setPage] = useState(1);
  const limit = 10;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchPending = useCallback(
    async (signal) => {
      setLoading(true);
      setError('');

      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
          search,
        });

        const res = await fetch(
          `${API_URL}/uat-approvals/pending?${params.toString()}`,
          { credentials: 'include', signal }
        );

        const json = await res.json().catch(() => ({}));

        if (!res.ok || json.success === false) {
          throw new Error(
            res.status === 401
              ? 'Sesi login berakhir. Silakan login kembali.'
              : res.status === 403
                ? 'Anda tidak memiliki akses approval UAT.'
                : json.message || `Gagal mengambil data (${res.status})`
          );
        }

        if (signal.aborted) return;

        setItems(Array.isArray(json.data) ? json.data : []);
        setTotal(json.meta?.total || 0);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Terjadi kesalahan');
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    },
    [page, search]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchPending(controller.signal);
    return () => controller.abort();
  }, [fetchPending, refreshKey]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="space-y-6 pb-8">

      {/* HEADER */}

      <div>
        <div className="mb-2 flex items-center gap-2">
          <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
            <ShieldCheck size={18} />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
            UAT Approval
          </span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-slate-800">
          Menunggu Approval
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Dokumen UAT yang sudah selesai testing dan menunggu keputusan Anda.
        </p>
      </div>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
          <p className="text-sm font-medium text-red-700">{error}</p>
          <button
            type="button"
            onClick={() => setRefreshKey((k) => k + 1)}
            className="text-sm font-semibold text-red-700 underline"
          >
            Coba lagi
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* TOOLBAR */}

        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-5">
          <form
            onSubmit={handleSearch}
            className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-slate-200 px-3 focus-within:border-rose-400"
          >
            <Search size={18} className="text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search UAT, Customer, Project..."
              className="w-full bg-transparent py-3 text-sm text-slate-700 outline-none"
            />
          </form>

          <button
            type="button"
            onClick={() => setRefreshKey((k) => k + 1)}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* TABLE */}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left text-sm">
            <thead className="bg-slate-50">
              <tr className="text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-4">No</th>
                <th className="px-5 py-4">UAT No</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Project</th>
                <th className="px-5 py-4">Type</th>
                <th className="px-5 py-4">PIC</th>
                <th className="px-5 py-4">Test Cases</th>
                <th className="px-5 py-4">Submitted</th>
                <th className="px-5 py-4 text-center">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading && (
                <tr>
                  <td colSpan={9} className="px-5 py-14 text-center text-slate-400">
                    Mengambil data approval...
                  </td>
                </tr>
              )}

              {!loading && !error && items.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 text-slate-400">
                        <ClipboardCheck size={30} />
                      </div>
                      <p className="font-semibold text-slate-700">
                        Tidak ada dokumen yang menunggu approval
                      </p>
                    </div>
                  </td>
                </tr>
              )}

              {!loading && !error && items.map((item, index) => (
                <tr key={item.uat_id} className="transition hover:bg-slate-50">
                  <td className="px-5 py-4 text-slate-500">
                    {(page - 1) * limit + index + 1}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-800">
                    {item.uat_no}
                  </td>

                  <td className="px-5 py-4 text-slate-600">{item.customer_name}</td>
                  <td className="px-5 py-4 text-slate-600">{item.project_name}</td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        item.uat_type === 'INTERNAL'
                          ? 'bg-blue-50 text-blue-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {item.uat_type}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-slate-600">{item.pic_name || '-'}</td>

                  <td className="px-5 py-4 text-slate-600">{item.total_test_case}</td>

                  <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                    <p className="font-medium text-slate-700">{item.submitted_by || '-'}</p>
                    <p className="text-xs text-slate-400">
                      {item.submitted_at || formatDate(item.document_date)}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-center">
                    <button
                      type="button"
                      onClick={() => navigate(`/uat/${item.uat_id}`)}
                      className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold ${
                        item.can_decide
                          ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                          : 'text-slate-500 hover:bg-slate-100'
                      }`}
                      title={
                        item.can_decide
                          ? 'Review & beri keputusan'
                          : 'Dokumen ini Anda submit sendiri'
                      }
                    >
                      {item.can_decide ? <ShieldCheck size={16} /> : <Eye size={16} />}
                      {item.can_decide ? 'Review' : 'View'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
          <p className="text-sm text-slate-500">
            Total{' '}
            <span className="font-semibold text-slate-700">
              {Number(total).toLocaleString('id-ID')}
            </span>{' '}
            dokumen menunggu
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="text-sm font-medium text-slate-600">
              Page {page} of {totalPages}
            </span>

            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}