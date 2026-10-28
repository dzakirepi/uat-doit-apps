import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Activity,
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileCheck2,
  FileText,
  FolderKanban,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Eye,
} from 'lucide-react'

// ============================================
// API CONFIG
// ============================================

const API_URL =
  import.meta.env.VITE_API_URL ||
  'http://localhost:2766/api'

// ============================================
// STATUS BADGE
// ============================================

const STATUS_STYLES = {
  DRAFT: 'bg-slate-100 text-slate-600',
  IN_PROGRESS: 'bg-blue-100 text-blue-700',
  WAITING_APPROVAL: 'bg-amber-100 text-amber-700',
  APPROVED: 'bg-emerald-100 text-emerald-700',
  REJECTED: 'bg-red-100 text-red-700',
  REVISION_REQUESTED: 'bg-orange-100 text-orange-700',
}

const STATUS_LABELS = {
  DRAFT: 'Draft',
  IN_PROGRESS: 'In Progress',
  WAITING_APPROVAL: 'Waiting Approval',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  REVISION_REQUESTED: 'Revision Requested',
}

function StatusBadge({ status }) {
  return (
    <span
      className={`
        inline-flex whitespace-nowrap rounded-full
        px-3 py-1 text-xs font-semibold
        ${STATUS_STYLES[status] || 'bg-slate-100 text-slate-600'}
      `}
    >
      {STATUS_LABELS[status] || status || '-'}
    </span>
  )
}

// ============================================
// STATISTIC CARD
// ============================================

function StatisticCard({
  title,
  value,
  icon: Icon,
  color,
  description,
  loading,
}) {
  return (
    <div
      className="
        group rounded-2xl border border-slate-200
        bg-white p-5 shadow-sm
        transition-all duration-200
        hover:-translate-y-1 hover:shadow-md
      "
    >
      <div className="flex items-start justify-between">
        <div
          className={`
            flex h-12 w-12 items-center justify-center
            rounded-xl ${color}
          `}
        >
          <Icon size={23} strokeWidth={1.8} />
        </div>

        <ArrowUpRight
          size={18}
          className="text-slate-300 transition group-hover:text-slate-500"
        />
      </div>

      <div className="mt-5">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        {loading ? (
          <div className="mt-3 h-9 w-24 animate-pulse rounded-lg bg-slate-100" />
        ) : (
          <h3 className="mt-2 text-3xl font-bold tracking-tight text-slate-800">
            {value}
          </h3>
        )}

        <p className="mt-2 text-xs text-slate-400">
          {description}
        </p>
      </div>
    </div>
  )
}

// ============================================
// MAIN DASHBOARD
// ============================================

export default function Dashboard() {
  const navigate = useNavigate()

  // SUMMARY
  const [summary, setSummary] = useState(null)

  // LIST
  const [uatList, setUatList] = useState([])
  const [totalData, setTotalData] = useState(0)

  // FILTER
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [uatType, setUatType] = useState('')
  const [uatStatus, setUatStatus] = useState('')

  // PAGINATION
  const [page, setPage] = useState(1)
  const limit = 10

  // UI
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showCreateMenu, setShowCreateMenu] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  const dropdownRef = useRef(null)

  // ============================================
  // FETCH DASHBOARD
  // ============================================

  const fetchDashboard = useCallback(async (signal) => {
    setLoading(true)
    setError('')

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        search,
        type: uatType,
        status: uatStatus,
      })

      const [summaryResponse, listResponse] = await Promise.all([
        fetch(`${API_URL}/dashboard/summary`, {
          method: 'GET',
          credentials: 'include',
          signal,
        }),

        fetch(`${API_URL}/uat?${params.toString()}`, {
          method: 'GET',
          credentials: 'include',
          signal,
        }),
      ])

      if (!summaryResponse.ok) {
        throw new Error(
          summaryResponse.status === 401
            ? 'Sesi login berakhir. Silakan login kembali.'
            : `Gagal mengambil statistik (${summaryResponse.status})`
        )
      }

      if (!listResponse.ok) {
        throw new Error(
          listResponse.status === 401
            ? 'Sesi login berakhir. Silakan login kembali.'
            : `Gagal mengambil daftar UAT (${listResponse.status})`
        )
      }

      const summaryJson = await summaryResponse.json()
      const listJson = await listResponse.json()

      if (signal.aborted) return

      setSummary(summaryJson.data)
      setUatList(listJson.data || [])
      setTotalData(listJson.total || 0)

    } catch (err) {
      if (err.name === 'AbortError') return

      console.error('Dashboard Error:', err)
      setError(err.message || 'Terjadi kesalahan pada Dashboard')

    } finally {
      if (!signal.aborted) {
        setLoading(false)
      }
    }
  }, [page, search, uatType, uatStatus])

  useEffect(() => {
    const controller = new AbortController()

    fetchDashboard(controller.signal)

    return () => controller.abort()
  }, [fetchDashboard, refreshKey])

  // ============================================
  // CLOSE DROPDOWN ON OUTSIDE CLICK
  // ============================================

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setShowCreateMenu(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
    }
  }, [])

  // ============================================
  // SEARCH
  // ============================================

  const handleSearch = (event) => {
    event.preventDefault()
    setPage(1)
    setSearch(searchInput.trim())
  }

  const refreshDashboard = () => {
    setRefreshKey((prev) => prev + 1)
  }

  // ============================================
  // FORMAT NUMBER
  // ============================================

  const formatNumber = (value) => {
    return Number(value || 0).toLocaleString('id-ID')
  }

  // ============================================
  // SUMMARY CARDS
  // ============================================

  const cards = [
    {
      title: 'Total UAT',
      value: formatNumber(summary?.total_uat),
      icon: ClipboardCheck,
      color: 'bg-blue-50 text-blue-600',
      description: 'Seluruh dokumen UAT',
    },
    {
      title: 'Total Project UAT',
      value: formatNumber(summary?.total_projects),
      icon: FolderKanban,
      color: 'bg-violet-50 text-violet-600',
      description: 'Project yang sudah memiliki UAT',
    },
    {
      title: 'Project UAT Health',
      value: `${Number(
        summary?.project_health_rate || 0
      ).toFixed(1)}%`,
      icon: ShieldCheck,
      color: 'bg-emerald-50 text-emerald-600',
      description: 'Project Approved dan seluruh test case Pass',
    },
    {
      title: 'Internal UAT',
      value: formatNumber(summary?.internal_uat),
      icon: FileCheck2,
      color: 'bg-orange-50 text-orange-600',
      description: 'Dokumen pengujian internal',
    },
    {
      title: 'External UAT',
      value: formatNumber(summary?.external_uat),
      icon: FileText,
      color: 'bg-rose-50 text-rose-600',
      description: 'Dokumen pengujian eksternal',
    },
  ]

  const totalPages = Math.max(
    1,
    Math.ceil(totalData / limit)
  )

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="space-y-6 pb-8">

      {/* ========================================
          PAGE HEADER
      ======================================== */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="rounded-lg bg-rose-50 p-2 text-rose-600">
              <Activity size={18} />
            </div>

            <span className="text-xs font-bold uppercase tracking-wider text-rose-600">
              UAT Management System
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-800">
            Dashboard Overview
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor seluruh aktivitas dan hasil User Acceptance Test.
          </p>
        </div>

        {/* CREATE UAT */}

        <div ref={dropdownRef} className="relative">

          <button
            type="button"
            onClick={() => setShowCreateMenu((prev) => !prev)}
            aria-expanded={showCreateMenu}
            className="
              inline-flex items-center gap-2
              rounded-xl bg-rose-600 px-4 py-3
              text-sm font-semibold text-white
              shadow-sm transition hover:bg-rose-700
            "
          >
            <Plus size={18} />

            Create UAT

            <ChevronDown
              size={16}
              className={`transition-transform ${
                showCreateMenu ? 'rotate-180' : ''
              }`}
            />
          </button>

          {showCreateMenu && (
            <div
              className="
                absolute right-0 z-30 mt-2 w-60
                overflow-hidden rounded-xl border border-slate-200
                bg-white p-2 shadow-xl
              "
            >
              <button
                type="button"
                onClick={() => {
                  setShowCreateMenu(false)
                  navigate('/uat/internal/create')
                }}
                className="
                  flex w-full items-center gap-3
                  rounded-lg px-3 py-3 text-left
                  text-sm hover:bg-slate-50
                "
              >
                <FileCheck2 size={18} className="text-blue-600" />

                <div>
                  <p className="font-semibold text-slate-700">
                    Internal UAT
                  </p>

                  <p className="text-xs text-slate-400">
                    Pengujian internal
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowCreateMenu(false)
                  navigate('/uat/external/create')
                }}
                className="
                  flex w-full items-center gap-3
                  rounded-lg px-3 py-3 text-left
                  text-sm hover:bg-slate-50
                "
              >
                <FileText size={18} className="text-rose-600" />

                <div>
                  <p className="font-semibold text-slate-700">
                    External UAT
                  </p>

                  <p className="text-xs text-slate-400">
                    Pengujian bersama customer
                  </p>
                </div>
              </button>
            </div>
          )}

        </div>
      </div>

      {/* ========================================
          ERROR MESSAGE
      ======================================== */}

      {error && (
        <div
          className="
            flex flex-wrap items-center justify-between gap-3
            rounded-xl border border-red-200
            bg-red-50 px-4 py-3
          "
        >
          <p className="text-sm font-medium text-red-700">
            {error}
          </p>

          <button
            type="button"
            onClick={refreshDashboard}
            className="text-sm font-semibold text-red-700 underline"
          >
            Coba lagi
          </button>
        </div>
      )}

      {/* ========================================
          SUMMARY CARDS
      ======================================== */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">

        {cards.map((card) => (
          <StatisticCard
            key={card.title}
            {...card}
            loading={loading && !summary}
          />
        ))}

      </div>

      {/* ========================================
          UAT LIST
      ======================================== */}

      <div
        className="
          overflow-hidden rounded-2xl
          border border-slate-200 bg-white shadow-sm
        "
      >

        {/* LIST HEADER */}

        <div
          className="
            flex flex-wrap items-center justify-between
            gap-4 border-b border-slate-100 p-5
          "
        >
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              UAT Document List
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Daftar dokumen Internal dan External UAT
            </p>
          </div>

          <button
            type="button"
            onClick={refreshDashboard}
            disabled={loading}
            className="
              inline-flex items-center gap-2
              rounded-lg border border-slate-200
              px-3 py-2 text-sm font-medium text-slate-600
              hover:bg-slate-50 disabled:opacity-50
            "
          >
            <RefreshCw
              size={16}
              className={loading ? 'animate-spin' : ''}
            />

            Refresh
          </button>
        </div>

        {/* FILTERS */}

        <div className="flex flex-wrap gap-3 border-b border-slate-100 p-5">

          <form
            onSubmit={handleSearch}
            className="
              flex min-w-[220px] flex-1 items-center
              gap-2 rounded-xl border border-slate-200
              px-3 focus-within:border-rose-400
            "
          >
            <Search size={18} className="text-slate-400" />

            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search UAT, Customer, Project..."
              className="
                w-full bg-transparent py-3
                text-sm text-slate-700 outline-none
              "
            />
          </form>

          <select
            value={uatType}
            onChange={(e) => {
              setPage(1)
              setUatType(e.target.value)
            }}
            className="
              rounded-xl border border-slate-200
              bg-white px-4 py-3 text-sm text-slate-600
              outline-none focus:border-rose-400
            "
          >
            <option value="">All Types</option>
            <option value="INTERNAL">Internal UAT</option>
            <option value="EXTERNAL">External UAT</option>
          </select>

          <select
            value={uatStatus}
            onChange={(e) => {
              setPage(1)
              setUatStatus(e.target.value)
            }}
            className="
              rounded-xl border border-slate-200
              bg-white px-4 py-3 text-sm text-slate-600
              outline-none focus:border-rose-400
            "
          >
            <option value="">All Status</option>
            <option value="DRAFT">Draft</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="WAITING_APPROVAL">Waiting Approval</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="REVISION_REQUESTED">Revision</option>
          </select>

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
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Progress</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-center">Action</th>

              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {loading && (
                <tr>
                  <td
                    colSpan={10}
                    className="px-5 py-14 text-center text-slate-400"
                  >
                    Mengambil data UAT...
                  </td>
                </tr>
              )}

              {!loading && !error && uatList.length === 0 && (
                <tr>
                  <td colSpan={10} className="px-5 py-16 text-center">

                    <div className="flex flex-col items-center">
                      <div
                        className="
                          mb-4 flex h-16 w-16 items-center
                          justify-center rounded-2xl bg-slate-50
                          text-slate-400
                        "
                      >
                        <ClipboardCheck size={30} />
                      </div>

                      <p className="font-semibold text-slate-700">
                        Belum ada dokumen UAT
                      </p>

                      <p className="mt-1 text-sm text-slate-400">
                        Dokumen UAT akan muncul di sini setelah dibuat.
                      </p>
                    </div>

                  </td>
                </tr>
              )}

              {!loading && !error && uatList.map((item, index) => (

                <tr
                  key={item.uat_id}
                  className="transition hover:bg-slate-50"
                >

                  <td className="px-5 py-4 text-slate-500">
                    {(page - 1) * limit + index + 1}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-800">
                    {item.uat_no}
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {item.customer_name}
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {item.project_name}
                  </td>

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

                  <td className="px-5 py-4 text-slate-600">
                    {item.pic_name || '-'}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                    {item.document_date}
                  </td>

                  {/* PROGRESS */}

                  <td className="px-5 py-4">

                    <div className="flex items-center gap-2">

                      <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-rose-500"
                          style={{
                            width: `${
                              Math.min(
                                100,
                                Math.max(0, Number(item.progress) || 0)
                              )
                            }%`,
                          }}
                        />
                      </div>

                      <span className="text-xs font-medium text-slate-600">
                        {Number(item.progress || 0).toFixed(0)}%
                      </span>

                    </div>

                  </td>

                  {/* STATUS */}

                  <td className="px-5 py-4">
                    <StatusBadge status={item.status} />
                  </td>

                  {/* ACTION */}

                  <td className="px-5 py-4 text-center">

                    <button
                      type="button"
                      onClick={() => navigate(`/uat/${item.uat_id}`)}
                      className="
                        inline-flex items-center gap-1
                        rounded-lg px-3 py-2
                        text-sm font-semibold text-rose-600
                        hover:bg-rose-50
                      "
                    >
                      <Eye size={16} />
                      View
                    </button>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

        {/* PAGINATION */}

        <div
          className="
            flex flex-wrap items-center justify-between
            gap-3 border-t border-slate-100 px-5 py-4
          "
        >
          <p className="text-sm text-slate-500">
            Total{' '}
            <span className="font-semibold text-slate-700">
              {formatNumber(totalData)}
            </span>{' '}
            dokumen
          </p>

          <div className="flex items-center gap-3">

            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((prev) => prev - 1)}
              className="
                rounded-lg border border-slate-200
                p-2 text-slate-600
                hover:bg-slate-50 disabled:opacity-40
              "
            >
              <ChevronLeft size={18} />
            </button>

            <span className="text-sm font-medium text-slate-600">
              Page {page} of {totalPages}
            </span>

            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((prev) => prev + 1)}
              className="
                rounded-lg border border-slate-200
                p-2 text-slate-600
                hover:bg-slate-50 disabled:opacity-40
              "
            >
              <ChevronRight size={18} />
            </button>

          </div>
        </div>

      </div>

    </div>
  )
}