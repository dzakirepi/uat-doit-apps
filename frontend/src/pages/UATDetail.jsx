import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, FileText } from 'lucide-react'

export default function UATDetail() {
  const { id } = useParams()

  return (
    <div className="space-y-6">

      <Link
        to="/dashboard"
        className="inline-flex items-center gap-2 text-sm font-semibold text-rose-600"
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-rose-50 p-3 text-rose-600">
            <FileText size={24} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-slate-800">
              UAT Document Detail
            </h1>

            <p className="text-sm text-slate-500">
              Document ID: {id}
            </p>
          </div>
        </div>

        <div className="mt-8 rounded-xl bg-slate-50 p-8 text-center">
          <p className="text-sm text-slate-500">
            Detail dokumen dan riwayat approval akan
            ditampilkan setelah API detail UAT dibuat.
          </p>
        </div>

      </div>

    </div>
  )
}